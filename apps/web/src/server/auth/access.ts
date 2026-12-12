import "server-only";

import { cache } from "react";

import { db } from "@/server/db";
import type { OfficerPermission, OrganizationScope } from "@/server/db/schema";

export type AdminRole = {
	role: "officer" | "program_admin";
	/** Name of the organizational unit the role is scoped to. */
	scopeName: string;
	/** The unit itself. The role reaches everything below it. */
	scope: OrganizationScope;
	/** What an officer may do. Empty for a program administrator, who may do
	 * everything: check with `rolesWith`, never with this list. */
	permissions: OfficerPermission[];
};

export type AccountAccess = {
	/** Holds at least one verified alumni affiliation (PRD 4.2 step 6). */
	isMember: boolean;
	/** Active elevated roles. Empty for ordinary alumni and applicants. */
	adminRoles: AdminRole[];
};

/**
 * What an action needs: one of the delegated permissions, or the program
 * administrator role itself for actions that are never delegated.
 */
export type AdminRequirement = OfficerPermission | "program_admin";

/**
 * The roles that allow an action. Empty means it is refused; otherwise the
 * action reaches only the scopes of these roles, not of the account's others.
 */
export function rolesWith(
	access: AccountAccess,
	requirement: AdminRequirement,
): AdminRole[] {
	return access.adminRoles.filter(
		(role) =>
			role.role === "program_admin" ||
			(requirement !== "program_admin" &&
				role.permissions.includes(requirement)),
	);
}

/** A check in the database keeps exactly one of the three columns set. */
function toScope(assignment: {
	universityId: string | null;
	facultyId: string | null;
	studyProgramId: string | null;
}): OrganizationScope {
	const { universityId, facultyId, studyProgramId } = assignment;
	if (studyProgramId) return { studyProgramId };
	if (facultyId) return { facultyId };
	if (universityId) return { universityId };
	throw new Error("Role assignment without a scope.");
}

/** Membership and roles of a user, read once per request. */
export const getAccountAccess = cache(
	async (userId: string): Promise<AccountAccess> => {
		const [affiliation, assignments] = await Promise.all([
			db.query.alumniAffiliation.findFirst({
				columns: { id: true },
				where: { userId },
			}),
			db.query.roleAssignment.findMany({
				columns: {
					role: true,
					permissions: true,
					universityId: true,
					facultyId: true,
					studyProgramId: true,
				},
				where: { userId, revokedAt: { isNull: true } },
				with: {
					university: { columns: { name: true } },
					faculty: { columns: { name: true } },
					studyProgram: { columns: { name: true } },
				},
			}),
		]);

		return {
			isMember: affiliation !== undefined,
			adminRoles: assignments.map((assignment) => ({
				role: assignment.role,
				permissions: assignment.permissions,
				scope: toScope(assignment),
				scopeName:
					assignment.studyProgram?.name ??
					assignment.faculty?.name ??
					assignment.university?.name ??
					"",
			})),
		};
	},
);
