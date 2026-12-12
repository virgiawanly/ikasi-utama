import { defineRelationsPart } from "drizzle-orm";
import {
	boolean,
	index,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

// Academic hierarchy (PRD 4.1): University → Faculty → StudyProgram. One
// university today, but nothing here assumes Sistem Informasi.

const timestamps = {
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.defaultNow()
		.$onUpdate(() => new Date())
		.notNull(),
};

export const university = pgTable("university", {
	id: uuid("id").primaryKey().defaultRandom(),
	slug: text("slug").notNull().unique(),
	name: text("name").notNull(),
	...timestamps,
});

export const faculty = pgTable(
	"faculty",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		universityId: uuid("university_id")
			.notNull()
			.references(() => university.id, { onDelete: "restrict" }),
		slug: text("slug").notNull(),
		name: text("name").notNull(),
		...timestamps,
	},
	(table) => [
		uniqueIndex("faculty_university_slug_key").on(
			table.universityId,
			table.slug,
		),
	],
);

export const studyProgram = pgTable(
	"study_program",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		facultyId: uuid("faculty_id")
			.notNull()
			.references(() => faculty.id, { onDelete: "restrict" }),
		slug: text("slug").notNull().unique(),
		name: text("name").notNull(),
		shortName: text("short_name"),
		// Only enabled programs accept alumni and appear in the product.
		enabled: boolean("enabled").default(false).notNull(),
		...timestamps,
	},
	(table) => [index("study_program_faculty_id_idx").on(table.facultyId)],
);

/** One organizational unit, for a role or a record that belongs to it. */
export type OrganizationScope =
	| { universityId: string }
	| { facultyId: string }
	| { studyProgramId: string };

export const organizationRelations = defineRelationsPart(
	{ university, faculty, studyProgram },
	(r) => ({
		university: {
			faculties: r.many.faculty(),
		},
		faculty: {
			university: r.one.university({
				from: r.faculty.universityId,
				to: r.university.id,
				optional: false,
			}),
			studyPrograms: r.many.studyProgram(),
		},
		studyProgram: {
			faculty: r.one.faculty({
				from: r.studyProgram.facultyId,
				to: r.faculty.id,
				optional: false,
			}),
		},
	}),
);
