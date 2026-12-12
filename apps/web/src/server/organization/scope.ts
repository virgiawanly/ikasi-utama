import "server-only";

import type { AdminRole } from "@/server/auth/access";
import { db } from "@/server/db";
import type { OrganizationScope } from "@/server/db/schema";

export type ScopedProgram = {
	id: string;
	name: string;
	enabled: boolean;
	facultyId: string;
	universityId: string;
};

/** Everything a set of roles reaches, as IDs to filter queries with. */
export type ScopeReach = {
	programs: ScopedProgram[];
	/** Faculties reached as a whole, not through one of their programs. */
	facultyIds: string[];
	universityIds: string[];
};

/**
 * Resolves roles to the units they reach: a university role covers its
 * faculties, and a faculty role covers its programs (PRD 4.1).
 */
export async function resolveReach(roles: AdminRole[]): Promise<ScopeReach> {
	const universityIds: string[] = [];
	const directFacultyIds: string[] = [];
	const programIds: string[] = [];
	for (const { scope } of roles) {
		if ("universityId" in scope) universityIds.push(scope.universityId);
		else if ("facultyId" in scope) directFacultyIds.push(scope.facultyId);
		else programIds.push(scope.studyProgramId);
	}

	const [faculties, programs] = await Promise.all([
		db.query.faculty.findMany({
			columns: { id: true },
			where: { universityId: { in: universityIds } },
		}),
		db.query.studyProgram.findMany({
			columns: { id: true, name: true, enabled: true, facultyId: true },
			where: {
				OR: [
					{ id: { in: programIds } },
					{ facultyId: { in: directFacultyIds } },
					{ faculty: { universityId: { in: universityIds } } },
				],
			},
			with: { faculty: { columns: { universityId: true } } },
			orderBy: { name: "asc" },
		}),
	]);

	return {
		programs: programs.map(({ faculty, ...program }) => ({
			...program,
			universityId: faculty.universityId,
		})),
		facultyIds: [
			...new Set([...directFacultyIds, ...faculties.map(({ id }) => id)]),
		],
		universityIds,
	};
}

/** The role that reaches a program, as the audit log names it. */
export function roleReaching(roles: AdminRole[], program: ScopedProgram) {
	return roles.find(({ scope }) => {
		if ("studyProgramId" in scope) return scope.studyProgramId === program.id;
		if ("facultyId" in scope) return scope.facultyId === program.facultyId;
		return scope.universityId === program.universityId;
	});
}

/** The smallest unit that holds every program. Null without any program. */
export function commonScope(
	programs: ScopedProgram[],
): OrganizationScope | null {
	const [first] = programs;
	if (!first) return null;
	if (programs.every(({ id }) => id === first.id)) {
		return { studyProgramId: first.id };
	}
	if (programs.every(({ facultyId }) => facultyId === first.facultyId)) {
		return { facultyId: first.facultyId };
	}
	// One university today (PRD 4.1). Programs of two would need one import each.
	return { universityId: first.universityId };
}
