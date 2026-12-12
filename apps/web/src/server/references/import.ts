import "server-only";

import { and, inArray, sql } from "drizzle-orm";

import {
	type ExistingMode,
	type ImportCounts,
	importLabel,
	type PreviewRow,
} from "@/features/references/import-rules";
import {
	type AuditActor,
	recordAudit,
	recordDeniedAudit,
} from "@/server/audit/audit-log";
import type { AdminRole } from "@/server/auth/access";
import { db, type Transaction } from "@/server/db";
import {
	alumniReferenceRecord,
	type OrganizationScope,
	type ReferenceImportRowError,
	referenceImport,
} from "@/server/db/schema";
import {
	commonScope,
	resolveReach,
	type ScopedProgram,
} from "@/server/organization/scope";

import {
	type CheckedRow,
	checkRows,
	type ImportRecord,
	ImportRejectedError,
	readImportFile,
} from "./import-file";

const FILE_NAME_MAX_LENGTH = 200;
const PREVIEW_CELL_MAX_LENGTH = 160;

/** Programs an import may write to: in scope and open to alumni (PRD 4.1). */
export async function importablePrograms(roles: AdminRole[]) {
	const { programs } = await resolveReach(roles);
	return programs.filter((program) => program.enabled);
}

const recordKey = (record: { studyProgramId: string; nim: string }) =>
	`${record.studyProgramId}:${record.nim}`;

/** Which of the rows have an NIM that their program already lists. */
async function findExisting(
	source: Transaction | typeof db,
	records: ImportRecord[],
) {
	if (records.length === 0) return new Set<string>();
	const rows = await source
		.select({
			studyProgramId: alumniReferenceRecord.studyProgramId,
			nim: alumniReferenceRecord.nim,
		})
		.from(alumniReferenceRecord)
		.where(
			and(
				inArray(alumniReferenceRecord.studyProgramId, [
					...new Set(records.map(({ studyProgramId }) => studyProgramId)),
				]),
				inArray(
					alumniReferenceRecord.nim,
					records.map(({ nim }) => nim),
				),
			),
		);
	return new Set(rows.map(recordKey));
}

const validRecords = (rows: CheckedRow[]) =>
	rows.flatMap(({ record }) => (record ? [record] : []));

/** Checks a file and reports every row. Stores nothing (ADMIN-09). */
export async function previewImport(
	roles: AdminRole[],
	file: File,
): Promise<{ rows: PreviewRow[] }> {
	const rows = checkRows(
		await readImportFile(file),
		await importablePrograms(roles),
	);
	const existing = await findExisting(db, validRecords(rows));
	const clip = (value: string) =>
		value.length > PREVIEW_CELL_MAX_LENGTH
			? `${value.slice(0, PREVIEW_CELL_MAX_LENGTH)}…`
			: value;

	return {
		rows: rows.map(({ line, cells, reasons, record }) => ({
			line,
			nim: record?.nim ?? clip(cells.nim),
			fullName: clip(cells.nama),
			entryYear: clip(cells.angkatan),
			graduationYear: clip(cells.tahun_lulus),
			outcome: !record
				? "error"
				: existing.has(recordKey(record))
					? "existing"
					: "new",
			reasons,
		})),
	};
}

type ImportRequest = {
	actor: AuditActor;
	roles: AdminRole[];
	file: File;
	onExisting: ExistingMode;
};

/** What was learned about a file, kept for the history if it is rejected. */
type Findings = {
	scope: OrganizationScope;
	counts: ImportCounts;
	rowErrors: ReferenceImportRowError[];
};

/**
 * Validates the file again and stores its valid rows, the import and the audit
 * entry together or not at all. A rejected file is kept in the history and the
 * audit log too, then `ImportRejectedError` is thrown.
 */
