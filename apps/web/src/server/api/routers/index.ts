import type { RouterClient } from "@orpc/server";

import { publicProcedure } from "../procedures";
import { onboardingRouter } from "./onboarding";
import { referencesRouter } from "./references";
import { verificationsRouter } from "./verifications";

export const appRouter = {
	healthCheck: publicProcedure.handler(() => {
		return "OK";
	}),
	onboarding: onboardingRouter,
	references: referencesRouter,
	verifications: verificationsRouter,
};

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
