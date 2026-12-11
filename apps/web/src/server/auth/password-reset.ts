// No `server-only` import: loaded by the auth config (see `./index.ts`).
import { and, asc, eq, gt, like } from "drizzle-orm";

import { db } from "@/server/db";
import { verification } from "@/server/db/schema/auth";

/** Better Auth stores each reset token as `reset-password:<token>`. */
export const RESET_TOKEN_PREFIX = "reset-password:";

/** At most one reset email per address in this many seconds. */
export const RESET_EMAIL_INTERVAL = 60;

/**
 * Whether the reset email for `token` may be sent. Better Auth limits requests
 * per IP address only, so without this anyone could flood one inbox from many
 * addresses. Only the oldest token created for the account in the last
 * interval is sent, so two requests at the same moment still send one email.
 * A token that is not sent is deleted. The requester gets the same answer
 * either way (AUTH-05).
 *
 * Assumes Better Auth stores identifiers in plain text, its default.
 */
export async function claimResetEmail(userId: string, token: string) {
	const identifier = `${RESET_TOKEN_PREFIX}${token}`;
	const since = new Date(Date.now() - RESET_EMAIL_INTERVAL * 1000);
	const oldest = await db
		.select({ identifier: verification.identifier })
		.from(verification)
		.where(
			and(
				eq(verification.value, userId),
				like(verification.identifier, `${RESET_TOKEN_PREFIX}%`),
				gt(verification.createdAt, since),
			),
		)
		.orderBy(asc(verification.createdAt), asc(verification.id))
		.limit(1);

	if (oldest[0]?.identifier === identifier) return true;
	await discardResetToken(token);
	return false;
}

/** Deletes a reset token that will never be sent. */
export async function discardResetToken(token: string) {
	await db
		.delete(verification)
		.where(eq(verification.identifier, `${RESET_TOKEN_PREFIX}${token}`));
}
