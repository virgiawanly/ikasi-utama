import type * as React from "react";

import { cn } from "@/lib/utils";

/** Persistent field label: 13px semibold above the field. */
function Label({ className, ...props }: React.ComponentProps<"label">) {
	return (
		<label
			data-slot="label"
			className={cn(
				"text-foreground block text-[13px] leading-5 font-semibold select-none group-data-[disabled=true]:opacity-50",
				className,
			)}
			{...props}
		/>
	);
}

/** The "(wajib)" or "(opsional)" note after a label's text. */
function LabelHint({ className, ...props }: React.ComponentProps<"span">) {
	return (
		<span
			className={cn("text-muted-foreground font-normal", className)}
			{...props}
		/>
	);
}

export { Label, LabelHint };
