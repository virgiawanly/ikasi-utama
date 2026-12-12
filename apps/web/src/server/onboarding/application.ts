import "server-only";

import { and, desc, eq, ne } from "drizzle-orm";

import type { IdentityDraft } from "@/features/onboarding/identity-rules";
import { identitySchema } from "@/features/onboarding/identity-rules";
import { db, type Transaction } from "@/server/db";
import {
	alumniAffiliation,
	studyProgram,
	type VerificationStatus,
	verificationApplication,
	verificationEvent,
} from "@/server/db/schema";

/** The applicant may still change the data (PRD 4.2: locked while reviewed). */
export const EDITABLE_STATUSES = [
	"draft",
	"needs_correction",
] as const satisfies VerificationStatus[];

export function isEditable(status: VerificationStatus) {
	return (EDITABLE_STATUSES as readonly VerificationStatus[]).includes(status);
}

export class ApplicationLockedError extends Error {}
export class ApplicationIncompleteError extends Error {}

/** Study programs that accept alumni (PRD 4.1). */
export async function getEnabledStudyPrograms() {
	return db.query.studyProgram.findMany({
		columns: { id: true, name: true },
		where: { enabled: true },
		orderBy: { name: "asc" },
	});
}

/**
 * The account's latest application with its timeline, newest event first.
 * Never includes `internalReason`.
 */
export async function getApplication(userId: string) {
	return (
		(await db.query.verificationApplication.findFirst({
			columns: {
				id: true,
				status: true,
				fullName: true,
				nim: true,
				studyProgramId: true,
				entryYear: true,
				graduationYear: true,
				submittedAt: true,
			},
			where: { userId },
			orderBy: { createdAt: "desc" },
			with: {
				studyProgram: { columns: { name: true } },
				events: {
					columns: { id: true, status: true, note: true, createdAt: true },
					orderBy: { createdAt: "desc" },
				},
			},
		})) ?? null
	);
}

export type Application = NonNullable<
	Awaited<ReturnType<typeof getApplication>>
>;

/** What the reviewer asked to correct, when the application is waiting on it. */
export function correctionNote(application: Application | null) {
	if (application?.status !== "needs_correction") return null;
	return (
		application.events.find((event) => event.status === "needs_correction")
			?.note ?? null
	);
}

/** Every field the review page summarizes is filled in. */
export function isComplete(application: Application | null) {
	return (
		application !== null &&
		identitySchema.safeParse({
			fullName: application.fullName ?? "",
			nim: application.nim ?? "",
			studyProgramId: application.studyProgramId ?? "",
			entryYear: application.entryYear ?? "",
			graduationYear: application.graduationYear ?? "",
		}).success
	);
}

async function assertProgramEnabled(studyProgramId: string | undefined) {
	if (!studyProgramId) return;
	const program = await db.query.studyProgram.findFirst({
		columns: { id: true },
		where: { id: studyProgramId, enabled: true },
	});
	if (!program) throw new ApplicationIncompleteError("Unknown study program.");
}

/**
 * Saves identity fields as typed so far. Creates the draft on first save, and
 * refuses once the application is submitted or decided. Only a draft may stay
 * incomplete: a returned application already counts as submitted, so the
 * database requires every field (`verification_application_complete_check`).
 */
export async function saveIdentity(userId: string, draft: IdentityDraft) {
	await assertProgramEnabled(draft.studyProgramId);

	const values = {
		fullName: draft.fullName ?? null,
		nim: draft.nim ?? null,
		studyProgramId: draft.studyProgramId ?? null,
		entryYear: draft.entryYear ?? null,
		graduationYear: draft.graduationYear ?? null,
	};

	await db.transaction(async (tx) => {
		const [current] = await tx
			.select({
				id: verificationApplication.id,
				status: verificationApplication.status,
			})
			.from(verificationApplication)
			.where(eq(verificationApplication.userId, userId))
			.orderBy(desc(verificationApplication.createdAt))
			.limit(1)
			.for("update");

		if (!current) {
			await tx
				.insert(verificationApplication)
				.values({ userId, ...values })
				// Two first saves at once: the open-application index keeps one.
				.onConflictDoNothing();
			return;
		}
		if (!isEditable(current.status)) throw new ApplicationLockedError();
		if (current.status !== "draft" && Object.values(values).includes(null)) {
			throw new ApplicationIncompleteError();
		}

		await tx
			.update(verificationApplication)
			.set(values)
			.where(eq(verificationApplication.id, current.id));
	});
}

/**
 * Whether another account already claimed or holds this NIM in the program.
 * Knowing an NIM proves nothing (PRD 9.2), so a match only flags the
 * application for the reviewer.
 */
async function hasNimConflict(
	tx: Transaction,
	userId: string,
	studyProgramId: string,
	nim: string,
) {
	const [affiliation] = await tx
		.select({ id: alumniAffiliation.id })
		.from(alumniAffiliation)
		.where(
			and(
				eq(alumniAffiliation.studyProgramId, studyProgramId),
				eq(alumniAffiliation.nim, nim),
				ne(alumniAffiliation.userId, userId),
			),
		)
		.limit(1);
	if (affiliation) return true;

	const [application] = await tx
		.select({ id: verificationApplication.id })
		.from(verificationApplication)
		.where(
			and(
				eq(verificationApplication.studyProgramId, studyProgramId),
				eq(verificationApplication.nim, nim),
				ne(verificationApplication.userId, userId),
				ne(verificationApplication.status, "draft"),
			),
		)
		.limit(1);
	return application !== undefined;
}

/**
 * Sends the application for review with the applicant's declaration that the
 * data is true. The data stays locked until a reviewer asks for a correction.
 */
export async function submitApplication(userId: string) {
	await db.transaction(async (tx) => {
		const [current] = await tx
			.select()
			.from(verificationApplication)
			.where(eq(verificationApplication.userId, userId))
			.orderBy(desc(verificationApplication.createdAt))
			.limit(1)
			.for("update");

		if (!current) throw new ApplicationIncompleteError();
		if (!isEditable(current.status)) throw new ApplicationLockedError();

		const parsed = identitySchema.safeParse({
			fullName: current.fullName ?? "",
			nim: current.nim ?? "",
			studyProgramId: current.studyProgramId ?? "",
			entryYear: current.entryYear ?? "",
			graduationYear: current.graduationYear ?? "",
		});
		if (!parsed.success) throw new ApplicationIncompleteError();

		const program = await tx
			.select({ id: studyProgram.id })
			.from(studyProgram)
			.where(
				and(
					eq(studyProgram.id, parsed.data.studyProgramId),
					eq(studyProgram.enabled, true),
				),
			);
		if (program.length === 0) throw new ApplicationIncompleteError();

		const now = new Date();
		await tx
			.update(verificationApplication)
			.set({
				status: "submitted",
				nimConflict: await hasNimConflict(
					tx,
					userId,
					parsed.data.studyProgramId,
					parsed.data.nim,
				),
				declaredAt: now,
				submittedAt: now,
			})
			.where(eq(verificationApplication.id, current.id));
		await tx.insert(verificationEvent).values({
			applicationId: current.id,
			status: "submitted",
			actorId: userId,
			createdAt: now,
		});
	});
}
