import { ORPCError } from "@orpc/server";
import z from "zod";

import { identityDraftSchema } from "@/features/onboarding/identity-rules";
import {
	ApplicationIncompleteError,
	ApplicationLockedError,
	saveIdentity,
	submitApplication,
} from "@/server/onboarding/application";

import { applicantProcedure } from "../procedures";

/** Maps the application rules to errors the onboarding forms understand. */
function toOrpcError(error: unknown): never {
	if (error instanceof ApplicationLockedError) {
		throw new ORPCError("CONFLICT", { message: "Application is locked." });
	}
	if (error instanceof ApplicationIncompleteError) {
		throw new ORPCError("BAD_REQUEST", {
			message: "Application is incomplete.",
		});
	}
	throw error;
}

export const onboardingRouter = {
	/** Saves the identity form, complete or not (PRD 4.2 step 2). */
	saveIdentity: applicantProcedure
		.input(identityDraftSchema)
		.handler(async ({ context, input }) => {
			await saveIdentity(context.session.user.id, input).catch(toOrpcError);
		}),

	/** Sends the saved data for review, with the declaration that it is true. */
	submit: applicantProcedure
		.input(z.object({ declaration: z.literal(true) }))
		.handler(async ({ context }) => {
			await submitApplication(context.session.user.id).catch(toOrpcError);
		}),
};
