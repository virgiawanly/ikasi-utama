import "server-only";

import { cache } from "react";

import { db } from "@/server/db";

export type AdminRole = {
	role: "officer" | "program_admin";
	/** Name of the organizational unit the role is scoped to. */
	scopeName: string;
	permissions: string[];
};

export type AccountAccess = {
	/** Holds at least one verified alumni affiliation (PRD 4.2 step 6). */
	isMember: boolean;
	/** Active elevated roles. Empty for ordinary alumni and applicants. */
	adminRoles: AdminRole[];
};

/** Membership and roles of a user, read once per request. */
export const getAccountAccess = cache(
	async (userId: string): Promise<AccountAccess> => {
		const [affiliation, assignments] = await Promise.all([
			db.query.alumniAffiliation.findFirst({
				columns: { id: true },
				where: { userId },
			}),
			db.query.roleAssignment.findMany({
				columns: { role: true, permissions: true },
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
				scopeName:
					assignment.studyProgram?.name ??
					assignment.faculty?.name ??
					assignment.university?.name ??
					"",
			})),
		};
	},
);
