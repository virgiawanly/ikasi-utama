import "server-only";

import {
	and,
	asc,
	count,
	desc,
	eq,
	ilike,
	inArray,
	or,
	type SQL,
	sql,
} from "drizzle-orm";
import z from "zod";

import { normalizeNim } from "@/features/onboarding/identity-rules";
import type {
	LinkState,
	ReferenceFilters,
} from "@/features/references/reference-filters";
import { db } from "@/server/db";
import {
	alumniAffiliation,
	alumniReferenceRecord,
	referenceImport,
	studyProgram,
	user,
	type VerificationStatus,
	verificationApplication,
} from "@/server/db/schema";
import type { ScopeReach } from "@/server/organization/scope";

export const REFERENCES_PER_PAGE = 25;
export const IMPORTS_PER_PAGE = 10;

const OPEN_STATUSES = [
	"submitted",
	"under_review",
	"needs_correction",
] as const satisfies VerificationStatus[];

// Compared on every read rather than stored: applications and affiliations
// change without touching reference data.
const linkState = sql<LinkState>`case
	when exists (
		select 1 from ${alumniAffiliation}
		where ${alumniAffiliation.studyProgramId} = ${alumniReferenceRecord.studyProgramId}
		and ${alumniAffiliation.nim} = ${alumniReferenceRecord.nim}
	) then 'linked'
	when exists (
		select 1 from ${verificationApplication}
		where ${verificationApplication.studyProgramId} = ${alumniReferenceRecord.studyProgramId}
		and ${verificationApplication.nim} = ${alumniReferenceRecord.nim}
		and ${inArray(verificationApplication.status, [...OPEN_STATUSES])}
	) then 'pending'
	else 'unlinked' end`;

const inReach = (reach: ScopeReach) =>
	inArray(
		alumniReferenceRecord.studyProgramId,
		reach.programs.map(({ id }) => id),
	);

/** Matches text anywhere, with the wildcards of LIKE taken literally. */
const contains = (text: string) => `%${text.replace(/[\\%_]/g, "\\$&")}%`;

function matches(query: string) {
	const nim = normalizeNim(query);
	return or(
		ilike(alumniReferenceRecord.fullName, contains(query)),
		/^\d+$/.test(nim)
			? ilike(alumniReferenceRecord.nim, contains(nim))
			: undefined,
	);
}

/** One page of the records in reach, by name, with the totals around it. */
export async function listReferences(
	reach: ScopeReach,
	filters: ReferenceFilters,
) {
	const conditions: (SQL | undefined)[] = [
		inReach(reach),
		filters.query ? matches(filters.query) : undefined,
		filters.entryYear
			? eq(alumniReferenceRecord.entryYear, filters.entryYear)
			: undefined,
		filters.studyProgramId
			? eq(alumniReferenceRecord.studyProgramId, filters.studyProgramId)
			: undefined,
		filters.link ? sql`${linkState} = ${filters.link}` : undefined,
	];
	const where = and(...conditions);

	const [[found], cohorts] = await Promise.all([
		db.select({ count: count() }).from(alumniReferenceRecord).where(where),
		db
			.select({ year: alumniReferenceRecord.entryYear, count: count() })
			.from(alumniReferenceRecord)
			.where(inReach(reach))
			.groupBy(alumniReferenceRecord.entryYear)
			.orderBy(desc(alumniReferenceRecord.entryYear)),
	]);
	const matching = found?.count ?? 0;
	const pageCount = Math.max(1, Math.ceil(matching / REFERENCES_PER_PAGE));
	const page = Math.min(filters.page, pageCount);

	const rows = await db
		.select({
			id: alumniReferenceRecord.id,
			nim: alumniReferenceRecord.nim,
			fullName: alumniReferenceRecord.fullName,
			programName: studyProgram.name,
			entryYear: alumniReferenceRecord.entryYear,
			graduationYear: alumniReferenceRecord.graduationYear,
			importNumber: referenceImport.number,
			link: linkState,
		})
		.from(alumniReferenceRecord)
		.innerJoin(
			studyProgram,
			eq(studyProgram.id, alumniReferenceRecord.studyProgramId),
		)
		.innerJoin(
			referenceImport,
			eq(referenceImport.id, alumniReferenceRecord.lastImportId),
		)
		.where(where)
		.orderBy(
			asc(sql`lower(${alumniReferenceRecord.fullName})`),
			asc(alumniReferenceRecord.nim),
			asc(alumniReferenceRecord.id),
		)
		.limit(REFERENCES_PER_PAGE)
		.offset((page - 1) * REFERENCES_PER_PAGE);

	return {
		rows,
		matching,
		total: cohorts.reduce((sum, cohort) => sum + cohort.count, 0),
		cohorts: cohorts.map(({ year }) => year),
		page,
		pageCount,
	};
}

