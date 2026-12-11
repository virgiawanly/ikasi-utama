import { ORPCError, os } from "@orpc/server";

import { getAccountAccess } from "@/server/auth/access";

import type { Context } from "./context";

export const o = os.$context<Context>();

export const publicProcedure = o;

const requireAuth = o.middleware(async ({ context, next }) => {
	if (!context.session?.user) {
		throw new ORPCError("UNAUTHORIZED");
	}
	return next({
		context: {
			session: context.session,
		},
	});
});

export const protectedProcedure = publicProcedure.use(requireAuth);

/**
 * Onboarding: a signed-in account with a verified email that is not a
 * verified alumnus yet. Mirrors `requireApplicant` for pages.
 */
const requireApplicant = o.middleware(async ({ context, next }) => {
	const session = context.session;
	if (!session?.user || session.user.status === "deactivated") {
		throw new ORPCError("UNAUTHORIZED");
	}
	if (!session.user.emailVerified) throw new ORPCError("FORBIDDEN");
	const access = await getAccountAccess(session.user.id);
	if (access.isMember) throw new ORPCError("FORBIDDEN");
	return next({ context: { session } });
});

export const applicantProcedure = publicProcedure.use(requireApplicant);
