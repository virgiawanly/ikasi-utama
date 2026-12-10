import type { RouterClient } from "@orpc/server";

import { publicProcedure } from "../procedures";
import { onboardingRouter } from "./onboarding";

export const appRouter = {
	healthCheck: publicProcedure.handler(() => {
		return "OK";
	}),
	onboarding: onboardingRouter,
};

export type AppRouter = typeof appRouter;
export type AppRouterClient = RouterClient<typeof appRouter>;