/**
 * Imports whose unit lies within reach, and the operator's own: theirs may
 * span two programs that no single role of them covers.
 */
const importInReach = (reach: ScopeReach, userId: string) =>
	sql<boolean>`${or(
		inArray(
			referenceImport.studyProgramId,
			reach.programs.map(({ id }) => id),
		),
		inArray(referenceImport.facultyId, reach.facultyIds),
		inArray(referenceImport.universityId, reach.universityIds),
		eq(referenceImport.importedById, userId),
	)}`;

/** A record in reach, or null when it is unknown or out of reach. */
export async function getReference(
	reach: ScopeReach,
	userId: string,
	id: string,
) {
	if (!z.uuid().safeParse(id).success) return null;

	const [state] = await db
		.select({ link: linkState, importVisible: importInReach(reach, userId) })
		.from(alumniReferenceRecord)
		.innerJoin(
			referenceImport,
			eq(referenceImport.id, alumniReferenceRecord.lastImportId),
		)
		.where(and(eq(alumniReferenceRecord.id, id), inReach(reach)));
	if (!state) return null;

	const importColumns = {
		columns: { id: true, number: true, createdAt: true },
		with: { importedBy: { columns: { name: true } } },
	} as const;
	const record = await db.query.alumniReferenceRecord.findFirst({
		where: { id },
		with: {
			studyProgram: { columns: { name: true } },
			firstImport: importColumns,
			lastImport: importColumns,
		},
	});
	if (!record) return null;
	return {
		...record,
		link: state.link,
		importVisible: state.importVisible === true,
	};
}

/** One page of the import history, newest first. `number` keeps just one. */
export async function listImports(
	reach: ScopeReach,
	userId: string,
	filters: { number?: number; page: number },
) {
	const where = and(
		importInReach(reach, userId),
		filters.number ? eq(referenceImport.number, filters.number) : undefined,
	);
	const [found] = await db
		.select({ count: count() })
		.from(referenceImport)
		.where(where);
	const pageCount = Math.max(
		1,
		Math.ceil((found?.count ?? 0) / IMPORTS_PER_PAGE),
	);
	const page = Math.min(filters.page, pageCount);

	const rows = await db
		.select({
			id: referenceImport.id,
			number: referenceImport.number,
			status: referenceImport.status,
			fileName: referenceImport.fileName,
			rejection: referenceImport.rejection,
			rowCount: referenceImport.rowCount,
			createdCount: referenceImport.createdCount,
			updatedCount: referenceImport.updatedCount,
			skippedCount: referenceImport.skippedCount,
			errorCount: referenceImport.errorCount,
			rowErrors: referenceImport.rowErrors,
			createdAt: referenceImport.createdAt,
			importedByName: user.name,
		})
		.from(referenceImport)
		.leftJoin(user, eq(user.id, referenceImport.importedById))
		.where(where)
		.orderBy(desc(referenceImport.number))
		.limit(IMPORTS_PER_PAGE)
		.offset((page - 1) * IMPORTS_PER_PAGE);

	return { rows, page, pageCount };
}
