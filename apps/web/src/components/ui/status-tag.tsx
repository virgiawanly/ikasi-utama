import type { Icon } from "@phosphor-icons/react";
import type * as React from "react";

import { cn } from "@/lib/utils";

const TONES = {
	neutral: "bg-muted text-muted-foreground",
	info: "bg-info-surface text-info",
	success: "bg-success-surface text-success",
	warning: "bg-warning-surface text-warning",
	danger: "bg-danger-surface text-destructive",
} as const;

export type StatusTone = keyof typeof TONES;

/** Status indicator (section 5): the text carries the meaning, not the color. */
export function StatusTag({
	tone,
	icon: TagIcon,
	className,
	children,
}: {
	tone: StatusTone;
	icon: Icon;
	className?: string;
	children: React.ReactNode;
}) {
	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs leading-5 font-semibold",
				TONES[tone],
				className,
			)}
		>
			<TagIcon aria-hidden="true" /> {children}
		</span>
	);
}
