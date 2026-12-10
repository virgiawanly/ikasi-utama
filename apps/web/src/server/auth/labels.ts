import type { AccountAccess } from "@/server/auth/access";

const ROLE_LABELS = {
	program_admin: "Admin program studi",
	officer: "Pengurus",
} as const;

/** How the account menu describes the account in each area. */
export function accountStatusLabel(
	access: AccountAccess,
	area: "member" | "admin" | "onboarding",
) {
	const role = access.adminRoles[0]?.role;
	if (area === "admin" && role) return ROLE_LABELS[role];
	if (access.isMember) return "Alumni terverifikasi";
	if (role) return ROLE_LABELS[role];
	return "Menunggu verifikasi";
}
