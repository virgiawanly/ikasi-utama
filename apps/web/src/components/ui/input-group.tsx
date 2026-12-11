"use client";

import type * as React from "react";

import { fieldBoxClass } from "@/components/ui/field-styles";
import { cn } from "@/lib/utils";

/**
 * A field with controls inside its border, such as a password field with a
 * show/hide button. The group draws the border and focus ring; the input and
 * buttons inside stay borderless so nothing overlaps the edge.
 */
function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="input-group"
			className={cn(
				fieldBoxClass,
				"relative flex min-h-11 w-full min-w-0 items-stretch overflow-hidden",
				"has-[[data-slot=input-group-control]:enabled]:hover:border-muted-foreground",
				"has-[[data-slot=input-group-control]:focus-visible]:border-brand-text has-[[data-slot=input-group-control]:focus-visible]:outline-ring has-[[data-slot=input-group-control]:focus-visible]:outline-2",
				"has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive",
				className,
			)}
			{...props}
		/>
	);
}

function InputGroupInput({
	className,
	...props
}: React.ComponentProps<"input">) {
	return (
		<input
			data-slot="input-group-control"
			className={cn(
				"text-foreground placeholder:text-muted-foreground disabled:text-muted-foreground min-w-0 flex-1 bg-transparent px-3 py-2 text-sm leading-5 outline-none disabled:cursor-not-allowed",
				className,
			)}
			{...props}
		/>
	);
}

/**
 * An icon button that fills the end of the group, inside its border. Give it
 * an accessible name with `aria-label`.
 */
function InputGroupButton({
	className,
	type = "button",
	...props
}: React.ComponentProps<"button">) {
	return (
		<button
			type={type}
			data-slot="input-group-button"
			className={cn(
				"text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-ring active:bg-border grid w-11 shrink-0 place-items-center focus-visible:outline-2 focus-visible:-outline-offset-2 [&_svg]:size-5",
				className,
			)}
			{...props}
		/>
	);
}

export { InputGroup, InputGroupButton, InputGroupInput };
