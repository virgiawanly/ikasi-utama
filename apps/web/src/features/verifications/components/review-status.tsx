import type { Icon } from "@phosphor-icons/react";
import {
	CheckCircleIcon,
	ClockIcon,
	MagnifyingGlassIcon,
	QuestionIcon,
	WarningCircleIcon,
	WarningIcon,
	XCircleIcon,
} from "@phosphor-icons/react/dist/ssr";

import { StatusTag, type StatusTone } from "@/components/ui/status-tag";

import { type ReviewStatus, STATUS_LABELS } from "../queue-filters";
import { MATCH_LABELS, type MatchResult } from "../review-rules";

type Look = { tone: StatusTone; icon: Icon };

const STATUS_LOOKS: Record<ReviewStatus, Look> = {
	submitted: { tone: "info", icon: ClockIcon },
	under_review: { tone: "info", icon: MagnifyingGlassIcon },
	needs_correction: { tone: "warning", icon: WarningIcon },
	approved: { tone: "success", icon: CheckCircleIcon },
	rejected: { tone: "danger", icon: XCircleIcon },
};

export function ReviewStatusTag({ status }: { status: ReviewStatus }) {
	return (
		<StatusTag {...STATUS_LOOKS[status]}>{STATUS_LABELS[status]}</StatusTag>
	);
}

const MATCH_LOOKS: Record<MatchResult, Look> = {
	exact: { tone: "success", icon: CheckCircleIcon },
	partial: { tone: "warning", icon: WarningCircleIcon },
	none: { tone: "neutral", icon: QuestionIcon },
};

export function MatchTag({ result }: { result: MatchResult }) {
	return <StatusTag {...MATCH_LOOKS[result]}>{MATCH_LABELS[result]}</StatusTag>;
}

/** Another account uses the applicant's NIM. */
export function NimClaimedTag() {
	return (
		<StatusTag tone="warning" icon={WarningCircleIcon}>
			NIM ganda
		</StatusTag>
	);
}
