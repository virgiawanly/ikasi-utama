import "server-only";

import type { Route } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/server/auth";

/** The current session, read once per request. */
export const getSession = cache(async () =>
	auth.api.getSession({ headers: await headers() }),
);

/**
 * Returns the session, or sends a signed-out visitor to the login page and
 * back to `returnTo` afterwards. Hiding a link is not authorization: call this
 * in every protected page and layout.
 */
export async function requireSession(returnTo: string) {
	const session = await getSession();
	if (!session) {
		redirect(`/login?next=${encodeURIComponent(returnTo)}` as Route);
	}
	return session;
}
