// No `server-only` import here or in `@/server/db`: the Better Auth CLI behind
// `pnpm auth:generate` cannot load a config that includes it.
import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

import { ENV } from "@/env";
import { db } from "@/server/db";
import * as schema from "@/server/db/schema/auth";

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: "pg",
		schema,
	}),
	trustedOrigins: [ENV.BETTER_AUTH_URL],
	emailAndPassword: {
		enabled: true,
		// Closed until the registration and alumni verification flow exists.
		disableSignUp: true,
	},
	secret: ENV.BETTER_AUTH_SECRET,
	baseURL: ENV.BETTER_AUTH_URL,
	plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
