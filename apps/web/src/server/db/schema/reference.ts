import { type Column, defineRelationsPart, sql } from "drizzle-orm";
import {
	check,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	smallint,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { faculty, studyProgram, university } from "./organization";

/** `rejected`: the whole file was refused and changed no reference data. */
export const referenceImportStatusEnum = pgEnum("reference_import_status", [
	"completed",
	"rejected",
]);

/**
 * Why a row was not imported. Only the row number and fixed reasons: never
 * the contents of the row, which are personal data.
 */
export type ReferenceImportRowError = { line: number; reasons: string[] };

/** Every confirmed CSV import (ADMIN-09). A preview leaves no row here. */
export const referenceImport = pgTable(
	"reference_import",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		// Shown as IMP-003. A rolled back import leaves a gap.
		number: integer("number").generatedAlwaysAsIdentity().notNull().unique(),
		status: referenceImportStatusEnum("status").notNull(),
		fileName: text("file_name").notNull(),
		// Why the file was rejected.
		rejection: text("rejection"),
		rowCount: integer("row_count").default(0).notNull(),
		createdCount: integer("created_count").default(0).notNull(),
		updatedCount: integer("updated_count").default(0).notNull(),
		skippedCount: integer("skipped_count").default(0).notNull(),
		errorCount: integer("error_count").default(0).notNull(),
		rowErrors: jsonb("row_errors")
			.$type<ReferenceImportRowError[]>()
			.default(sql`'[]'::jsonb`)
			.notNull(),
		// Smallest unit that holds every program in the file. Decides who may see
		// this import. Exactly one is set.
		universityId: uuid("university_id").references(() => university.id, {
			onDelete: "restrict",
		}),
		facultyId: uuid("faculty_id").references(() => faculty.id, {
			onDelete: "restrict",
		}),
		studyProgramId: uuid("study_program_id").references(() => studyProgram.id, {
			onDelete: "restrict",
		}),
		importedById: text("imported_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		check(
			"reference_import_one_scope_check",
			sql`num_nonnulls(${table.universityId}, ${table.facultyId}, ${table.studyProgramId}) = 1`,
		),
		check(
			"reference_import_result_check",
			sql`case when ${table.status} = 'completed' then ${table.rejection} is null and ${table.createdCount} + ${table.updatedCount} + ${table.skippedCount} + ${table.errorCount} = ${table.rowCount} else ${table.rejection} is not null and ${table.createdCount} + ${table.updatedCount} = 0 end`,
		),
	],
);

/**
 * A name as compared between an application and reference data: letter case,
 * punctuation and spacing do not count.
 */
export const comparableName = (name: Column) =>
	sql<string>`btrim(lower(regexp_replace(${name}, '[[:space:][:punct:]]+', ' ', 'g')))`;

/**
 * A graduate as the institution lists them (PRD 4.2 step 3). Helps reviewers
 * match applications and proves nothing on its own. Sensitive: never shown to
 * the public or to members.
 */
export const alumniReferenceRecord = pgTable(
	"alumni_reference_record",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		studyProgramId: uuid("study_program_id")
			.notNull()
			.references(() => studyProgram.id, { onDelete: "restrict" }),
		// Digits only, normalized like the NIM of an application so they match.
		// Shown in full to authorized operators (ADMIN-08).
		nim: text("nim").notNull(),
		fullName: text("full_name").notNull(),
		entryYear: smallint("entry_year").notNull(),
		graduationYear: smallint("graduation_year").notNull(),
		// The import that added the record, and the last one that wrote it.
		firstImportId: uuid("first_import_id")
			.notNull()
			.references(() => referenceImport.id, { onDelete: "restrict" }),
		lastImportId: uuid("last_import_id")
			.notNull()
			.references(() => referenceImport.id, { onDelete: "restrict" }),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		uniqueIndex("alumni_reference_record_program_nim_key").on(
			table.studyProgramId,
			table.nim,
		),
		// Finds the same name under another NIM when an application is matched.
		index("alumni_reference_record_program_name_idx").on(
			table.studyProgramId,
			comparableName(table.fullName),
		),
		check(
			"alumni_reference_record_years_check",
			sql`${table.entryYear} <= ${table.graduationYear}`,
		),
	],
);

export const referenceRelations = defineRelationsPart(
	{ user, studyProgram, referenceImport, alumniReferenceRecord },
	(r) => ({
		referenceImport: {
			importedBy: r.one.user({
				from: r.referenceImport.importedById,
				to: r.user.id,
			}),
		},
		alumniReferenceRecord: {
			studyProgram: r.one.studyProgram({
				from: r.alumniReferenceRecord.studyProgramId,
				to: r.studyProgram.id,
				optional: false,
			}),
			firstImport: r.one.referenceImport({
				from: r.alumniReferenceRecord.firstImportId,
				to: r.referenceImport.id,
				optional: false,
			}),
			lastImport: r.one.referenceImport({
				from: r.alumniReferenceRecord.lastImportId,
				to: r.referenceImport.id,
				optional: false,
			}),
		},
	}),
);
