import type * as React from "react";

import { cn } from "@/lib/utils";

/**
 * White surface with a 1px border and 8px radius (section 5). Panels are flat:
 * no shadow. `accent` adds the orange top edge used by auth and decision
 * panels.
 */
function Panel({
	className,
	accent = false,
	...props
}: React.ComponentProps<"section"> & { accent?: boolean }) {
	return (
		<section
			data-slot="panel"
			className={cn(
				"border-border bg-card text-card-foreground rounded-lg border",
				accent && "border-t-brand-secondary border-t-3",
				className,
			)}
			{...props}
		/>
	);
}

/**
 * Titled header row, holding at most one link, note or button. With a button
 * it gets vertical padding equal to its horizontal padding.
 */
function PanelHeader({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="panel-header"
			className={cn(
				"border-border flex min-h-13 flex-wrap items-center justify-between gap-x-3 border-b px-4 py-1 md:px-5",
				"has-[>[data-slot=button]]:gap-y-2 has-[>[data-slot=button]]:py-4 md:has-[>[data-slot=button]]:py-5",
				className,
			)}
			{...props}
		/>
	);
}

function PanelTitle({ className, ...props }: React.ComponentProps<"h2">) {
	return (
		<h2
			data-slot="panel-title"
			className={cn("text-base leading-6 font-semibold", className)}
			{...props}
		/>
	);
}

/** A content row: 16px padding, 20px from `md`. */
function PanelContent({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="panel-content"
			className={cn("px-4 py-4 md:px-5", className)}
			{...props}
		/>
	);
}

export { Panel, PanelContent, PanelHeader, PanelTitle };
