import type { RouterClient } from "@orpc/server";

import { publicProcedure } from "../procedures";
import { onboardingRouter } from "./onboarding";
import { referencesRouter } from "./references";

export const appRouter = {
	healthCheck: publicProcedure.handler(() => {
		return "OK";
	}),
	onboarding: onboardingRouter,
	references: referencesRouter,
};

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
