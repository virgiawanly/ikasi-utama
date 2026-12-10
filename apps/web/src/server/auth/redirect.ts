import type { Route } from "next";

import type { Session } from "@/server/auth";

const MEMBER_HOME = "/app" satisfies Route;
const VERIFY_EMAIL = "/verify-email";

/**
 * Accepts only a same-origin path, so `?next=` cannot send someone to another
 * site after they sign in. Parsing it the way a browser would also catches
 * `//host`, `/\\host` and paths with tabs or newlines, which resolve to
 * another origin.
 */
export function safeNextPath(next: string | null | undefined): string | null {
	if (!next?.startsWith("/")) return null;

	const base = "http://internal.invalid";
	const url = new URL(next, base);
	if (url.origin !== base || url.pathname === "/login") return null;

	return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Where a signed-in user belongs. An account that still has a step to finish
 * is always sent to that step, even if `next` points elsewhere.
 *
 * Membership status and admin roles come from the affiliation and role tables
 * in #7; add their branches here when those tables exist (PRD 4.2 step 6,
 * business rule 9.1): pending applicants go to `/onboarding/status`.
 */
export function resolveSignedInPath(
	user: Session["user"],
	next?: string | null,
): Route {
	if (!user.emailVerified) return VERIFY_EMAIL as Route;

	return (safeNextPath(next) ?? MEMBER_HOME) as Route;
}
