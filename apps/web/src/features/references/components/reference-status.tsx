import type { Icon } from "@phosphor-icons/react";
import {
	CheckCircleIcon,
	ClockIcon,
	LinkBreakIcon,
	LinkIcon,
	WarningIcon,
	XCircleIcon,
} from "@phosphor-icons/react/dist/ssr";

import { StatusTag, type StatusTone } from "@/components/ui/status-tag";

import { LINK_LABELS, type LinkState } from "../reference-filters";

type Look = { tone: StatusTone; icon: Icon };

const LINK_LOOKS: Record<LinkState, Look> = {
	linked: { tone: "success", icon: LinkIcon },
	pending: { tone: "info", icon: ClockIcon },
	unlinked: { tone: "neutral", icon: LinkBreakIcon },
};

/** Whether an account or application claims the record's NIM. */
export function LinkStateTag({ state }: { state: LinkState }) {
	return <StatusTag {...LINK_LOOKS[state]}>{LINK_LABELS[state]}</StatusTag>;
}

export function ImportStatusTag({
	status,
	errorCount,
}: {
	status: "completed" | "rejected";
	errorCount: number;
}) {
	if (status === "rejected") {
		return (
			<StatusTag tone="danger" icon={XCircleIcon}>
				Ditolak
			</StatusTag>
		);
	}
	return errorCount > 0 ? (
		<StatusTag tone="warning" icon={WarningIcon}>
			Selesai dengan galat
		</StatusTag>
	) : (
		<StatusTag tone="success" icon={CheckCircleIcon}>
			Selesai
		</StatusTag>
	);
}
