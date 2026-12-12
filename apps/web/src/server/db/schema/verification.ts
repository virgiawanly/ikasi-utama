import { defineRelationsPart, sql } from "drizzle-orm";
import {
	boolean,
	check,
	index,
	integer,
	pgEnum,
	pgTable,
	smallint,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { studyProgram } from "./organization";

/** Verification states (PRD 4.2). */
export const verificationStatusEnum = pgEnum("verification_status", [
	"draft",
	"submitted",
	"under_review",
	"needs_correction",
	"approved",
	"rejected",
]);
export type VerificationStatus =
	(typeof verificationStatusEnum.enumValues)[number];

/**
 * An applicant's identity and academic data, submitted for review (PRD 4.2
 * steps 2 to 5). Fields may be empty while it is a draft. Approval creates an
 * `alumni_affiliation` row; this row stays as the record of what was claimed.
 */
export const verificationApplication = pgTable(
	"verification_application",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		// Shown to reviewers as V-024. Drafts take a number too, so the queue has
		// gaps.
		number: integer("number").generatedAlwaysAsIdentity().notNull().unique(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		status: verificationStatusEnum("status").default("draft").notNull(),
		// As on the diploma, which may differ from the account name.
		fullName: text("full_name"),
		// Digits only, stored normalized. Private: shown to authorized reviewers
		// only, never on a profile (ALUM-02).
		nim: text("nim"),
		studyProgramId: uuid("study_program_id").references(() => studyProgram.id, {
			onDelete: "restrict",
		}),
		entryYear: smallint("entry_year"),
		graduationYear: smallint("graduation_year"),
		// Another account claimed or holds the same NIM in the same program when
		// this was last submitted. The applicant is never told (PRD 9.2): the
		// reviewer decides.
		nimConflict: boolean("nim_conflict").default(false).notNull(),
		// When the applicant last declared the data true and their own.
		declaredAt: timestamp("declared_at", { withTimezone: true }),
		submittedAt: timestamp("submitted_at", { withTimezone: true }),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		// One open application per account. A decided one stays as history.
		uniqueIndex("verification_application_open_user_key")
			.on(table.userId)
			.where(sql`${table.status} not in ('approved', 'rejected')`),
		index("verification_application_status_idx").on(table.status),
		index("verification_application_program_nim_idx").on(
			table.studyProgramId,
			table.nim,
		),
		check(
			"verification_application_complete_check",
			sql`${table.status} = 'draft' or (${table.fullName} is not null and ${table.nim} is not null and ${table.studyProgramId} is not null and ${table.entryYear} is not null and ${table.graduationYear} is not null and ${table.declaredAt} is not null and ${table.submittedAt} is not null)`,
		),
		check(
			"verification_application_years_check",
			sql`${table.entryYear} is null or ${table.graduationYear} is null or ${table.entryYear} <= ${table.graduationYear}`,
		),
	],
);

/**
 * Each status an application entered after its first submission, with who
 * moved it there. The applicant sees the timeline and `note`, never
 * `internalReason`.
 */
export const verificationEvent = pgTable(
	"verification_event",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		applicationId: uuid("application_id")
			.notNull()
			.references(() => verificationApplication.id, { onDelete: "cascade" }),
		status: verificationStatusEnum("status").notNull(),
		// The applicant on submission, a reviewer otherwise.
		actorId: text("actor_id").references(() => user.id, {
			onDelete: "set null",
		}),
		// Instructions shown to the applicant, such as what to correct.
		note: text("note"),
		// For reviewers and the audit trail only (PRD 4.2 step 5).
		internalReason: text("internal_reason"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("verification_event_application_id_idx").on(
			table.applicationId,
			table.createdAt,
		),
	],
);

export const verificationRelations = defineRelationsPart(
	{ user, studyProgram, verificationApplication, verificationEvent },
	(r) => ({
		verificationApplication: {
			user: r.one.user({
				from: r.verificationApplication.userId,
				to: r.user.id,
				optional: false,
			}),
			studyProgram: r.one.studyProgram({
				from: r.verificationApplication.studyProgramId,
				to: r.studyProgram.id,
			}),
			events: r.many.verificationEvent(),
		},
		verificationEvent: {
			application: r.one.verificationApplication({
				from: r.verificationEvent.applicationId,
				to: r.verificationApplication.id,
				optional: false,
			}),
			actor: r.one.user({
				from: r.verificationEvent.actorId,
				to: r.user.id,
			}),
		},
	}),
);
