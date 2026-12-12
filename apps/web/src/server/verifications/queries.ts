import "server-only";

import {
	and,
	count,
	desc,
	eq,
	exists,
	ilike,
	inArray,
	ne,
	or,
	sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import z from "zod";

import type { QueueFilters } from "@/features/verifications/queue-filters";
import { parseApplicationLabel } from "@/features/verifications/review-rules";
import { db } from "@/server/db";
import {
	alumniAffiliation,
	studyProgram,
	user,
	verificationApplication,
} from "@/server/db/schema";
import { contains } from "@/server/db/search";
import type { ScopeReach } from "@/server/organization/scope";

import { submittedData } from "./application-data";
import { matchReferences } from "./matching";

export const APPLICATIONS_PER_PAGE = 25;

/** Applications in reach. Drafts are never shown to reviewers. */
const reviewable = (reach: ScopeReach) =>
	and(
		inArray(
			verificationApplication.studyProgramId,
			reach.programs.map(({ id }) => id),
		),
		ne(verificationApplication.status, "draft"),
	);

const otherApplication = alias(verificationApplication, "other_application");

/** Another account's affiliation with the same NIM in the same program. */
const claimedByAlumnus = and(
	eq(alumniAffiliation.studyProgramId, verificationApplication.studyProgramId),
	eq(alumniAffiliation.nim, verificationApplication.nim),
	ne(alumniAffiliation.userId, verificationApplication.userId),
);

/** Another account's application with the same NIM in the same program. */
const claimedByApplicant = and(
	eq(otherApplication.studyProgramId, verificationApplication.studyProgramId),
	eq(otherApplication.nim, verificationApplication.nim),
	ne(otherApplication.userId, verificationApplication.userId),
	ne(otherApplication.status, "draft"),
);

// The stored flag marks only the later of two applications, so the claims are
// looked up again for the earlier one.
const nimClaimed = sql<boolean>`(${or(
	verificationApplication.nimConflict,
	exists(
		db
			.select({ id: alumniAffiliation.id })
			.from(alumniAffiliation)
			.where(claimedByAlumnus),
	),
	exists(
		db
			.select({ id: otherApplication.id })
			.from(otherApplication)
			.where(claimedByApplicant),
	),
)})`;

function matches(query: string) {
	const number = parseApplicationLabel(query);
	return or(
		ilike(verificationApplication.fullName, contains(query)),
		number ? eq(verificationApplication.number, number) : undefined,
	);
}

/** One page of the queue, latest submission first. */
export async function listApplications(
	reach: ScopeReach,
	filters: QueueFilters,
) {
	const where = and(
		reviewable(reach),
		filters.query ? matches(filters.query) : undefined,
		filters.status
			? eq(verificationApplication.status, filters.status)
			: undefined,
		filters.studyProgramId
			? eq(verificationApplication.studyProgramId, filters.studyProgramId)
			: undefined,
	);

	const [[all], [found]] = await Promise.all([
		db
			.select({ count: count() })
			.from(verificationApplication)
			.where(reviewable(reach)),
		db.select({ count: count() }).from(verificationApplication).where(where),
	]);
	const matching = found?.count ?? 0;
	const pageCount = Math.max(1, Math.ceil(matching / APPLICATIONS_PER_PAGE));
	const page = Math.min(filters.page, pageCount);

	const rows = await db
		.select({
			id: verificationApplication.id,
			number: verificationApplication.number,
			status: verificationApplication.status,
			fullName: verificationApplication.fullName,
			nim: verificationApplication.nim,
			studyProgramId: verificationApplication.studyProgramId,
			programName: studyProgram.name,
			entryYear: verificationApplication.entryYear,
			graduationYear: verificationApplication.graduationYear,
			submittedAt: verificationApplication.submittedAt,
			nimClaimed,
		})
		.from(verificationApplication)
		.innerJoin(
			studyProgram,
			eq(studyProgram.id, verificationApplication.studyProgramId),
		)
		.where(where)
		.orderBy(
			desc(verificationApplication.submittedAt),
			desc(verificationApplication.number),
		)
		.limit(APPLICATIONS_PER_PAGE)
		.offset((page - 1) * APPLICATIONS_PER_PAGE);

	const references = await matchReferences(rows.map(({ id }) => id));
	return {
		rows: rows.map((row) => ({
			id: row.id,
			number: row.number,
			programName: row.programName,
			nimClaimed: row.nimClaimed,
			match: references.get(row.id)?.result ?? "none",
			...submittedData(row),
		})),
		matching,
		total: all?.count ?? 0,
		page,
		pageCount,
	};
}

/** Others who use the applicant's NIM. They share the program, so the scope. */
async function findNimClaims(applicationId: string) {
	const [[alumnus], applicants] = await Promise.all([
		// At most one: an NIM belongs to one affiliation per program.
		db
			.select({ userId: user.id, name: user.name })
			.from(verificationApplication)
			.innerJoin(alumniAffiliation, claimedByAlumnus)
			.innerJoin(user, eq(user.id, alumniAffiliation.userId))
			.where(eq(verificationApplication.id, applicationId)),
		db
			.select({
				id: otherApplication.id,
				number: otherApplication.number,
				userId: otherApplication.userId,
				fullName: otherApplication.fullName,
				status: otherApplication.status,
			})
			.from(verificationApplication)
			.innerJoin(otherApplication, claimedByApplicant)
			.where(eq(verificationApplication.id, applicationId))
			.orderBy(desc(otherApplication.number)),
	]);
	return {
		alumnus: alumnus ? { name: alumnus.name } : null,
		// The application that made the alumnus one is not a second claim.
		applications: applicants
			.filter(({ userId }) => userId !== alumnus?.userId)
			.map(({ userId: _, ...application }) => application),
	};
}

/** An application in reach, or null when it is unknown or out of reach. */
export async function getApplicationForReview(reach: ScopeReach, id: string) {
	if (!z.uuid().safeParse(id).success) return null;

	const application = await db.query.verificationApplication.findFirst({
		where: {
			id,
			status: { ne: "draft" },
			studyProgramId: { in: reach.programs.map((program) => program.id) },
		},
		with: {
			studyProgram: { columns: { name: true } },
			events: {
				orderBy: { createdAt: "desc" },
				with: { actor: { columns: { name: true } } },
			},
		},
	});
	if (!application) return null;

	const [references, claims] = await Promise.all([
		matchReferences([id]),
		findNimClaims(id),
	]);
	return {
		id: application.id,
		number: application.number,
		userId: application.userId,
		programName: application.studyProgram?.name ?? "",
		...submittedData(application),
		events: application.events,
		match: references.get(id) ?? { result: "none" as const, candidates: [] },
		/** Flagged on submission, even when no other claim is left by now. */
		nimConflict: application.nimConflict,
		claims,
	};
}

export type ApplicationForReview = NonNullable<
	Awaited<ReturnType<typeof getApplicationForReview>>
>;
