// No `server-only` import here or in `@/server/db`: the Better Auth CLI behind
// `pnpm auth:generate` cannot load a config that includes it.
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { after } from "next/server";

import { ENV } from "@/env";
import { db } from "@/server/db";
import * as schema from "@/server/db/schema/auth";
import { sendEmail } from "@/server/email/mailer";
import {
	resetPasswordTemplate,
	verifyEmailTemplate,
} from "@/server/email/templates";

// How long email links stay valid, in seconds. Shared with the templates so
// the email states the real expiry.
const VERIFY_EMAIL_TTL = 60 * 60;
const RESET_PASSWORD_TTL = 60 * 60;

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
		// Closed until the registration and alumni verification flow exists.
		disableSignUp: true,
		resetPasswordTokenExpiresIn: RESET_PASSWORD_TTL,
		revokeSessionsOnPasswordReset: true,
		sendResetPassword: async ({ user, url }) => {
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
		sendVerificationEmail: async ({ user, url }) => {
			await sendEmail(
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
		},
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
