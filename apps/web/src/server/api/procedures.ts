import { ORPCError, os } from "@orpc/server";

import type { AuditAction } from "@/server/audit/actions";
import { type AuditActor, recordDeniedAudit } from "@/server/audit/audit-log";
import {
	type AccountAccess,
	type AdminRequirement,
	type AdminRole,
	getAccountAccess,
	rolesWith,
} from "@/server/auth/access";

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

/** An active account with a verified email, and what it may access. */
async function requireVerifiedAccount({ session }: Context) {
	if (!session?.user || session.user.status === "deactivated") {
		throw new ORPCError("UNAUTHORIZED");
	}
	if (!session.user.emailVerified) throw new ORPCError("FORBIDDEN");
	return { session, access: await getAccountAccess(session.user.id) };
}

/**
 * Onboarding: a signed-in account with a verified email that is not a
 * verified alumnus yet. Mirrors `requireApplicant` for pages.
 */
const requireApplicant = o.middleware(async ({ context, next }) => {
	const { session, access } = await requireVerifiedAccount(context);
	if (access.isMember) throw new ORPCError("FORBIDDEN");
	return next({ context: { session } });
});

export const applicantProcedure = publicProcedure.use(requireApplicant);

/** The account as the audit log names it, with the role it relied on. */
export function auditActor(
	user: { id: string; name: string },
	role: AdminRole | undefined,
): AuditActor {
	return { id: user.id, name: user.name, role: role?.role ?? null };
}

/**
 * Administration: an account whose roles allow the action. The handler gets
 * those roles as `roles` and must keep to their scopes. `denied` names the
 * action in the audit log when the account lacks the permission (ADMIN-12).
 * Mirrors `requireAdminPermission` for pages.
 */
export function adminProcedure(
	requirement: AdminRequirement,
	denied?: { action: AuditAction; label: string; note: string },
) {
	return publicProcedure.use(
		o.middleware(async ({ context, next }) => {
			const { session, access } = await requireVerifiedAccount(context);
			const roles = rolesWith(access, requirement);
			if (roles.length === 0) {
				if (denied) await recordRefusal(session.user, access, denied);
				throw new ORPCError("FORBIDDEN");
			}
			return next({ context: { session, access, roles } });
		}),
	);
}

async function recordRefusal(
	user: { id: string; name: string },
	access: AccountAccess,
	denied: { action: AuditAction; label: string; note: string },
) {
	const role = access.adminRoles[0];
	await recordDeniedAudit({
		action: denied.action,
		actor: auditActor(user, role),
		scope: role?.scope,
		resource: { label: denied.label },
		note: denied.note,
	});
}
