// No `server-only` import here or in `@/server/db`: the Better Auth CLI behind
// `pnpm auth:generate` cannot load a config that includes it.
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { betterAuth } from "better-auth";
import {
	APIError,
	createAuthMiddleware,
	createEmailVerificationToken,
} from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { after } from "next/server";

import { ENV } from "@/env";
import {
	NAME_MAX_LENGTH,
	PASSWORD_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	RESET_PASSWORD_CALLBACK,
	VERIFY_EMAIL_CALLBACK,
} from "@/lib/account-rules";
import {
	claimResetEmail,
	discardResetToken,
} from "@/server/auth/password-reset";
import { db } from "@/server/db";
import * as schema from "@/server/db/schema/auth";
import { sendEmail } from "@/server/email/mailer";
import {
	accountExistsTemplate,
	type EmailMessage,
	resetPasswordTemplate,
	verifyEmailTemplate,
} from "@/server/email/templates";

// How long email links stay valid, in seconds. Shared with the templates so
// the email states the real expiry.
const VERIFY_EMAIL_TTL = 60 * 60;
const RESET_PASSWORD_TTL = 60 * 60;

/**
 * Sends after the response. Better Auth awaits the verification email when it
 * is resent without a session, so a slow SMTP server would otherwise show
 * which addresses are registered and unverified (AUTH-05). The error carries
 * no address or token (see `sendEmail`).
 */
function sendInBackground(to: string, message: EmailMessage) {
	after(() =>
		sendEmail(to, message).catch((error: unknown) => {
			console.error(error instanceof Error ? error.message : error);
		}),
	);
}

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: "pg",
		schema,
	}),
	trustedOrigins: [ENV.BETTER_AUTH_URL],
	user: {
		additionalFields: {
			// `active`, `suspended` or `deactivated`. Set by administrators only.
			// A suspended account can still sign in and read (PRD 9.9); a
			// deactivated one cannot sign in.
			status: {
				type: ["active", "suspended", "deactivated"],
				required: true,
				defaultValue: "active",
				input: false,
			},
		},
	},
	databaseHooks: {
		session: {
			create: {
				before: async (session) => {
					const owner = await db.query.user.findFirst({
						columns: { status: true },
						where: { id: session.userId },
					});
					// Runs only after the password matched, so this message does not
					// reveal whether an email is registered.
					if (owner?.status === "deactivated") {
						throw new APIError("FORBIDDEN", {
							code: "ACCOUNT_DEACTIVATED",
							message: "This account has been deactivated.",
						});
					}
				},
			},
		},
	},
	emailAndPassword: {
		enabled: true,
		minPasswordLength: PASSWORD_MIN_LENGTH,
		maxPasswordLength: PASSWORD_MAX_LENGTH,
		// Sign-up never signs in. Better Auth then answers a registered address
		// exactly like a new one, instead of "user already exists" (AUTH-05).
		// The session starts when the verification link is opened.
		autoSignIn: false,
		onExistingUserSignUp: async ({ user }) => {
			if (!user.emailVerified) {
				// Registered before but never verified: send a fresh link, built the
				// way Better Auth builds the one it sends on sign-up.
				const token = await createEmailVerificationToken(
					ENV.BETTER_AUTH_SECRET,
					user.email,
					undefined,
					VERIFY_EMAIL_TTL,
					{ userId: user.id },
				);
				const url = new URL("/api/auth/verify-email", ENV.BETTER_AUTH_URL);
				url.search = new URLSearchParams({
					token,
					callbackURL: VERIFY_EMAIL_CALLBACK,
				}).toString();
				sendInBackground(
					user.email,
					verifyEmailTemplate({
						name: user.name,
						url: url.toString(),
						expiresInSeconds: VERIFY_EMAIL_TTL,
					}),
				);
				return;
			}
			sendInBackground(
				user.email,
				accountExistsTemplate({
					name: user.name,
					url: `${ENV.BETTER_AUTH_URL}/login`,
				}),
			);
		},
		resetPasswordTokenExpiresIn: RESET_PASSWORD_TTL,
		revokeSessionsOnPasswordReset: true,
		// Runs after the response (see `advanced.backgroundTasks`), so nothing
		// here changes what the requester sees.
		sendResetPassword: async ({ user, url, token }) => {
			// A deactivated account cannot sign in with any password.
			if ((user as { status?: string }).status === "deactivated") {
				await discardResetToken(token);
				return;
			}
			if (!(await claimResetEmail(user.id, token))) return;
			await sendEmail(
				user.email,
				resetPasswordTemplate({
					name: user.name,
					url,
					expiresInSeconds: RESET_PASSWORD_TTL,
				}),
			);
		},
	},
	emailVerification: {
		expiresIn: VERIFY_EMAIL_TTL,
		sendOnSignUp: true,
		// Opening the link signs the person in, since sign-up did not.
		autoSignInAfterVerification: true,
		sendVerificationEmail: async ({ user, url }) => {
			sendInBackground(
				user.email,
				verifyEmailTemplate({
					name: user.name,
					url,
					expiresInSeconds: VERIFY_EMAIL_TTL,
				}),
			);
		},
	},
	// AUTH-05. Better Auth only limits requests that reach its HTTP handler, so
	// sign-in must go through `authClient`, not `auth.api` in a Server Action.
	// Counters live in the database so they survive restarts and are shared by
	// every server instance. Enabled in development too, so the limit can be
	// tried locally.
	rateLimit: {
		enabled: true,
		storage: "database",
		customRules: {
			"/sign-in/email": { window: 60, max: 5 },
			"/sign-up/email": { window: 60, max: 5 },
			// Per IP address. `claimResetEmail` also limits emails per address.
			"/request-password-reset": { window: 60, max: 3 },
			"/reset-password": { window: 60, max: 5 },
			// `/send-verification-email` keeps Better Auth's default: 3 a minute.
		},
	},
	hooks: {
		before: createAuthMiddleware(async (ctx) => {
			// Verification links always lead to the verify-email page, whatever
			// the client asked for.
			if (ctx.path === "/send-verification-email") {
				return {
					context: {
						body: { ...ctx.body, callbackURL: VERIFY_EMAIL_CALLBACK },
					},
				};
			}
			// Reset links always lead to the reset page.
			if (ctx.path === "/request-password-reset") {
				return {
					context: {
						body: { ...ctx.body, redirectTo: RESET_PASSWORD_CALLBACK },
					},
				};
			}
			if (ctx.path !== "/sign-up/email") return;

			// Better Auth accepts any string as a name. Checked before the
			// endpoint runs, so an invalid name is refused the same way for a
			// registered address and a new one.
			const name =
				typeof ctx.body?.name === "string" ? ctx.body.name.trim() : "";
			if (!name || name.length > NAME_MAX_LENGTH) {
				throw new APIError("BAD_REQUEST", {
					code: "INVALID_NAME",
					message: `Name must be 1 to ${NAME_MAX_LENGTH} characters.`,
				});
			}
			return {
				context: {
					body: { ...ctx.body, name, callbackURL: VERIFY_EMAIL_CALLBACK },
				},
			};
		}),
	},
	advanced: {
		// Emails are sent after the response, so a password reset request for a
		// registered address answers as fast as one for an unknown address
		// (AUTH-05). Better Auth logs a failed send. `after` is best-effort; move
		// sending to a job queue if lost emails become a problem.
		backgroundTasks: { handler: (task) => after(() => task) },
	},
	secret: ENV.BETTER_AUTH_SECRET,
	baseURL: ENV.BETTER_AUTH_URL,
	plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
