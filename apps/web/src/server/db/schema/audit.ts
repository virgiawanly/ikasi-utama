import { defineRelationsPart, sql } from "drizzle-orm";
import {
	check,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

import { roleEnum } from "./membership";
import { faculty, studyProgram, university } from "./organization";

/** `denied`: the attempt was refused and changed nothing (ADMIN-12). */
export const auditOutcomeEnum = pgEnum("audit_outcome", ["success", "denied"]);

/** Areas the audit log can be filtered by. */
export const auditCategories = [
	"alumni_data",
	"moderation",
	"careers",
	"verification",
	"events",
	"communities",
	"access",
] as const;
export type AuditCategory = (typeof auditCategories)[number];

export type AuditValue = string | number | boolean | null;
export type AuditChange = {
	field: string;
	before: AuditValue;
	after: AuditValue;
};

/**
 * Privileged actions and refused attempts (ADMIN-05). Write through
 * `server/audit/audit-log.ts`, which keeps secrets and full NIMs out.
 *
 * Rows are append-only: triggers in the migration refuse update, delete and
 * truncate. Drizzle does not track triggers, so `db:push` does not create them.
 */
export const auditLog = pgTable(
	"audit_log",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		// Shown as AUD-0148. A rolled back action leaves a gap, which does not
		// mean an entry was removed.
		number: integer("number").generatedAlwaysAsIdentity().notNull().unique(),
		action: text("action").notNull(),
		category: text("category").$type<AuditCategory>().notNull(),
		outcome: auditOutcomeEnum("outcome").notNull(),
		// A copy rather than a foreign key: the entry outlives the account and
		// cannot be updated when it is deleted. Null when the system acted.
		actorId: text("actor_id"),
		actorName: text("actor_name"),
		// Role held at the time. Null for the system or an account without one.
		actorRole: roleEnum("actor_role"),
		// Organizational unit of the resource. At most one is set.
		universityId: uuid("university_id").references(() => university.id, {
			onDelete: "restrict",
		}),
		facultyId: uuid("faculty_id").references(() => faculty.id, {
			onDelete: "restrict",
		}),
		studyProgramId: uuid("study_program_id").references(() => studyProgram.id, {
			onDelete: "restrict",
		}),
		// Null when there is no single record, such as a refused import.
		resourceId: text("resource_id"),
		resourceLabel: text("resource_label").notNull(),
		// Stated by the operator.
		reason: text("reason"),
		// Added by the system.
		note: text("note"),
		changes: jsonb("changes")
			.$type<AuditChange[]>()
			.default(sql`'[]'::jsonb`)
			.notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("audit_log_created_at_idx").on(table.createdAt),
		index("audit_log_actor_id_idx").on(table.actorId),
		index("audit_log_study_program_id_idx").on(table.studyProgramId),
		check(
			"audit_log_actor_check",
			sql`(${table.actorId} is null) = (${table.actorName} is null) and (${table.actorId} is not null or ${table.actorRole} is null)`,
		),
		check(
			"audit_log_one_scope_check",
			sql`num_nonnulls(${table.universityId}, ${table.facultyId}, ${table.studyProgramId}) <= 1`,
		),
	],
);

export const auditRelations = defineRelationsPart(
	{ university, faculty, studyProgram, auditLog },
	(r) => ({
		auditLog: {
			university: r.one.university({
				from: r.auditLog.universityId,
				to: r.university.id,
			}),
			faculty: r.one.faculty({
				from: r.auditLog.facultyId,
				to: r.faculty.id,
			}),
			studyProgram: r.one.studyProgram({
				from: r.auditLog.studyProgramId,
				to: r.studyProgram.id,
			}),
		},
	}),
);
