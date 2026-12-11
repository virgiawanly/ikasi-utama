import "server-only";

import { auth } from "@/server/auth";
import { RESET_TOKEN_PREFIX } from "@/server/auth/password-reset";
import { db } from "@/server/db";

/**
 * The email address of the account a reset token belongs to, or null when the
 * token is unknown, expired or already used. Checked the way Better Auth
 * checks it when the new password is saved. Showing the address reveals
 * nothing: only someone who received the email holds the token.
 */
export async function findResetTokenEmail(token: string) {
	const { internalAdapter } = await auth.$context;
	const found = await internalAdapter.findVerificationValue(
		`${RESET_TOKEN_PREFIX}${token}`,
	);
	if (!found || found.expiresAt < new Date()) return null;

	const owner = await db.query.user.findFirst({
		columns: { email: true, status: true },
		where: { id: found.value },
	});
	if (!owner || owner.status === "deactivated") return null;
	return owner.email;
}