export async function runImport(request: ImportRequest) {
	const { actor, roles, file, onExisting } = request;
	const programs = await importablePrograms(roles);
	const findings: Findings = {
		scope: roles[0]?.scope ?? fail("An import needs a role."),
		counts: {
			rowCount: 0,
			createdCount: 0,
			updatedCount: 0,
			skippedCount: 0,
			errorCount: 0,
		},
		rowErrors: [],
	};

	try {
		const rows = checkRows(await readImportFile(file), programs);
		const records = validRecords(rows);
		findings.scope = importScope(records, programs) ?? findings.scope;
		findings.rowErrors = rows.flatMap(({ line, reasons }) =>
			reasons.length > 0 ? [{ line, reasons }] : [],
		);
		findings.counts.rowCount = rows.length;
		findings.counts.errorCount = findings.rowErrors.length;

		return await db.transaction(async (tx) => {
			// One import at a time, so the counts match what was written.
			await tx.execute(
				sql`select pg_advisory_xact_lock(hashtext('reference_import'))`,
			);
			const existing = await findExisting(tx, records);
			const created = records.filter((row) => !existing.has(recordKey(row)));
			const written = onExisting === "update" ? records : created;
			findings.counts.skippedCount = records.length - written.length;
			if (written.length === 0) {
				throw new ImportRejectedError("Tidak ada data yang bisa diimpor.");
			}
			const counts: ImportCounts = {
				...findings.counts,
				createdCount: created.length,
				updatedCount: written.length - created.length,
			};

			const entry = await insertImport(tx, request, {
				...findings,
				counts,
				status: "completed",
			});
			await writeRecords(tx, written, entry.id);
			await recordAudit(tx, {
				action: "reference.import",
				actor,
				scope: findings.scope,
				resource: { id: entry.id, label: importLabel(entry.number) },
				note:
					counts.skippedCount + counts.errorCount > 0
						? `${counts.skippedCount} baris dilewati dan ${counts.errorCount} baris bergalat tidak diimpor.`
						: undefined,
				changes: {
					createdCount: { before: 0, after: counts.createdCount },
					updatedCount: { before: 0, after: counts.updatedCount },
				},
			});
			return { number: entry.number, counts };
		});
	} catch (error) {
		if (!(error instanceof ImportRejectedError)) throw withoutRowData(error);

		const entry = await insertImport(db, request, {
			...findings,
			status: "rejected",
			rejection: error.reason,
		});
		await recordDeniedAudit({
			action: "reference.import",
			actor,
			scope: findings.scope,
			resource: { id: entry.id, label: importLabel(entry.number) },
			note: `Ditolak validasi: ${error.reason} Tidak ada data yang diubah.`,
		});
		throw error;
	}
}

/** The unit the stored rows belong to, which may be smaller than the role's. */
function importScope(records: ImportRecord[], programs: ScopedProgram[]) {
	const used = new Set(records.map(({ studyProgramId }) => studyProgramId));
	return commonScope(programs.filter(({ id }) => used.has(id)));
}

async function insertImport(
	source: Transaction | typeof db,
	{ actor, file }: ImportRequest,
	result: Findings & {
		status: "completed" | "rejected";
		rejection?: string;
	},
) {
	const [row] = await source
		.insert(referenceImport)
		.values({
			status: result.status,
			fileName: cleanFileName(file.name),
			rejection: result.rejection,
			...result.counts,
			rowErrors: result.rowErrors,
			...result.scope,
			importedById: actor.id,
		})
		.returning({ id: referenceImport.id, number: referenceImport.number });
	return row ?? fail("The import was not stored.");
}

/** Adds new records and overwrites the existing ones among `records`. */
async function writeRecords(
	tx: Transaction,
	records: ImportRecord[],
	importId: string,
) {
	await tx
		.insert(alumniReferenceRecord)
		.values(
			records.map((record) => ({
				...record,
				firstImportId: importId,
				lastImportId: importId,
			})),
		)
		.onConflictDoUpdate({
			target: [alumniReferenceRecord.studyProgramId, alumniReferenceRecord.nim],
			set: {
				fullName: sql`excluded.full_name`,
				entryYear: sql`excluded.entry_year`,
				graduationYear: sql`excluded.graduation_year`,
				lastImportId: sql`excluded.last_import_id`,
				updatedAt: new Date(),
			},
		});
}

function cleanFileName(name: string) {
	return name.replace(/[\p{Cc}\p{Cf}]/gu, "").slice(0, FILE_NAME_MAX_LENGTH);
}

/**
 * A failed query carries its parameters, here names and NIMs, and the API
 * logs every error. Keep only the PostgreSQL error code.
 */
function withoutRowData(error: unknown) {
	const cause = error instanceof Error ? (error.cause ?? error) : error;
	const code =
		cause && typeof cause === "object" && "code" in cause
			? String(cause.code)
			: "unknown";
	return new Error(`Reference import failed (${code}).`);
}

function fail(message: string): never {
	throw new Error(message);
}
