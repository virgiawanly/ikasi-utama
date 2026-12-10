import type { Database } from "../index";
import { faculty, studyProgram, university } from "../schema";

/**
 * The initial organization (PRD 4.1): Universitas Widyatama, with Sistem
 * Informasi as the one enabled program. Safe to run more than once.
 */
export async function seedOrganization(db: Database) {
	await db
		.insert(university)
		.values({ slug: "widyatama", name: "Universitas Widyatama" })
		.onConflictDoNothing();
	const uni = await db.query.university.findFirst({
		where: { slug: "widyatama" },
	});
	if (!uni) throw new Error("University seed row is missing.");

	await db
		.insert(faculty)
		.values({ universityId: uni.id, slug: "teknik", name: "Fakultas Teknik" })
		.onConflictDoNothing();
	const fac = await db.query.faculty.findFirst({
		where: { universityId: uni.id, slug: "teknik" },
	});
	if (!fac) throw new Error("Faculty seed row is missing.");

	await db
		.insert(studyProgram)
		.values({
			facultyId: fac.id,
			slug: "sistem-informasi",
			name: "Sistem Informasi",
			shortName: "SI",
			enabled: true,
		})
		.onConflictDoNothing();
	const program = await db.query.studyProgram.findFirst({
		where: { slug: "sistem-informasi" },
	});
	if (!program) throw new Error("Study program seed row is missing.");

	return { university: uni, faculty: fac, studyProgram: program };
}
