import type { ReviewStatus } from "@/features/verifications/queue-filters";
import type { verificationApplication } from "@/server/db/schema";

type Row = Pick<
	typeof verificationApplication.$inferSelect,
	| "status"
	| "fullName"
	| "nim"
	| "studyProgramId"
	| "entryYear"
	| "graduationYear"
	| "submittedAt"
>;

/**
 * The data of an application after its first submission. A check in the
 * database keeps every field filled in for any status but `draft`.
 */
export function submittedData({
	status,
	fullName,
	nim,
	studyProgramId,
	entryYear,
	graduationYear,
	submittedAt,
}: Row) {
	if (
		status === "draft" ||
		fullName === null ||
		nim === null ||
		studyProgramId === null ||
		entryYear === null ||
		graduationYear === null ||
		submittedAt === null
	) {
		throw new Error("Application was never submitted.");
	}
	return {
		status: status satisfies ReviewStatus,
		fullName,
		nim,
		studyProgramId,
		entryYear,
		graduationYear,
		submittedAt,
	};
}
