import { ORPCError } from "@orpc/server";
import z from "zod";

import {
	optionalReviewText,
	requiredReviewText,
} from "@/features/verifications/review-rules";
import type { AuditAction } from "@/server/audit/actions";
import {
	approveApplication,
	ReviewRefusedError,
	rejectApplication,
	requestCorrection,
	startReview,
} from "@/server/verifications/review";

import { adminProcedure } from "../procedures";

/** The form explains a refusal, so its reason is sent along. */
function toOrpcError(error: unknown): never {
	if (error instanceof ReviewRefusedError) {
		const { refusal } = error;
		const code =
			refusal === "not_found"
				? "NOT_FOUND"
				: refusal === "own_application"
					? "FORBIDDEN"
					: "CONFLICT";
		throw new ORPCError(code, {
			message: "The review was refused.",
			data: { refusal },
		});
	}
	throw error;
}

const reviewProcedure = (action: AuditAction) =>
	adminProcedure("verify", {
		action,
		label: "Pengajuan verifikasi",
		note: "Akun tidak memiliki izin untuk meninjau pengajuan. Tidak ada data yang diubah.",
	});

/** The application and the submission the reviewer has on screen. */
const target = { applicationId: z.uuid(), submittedAt: z.date() };

export const verificationsRouter = {
	/** Marks an application as being reviewed. */
	startReview: reviewProcedure("verification.start_review")
		.input(z.object(target))
		.handler(({ context, input }) =>
			startReview({
				reviewer: context.session.user,
				roles: context.roles,
				...input,
			}).catch(toOrpcError),
		),

	/** Always a reviewer's decision, however well the data matches. */
	approve: reviewProcedure("verification.approve")
		.input(z.object({ ...target, internalReason: optionalReviewText }))
		.handler(({ context, input: { internalReason, ...input } }) =>
			approveApplication(
				{
					reviewer: context.session.user,
					roles: context.roles,
					...input,
				},
				internalReason,
			).catch(toOrpcError),
		),

	/** Sends the application back with a note the applicant reads. */
	requestCorrection: reviewProcedure("verification.request_correction")
		.input(z.object({ ...target, note: requiredReviewText }))
		.handler(({ context, input: { note, ...input } }) =>
			requestCorrection(
				{
					reviewer: context.session.user,
					roles: context.roles,
					...input,
				},
				note,
			).catch(toOrpcError),
		),

	/** Closes the application. The reason stays with the reviewers. */
	reject: reviewProcedure("verification.reject")
		.input(z.object({ ...target, internalReason: requiredReviewText }))
		.handler(({ context, input: { internalReason, ...input } }) =>
			rejectApplication(
				{
					reviewer: context.session.user,
					roles: context.roles,
					...input,
				},
				internalReason,
			).catch(toOrpcError),
		),
};
