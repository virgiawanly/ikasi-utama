import "server-only";

import { and, eq, ne } from "drizzle-orm";
import { ENV } from "@/env";
import {
	applicationLabel,
	type ReviewRefusal,
} from "@/features/verifications/review-rules";
import {
	type AuditActor,
	recordAudit,
	recordDeniedAudit,
} from "@/server/audit/audit-log";
import type { AdminRole } from "@/server/auth/access";
import { MEMBER_HOME, ONBOARDING_HOME } from "@/server/auth/redirect";
import { db, type Transaction } from "@/server/db";
import { withoutRowData } from "@/server/db/query-error";
import {
	alumniAffiliation,
	studyProgram,
	user,
	type VerificationStatus,
	verificationApplication,
	verificationEvent,
} from "@/server/db/schema";
import { verificationResultTemplate } from "@/server/email/templates";
import { type Dispatch, notify } from "@/server/notifications/notify";
import { resolveReach, roleReaching } from "@/server/organization/scope";

import { submittedData } from "./application-data";

/** The review was refused and changed nothing. */
export class ReviewRefusedError extends Error {
	constructor(readonly refusal: ReviewRefusal) {
		super(`Review refused: ${refusal}.`);
	}
}

type ReviewRequest = {
	reviewer: { id: string; name: string };
	/** The reviewer's roles that allow verification. */
	roles: AdminRole[];
	applicationId: string;
	/** Submission the reviewer looked at. A later one has other data. */
	submittedAt: Date;
};

type Transition = {
	action:
		| "verification.start_review"
		| "verification.approve"
		| "verification.request_correction"
		| "verification.reject";
	from: VerificationStatus[];
	to: "under_review" | "approved" | "needs_correction" | "rejected";
	/** Shown to the applicant. */
	note?: string;
	/** Shown to reviewers only (PRD 4.2 step 5). */
	internalReason?: string;
};

// A decision may skip `under_review`. Approved and rejected are final, and an
// application sent back waits for the applicant.
const UNDECIDED: VerificationStatus[] = ["submitted", "under_review"];

/** Tells the applicant and other reviewers that someone is on it. */
export function startReview(request: ReviewRequest) {
	return review(request, {
		action: "verification.start_review",
		from: ["submitted"],
		to: "under_review",
	});
}

/** Creates the alumni affiliation, which opens the member area. */
export function approveApplication(
	request: ReviewRequest,
	internalReason?: string,
) {
	return review(request, {
		action: "verification.approve",
		from: UNDECIDED,
		to: "approved",
		internalReason,
	});
}

/** Unlocks the data for the applicant, with what to correct. */
export function requestCorrection(request: ReviewRequest, note: string) {
	return review(request, {
		action: "verification.request_correction",
		from: UNDECIDED,
		to: "needs_correction",
		note,
	});
}

export function rejectApplication(
	request: ReviewRequest,
	internalReason: string,
) {
	return review(request, {
		action: "verification.reject",
		from: UNDECIDED,
		to: "rejected",
		internalReason,
	});
}

/**
 * Moves an application to its next status. The status, its event, the
 * affiliation, the audit entry and the applicant's notification are stored
 * together or not at all; the email goes out afterwards. A refused attempt is
 * audited (ADMIN-12) and throws `ReviewRefusedError`.
 */
async function review(request: ReviewRequest, transition: Transition) {
	const application = await findApplication(request.applicationId);
	if (!application) throw new ReviewRefusedError("not_found");

	const reach = await resolveReach(request.roles);
	const program = reach.programs.find(
		({ id }) => id === application.studyProgramId,
	);
	const role =
		(program && roleReaching(request.roles, program)) ?? request.roles[0];
	const attempt = {
		action: transition.action,
		actor: {
			id: request.reviewer.id,
			name: request.reviewer.name,
			role: role?.role ?? null,
		},
		scope: { studyProgramId: application.studyProgramId },
		resource: {
			id: application.id,
			label: `${application.fullName} (${applicationLabel(application.number)})`,
		},
	};
	const refuse = async (refusal: ReviewRefusal, note: string) => {
		await recordDeniedAudit({ ...attempt, note });
		throw new ReviewRefusedError(refusal);
	};

	if (!program) {
		// Answered like an unknown ID, so it does not reveal what exists.
		return refuse("not_found", "Pengajuan di luar cakupan akun.");
	}
	if (application.userId === request.reviewer.id) {
		return refuse(
			"own_application",
			"Peninjau tidak dapat memutuskan pengajuannya sendiri.",
		);
	}

	let dispatch: Dispatch | undefined;
	try {
		dispatch = await db.transaction((tx) =>
			apply(tx, request, transition, attempt, {
				id: application.userId,
				name: application.accountName,
				programName: application.programName,
			}),
		);
	} catch (error) {
		if (!(error instanceof ReviewRefusedError)) {
			throw withoutRowData("Application review", error);
		}
		if (error.refusal === "already_affiliated") {
			return refuse(
				error.refusal,
				"NIM atau akun ini sudah terhubung ke alumni terverifikasi di program studi yang sama.",
			);
		}
		throw error;
	}

	dispatch?.sendEmail();
}

