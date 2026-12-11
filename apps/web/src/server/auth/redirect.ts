import type { Route } from "next";

import type { AccountAccess } from "@/server/auth/access";

export const MEMBER_HOME = "/app" satisfies Route;
export const ADMIN_HOME = "/admin" satisfies Route;
export const ONBOARDING_HOME = "/onboarding/status" satisfies Route;
export const VERIFY_EMAIL = "/verify-email" satisfies Route;

const BASE = "http://internal.invalid";

/**
 * Accepts only a same-origin path, so `?next=` cannot send someone to another
 * site after they sign in. Parsing it the way a browser would also catches
 * `//host`, `/\\host` and paths with tabs or newlines, which resolve to
 * another origin.
 */
export function safeNextPath(next: string | null | undefined): string | null {
	if (!next?.startsWith("/")) return null;

	const url = new URL(next, BASE);
	if (url.origin !== BASE || url.pathname === "/login") return null;

	return `${url.pathname}${url.search}${url.hash}`;
}

/** Whether an account may open a path. Mirrors the layout guards. */
function canOpen(path: string, access: AccountAccess) {
	const { pathname } = new URL(path, BASE);
	const within = (area: string) =>
		pathname === area || pathname.startsWith(`${area}/`);

	if (within(MEMBER_HOME)) return access.isMember;
	if (within(ADMIN_HOME)) return access.adminRoles.length > 0;
	if (within("/onboarding")) return !access.isMember;
	return true;
}

/** The home of an account with a verified email. */
export function homePath(access: AccountAccess): Route {
	if (access.isMember) return MEMBER_HOME;
	if (access.adminRoles.length > 0) return ADMIN_HOME;
	// Applicants stay in onboarding until approved (PRD 9.1).
	return ONBOARDING_HOME;
}

/**
 * Where a signed-in user belongs. `next` is honored only when it is safe and
 * the account may open it; an unverified email always comes first.
 */
export function resolveSignedInPath(
	user: { emailVerified: boolean },
	access: AccountAccess,
	next?: string | null,
): Route {
	if (!user.emailVerified) return VERIFY_EMAIL;

	const safe = safeNextPath(next);
	if (safe && canOpen(safe, access)) return safe as Route;
	return homePath(access);
}
