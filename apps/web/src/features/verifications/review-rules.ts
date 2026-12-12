import z from "zod";

// Wording and limits of an application review, shared by the decision form
// and the server. The server enforces them.

export const REVIEW_TEXT_MAX_LENGTH = 300;

/** A note to the applicant or a reason, when the decision needs one. */
export const requiredReviewText = z
	.string()
	.trim()
	.min(1)
	.max(REVIEW_TEXT_MAX_LENGTH);

export const optionalReviewText = z
	.string()
	.trim()
	.max(REVIEW_TEXT_MAX_LENGTH)
	.transform((text) => text || undefined)
	.optional();

export const DECISIONS = ["approve", "requestCorrection", "reject"] as const;
export type Decision = (typeof DECISIONS)[number];

/**
 * How an application compares with reference data. Informs the reviewer and
 * decides nothing (PRD 4.2 step 4).
 */
export type MatchResult = "exact" | "partial" | "none";

export const MATCH_LABELS: Record<MatchResult, string> = {
	exact: "Ada kandidat cocok",
	partial: "Perlu konfirmasi",
	none: "Belum ada kecocokan",
};

/** Why the server refused a review, as the form explains it. */
export type ReviewRefusal =
	| "not_found"
	| "outdated"
	| "own_application"
	| "already_affiliated";

/** "V-024" */
export function applicationLabel(number: number) {
	return `V-${String(number).padStart(3, "0")}`;
}

/** The number in "V-024", "v24" or "24". Null for any other text. */
export function parseApplicationLabel(text: string) {
	const digits = /^(?:v-?)?0*([1-9]\d{0,8})$/i.exec(text.trim())?.[1];
	return digits ? Number(digits) : null;
}