async function findApplication(id: string) {
	const [row] = await db
		.select({
			id: verificationApplication.id,
			number: verificationApplication.number,
			userId: verificationApplication.userId,
			fullName: verificationApplication.fullName,
			studyProgramId: studyProgram.id,
			programName: studyProgram.name,
			accountName: user.name,
		})
		.from(verificationApplication)
		.innerJoin(user, eq(user.id, verificationApplication.userId))
		.innerJoin(
			studyProgram,
			eq(studyProgram.id, verificationApplication.studyProgramId),
		)
		.where(
			and(
				eq(verificationApplication.id, id),
				ne(verificationApplication.status, "draft"),
			),
		);
	return row;
}

async function apply(
	tx: Transaction,
	{ reviewer, applicationId, submittedAt }: ReviewRequest,
	{ action, from, to, note, internalReason }: Transition,
	attempt: {
		actor: AuditActor;
		scope: { studyProgramId: string };
		resource: { id: string; label: string };
	},
	applicant: { id: string; name: string; programName: string },
): Promise<Dispatch | undefined> {
	// Locked, so two reviewers cannot both decide.
	const [current] = await tx
		.select()
		.from(verificationApplication)
		.where(eq(verificationApplication.id, applicationId))
		.for("update");
	if (
		!current ||
		!from.includes(current.status) ||
		current.submittedAt?.getTime() !== submittedAt.getTime() ||
		current.studyProgramId !== attempt.scope.studyProgramId
	) {
		throw new ReviewRefusedError("outdated");
	}
	const { studyProgramId, nim, entryYear, graduationYear } =
		submittedData(current);
	const now = new Date();

	if (to === "approved") {
		// The unique indexes decide, also between two approvals at once: one
		// affiliation per account and per NIM in a program (PRD 9.4).
		const created = await tx
			.insert(alumniAffiliation)
			.values({
				userId: current.userId,
				studyProgramId,
				nim,
				entryYear,
				graduationYear,
				verifiedAt: now,
				verifiedById: reviewer.id,
			})
			.onConflictDoNothing()
			.returning({ id: alumniAffiliation.id });
		if (created.length === 0) {
			throw new ReviewRefusedError("already_affiliated");
		}
	}

	await tx
		.update(verificationApplication)
		.set({ status: to })
		.where(eq(verificationApplication.id, applicationId));
	await tx.insert(verificationEvent).values({
		applicationId,
		status: to,
		actorId: reviewer.id,
		note,
		internalReason,
		createdAt: now,
	});

	// The audit log keeps only the fields each action lists: the academic data
	// is recorded for an approval alone.
	const changes = {
		status: { before: current.status, after: to },
		nim: { before: null, after: nim },
		entryYear: { before: null, after: entryYear },
		graduationYear: { before: null, after: graduationYear },
	};
	await recordAudit(tx, {
		...attempt,
		action,
		reason: note ?? internalReason,
		changes,
	});

	// Starting a review is for the reviewers; the applicant hears the decision.
	if (to === "under_review") return;
	const path = to === "approved" ? MEMBER_HOME : ONBOARDING_HOME;
	return notify(tx, {
		recipientId: applicant.id,
		actorId: reviewer.id,
		kind: "verification.result",
		data: { result: to, programName: applicant.programName },
		link: path,
		email: verificationResultTemplate({
			name: applicant.name,
			result: to,
			programName: applicant.programName,
			url: `${ENV.BETTER_AUTH_URL}${path}`,
		}),
	});
}
