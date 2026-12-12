import "server-only";

import type { Route } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/server/auth";
import {
	type AdminRequirement,
	getAccountAccess,
	rolesWith,
} from "@/server/auth/access";
import {
	ADMIN_HOME,
	homePath,
	MEMBER_HOME,
	VERIFY_EMAIL,
} from "@/server/auth/redirect";

/**
 * The current session, read once per request. A deactivated account counts as
 * signed out, even with a session created before it was deactivated.
 */
export const getSession = cache(async () => {
	const session = await auth.api.getSession({ headers: await headers() });
	if (!session || session.user.status === "deactivated") return null;
	return session;
});

/**
 * Returns the session, or sends a signed-out visitor to the login page and
 * back to `returnTo` afterwards.
 *
 * Hiding a link is not authorization. Call a guard in every protected page as
 * well as its layout: layouts are not rendered again on client navigation.
 */
export async function requireSession(returnTo: string) {
	const session = await getSession();
	if (!session) {
		redirect(`/login?next=${encodeURIComponent(returnTo)}` as Route);
	}
	return session;
}

/**
 * A signed-in account with a confirmed email address, and what it may access.
 * Pages that any such account may open, whatever its membership, use this.
 */
export async function requireVerifiedSession(returnTo: string) {
	const session = await requireSession(returnTo);
	if (!session.user.emailVerified) redirect(VERIFY_EMAIL);
	const access = await getAccountAccess(session.user.id);
	return { session, access };
}

/** Member pages: verified alumni only (PRD 9.1). */
export async function requireMember(returnTo: string) {
	const result = await requireVerifiedSession(returnTo);
	if (!result.access.isMember) redirect(homePath(result.access));
	return result;
}

/** Administration: an active officer or program administrator role. */
export async function requireAdmin(returnTo: string) {
	const result = await requireVerifiedSession(returnTo);
	if (result.access.adminRoles.length === 0) {
		redirect(homePath(result.access));
	}
	return result;
}

/**
 * An administration page that needs a permission. Read only what `roles`
 * reach. Mirrors `adminProcedure` for pages.
 */
export async function requireAdminPermission(
	returnTo: string,
	requirement: AdminRequirement,
) {
	const result = await requireAdmin(returnTo);
	const roles = rolesWith(result.access, requirement);
	if (roles.length === 0) redirect(ADMIN_HOME);
	return { ...result, roles };
}

/** Onboarding: signed-in accounts that are not verified alumni yet. */
export async function requireApplicant(returnTo: string) {
	const result = await requireVerifiedSession(returnTo);
	if (result.access.isMember) redirect(MEMBER_HOME);
	return result;
}
