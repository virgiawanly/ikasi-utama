import { defineRelationsPart, isNotNull, sql } from "drizzle-orm";
import {
	check,
	index,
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

/**
 * A verified academic link between a user and a study program (PRD 4.1).
 * A row exists only once the affiliation is approved: applications and their
 * review states belong to the verification flow, not here. Having at least one
 * row is what makes an account a verified alumnus.
 */
export const alumniAffiliation = pgTable(
	"alumni_affiliation",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		studyProgramId: uuid("study_program_id")
			.notNull()
			.references(() => studyProgram.id, { onDelete: "restrict" }),
		// Student number. Private by default (ALUM-02): only authorized operators
		// see it, in full (ADMIN-08).
		nim: text("nim"),
		entryYear: smallint("entry_year"),
		graduationYear: smallint("graduation_year").notNull(),
		verifiedAt: timestamp("verified_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		// Null when the record came from a seed or an import rather than a review.
		verifiedById: text("verified_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		// One platform identity per person and program (PRD 9.4).
		uniqueIndex("alumni_affiliation_user_program_key").on(
			table.userId,
			table.studyProgramId,
		),
		uniqueIndex("alumni_affiliation_program_nim_key")
			.on(table.studyProgramId, table.nim)
			.where(isNotNull(table.nim)),
		index("alumni_affiliation_study_program_id_idx").on(table.studyProgramId),
		check(
			"alumni_affiliation_years_check",
			sql`${table.entryYear} is null or ${table.entryYear} <= ${table.graduationYear}`,
		),
	],
);

/**
 * Elevated roles (PRD 3.2). Being an alumnus is not a role: it follows from a
 * verified affiliation. Roles add administrative access on top.
 */
export const roleEnum = pgEnum("role", ["officer", "program_admin"]);

/**
 * What an officer may do within their scope. A program administrator holds
 * every permission, so the list stays empty for that role.
 */
export const officerPermissions = [
	"verify",
	"events",
	"communities",
	"careers",
	"content",
	"moderation",
	"export",
	"access",
] as const;
export type OfficerPermission = (typeof officerPermissions)[number];

/**
 * A role granted to a user within one organizational unit. Exactly one of the
 * three scope columns is set. Revoking keeps the row for the audit trail.
 */
export const roleAssignment = pgTable(
	"role_assignment",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		role: roleEnum("role").notNull(),
		universityId: uuid("university_id").references(() => university.id, {
			onDelete: "restrict",
		}),
		facultyId: uuid("faculty_id").references(() => faculty.id, {
			onDelete: "restrict",
		}),
		studyProgramId: uuid("study_program_id").references(() => studyProgram.id, {
			onDelete: "restrict",
		}),
		permissions: text("permissions")
			.$type<OfficerPermission>()
			.array()
			.default(sql`'{}'::text[]`)
			.notNull(),
		grantedById: text("granted_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		grantedAt: timestamp("granted_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
		revokedAt: timestamp("revoked_at", { withTimezone: true }),
		revokedById: text("revoked_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		// Role changes need a stated reason (ADMIN-11).
		reason: text("reason"),
	},
	(table) => [
		index("role_assignment_user_id_idx").on(table.userId),
		check(
			"role_assignment_one_scope_check",
			sql`num_nonnulls(${table.universityId}, ${table.facultyId}, ${table.studyProgramId}) = 1`,
		),
	],
);

export const membershipRelations = defineRelationsPart(
	{
		user,
		university,
		faculty,
		studyProgram,
		alumniAffiliation,
		roleAssignment,
	},
	(r) => ({
		alumniAffiliation: {
			user: r.one.user({
				from: r.alumniAffiliation.userId,
				to: r.user.id,
				optional: false,
			}),
			studyProgram: r.one.studyProgram({
				from: r.alumniAffiliation.studyProgramId,
				to: r.studyProgram.id,
				optional: false,
			}),
		},
		roleAssignment: {
			user: r.one.user({
				from: r.roleAssignment.userId,
				to: r.user.id,
				optional: false,
			}),
			university: r.one.university({
				from: r.roleAssignment.universityId,
				to: r.university.id,
			}),
			faculty: r.one.faculty({
				from: r.roleAssignment.facultyId,
				to: r.faculty.id,
			}),
			studyProgram: r.one.studyProgram({
				from: r.roleAssignment.studyProgramId,
				to: r.studyProgram.id,
			}),
		},
	}),
);
