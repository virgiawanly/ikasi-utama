import type * as React from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** A labeled control with helper or error text below (section 5). */
function Field({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="field"
			className={cn("flex w-full flex-col gap-1.5", className)}
			{...props}
		/>
	);
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="field-group"
			className={cn("flex w-full flex-col gap-4", className)}
			{...props}
		/>
	);
}

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
	return (
		<fieldset
			data-slot="field-set"
			className={cn("flex min-w-0 flex-col gap-3", className)}
			{...props}
		/>
	);
}

function FieldLegend({ className, ...props }: React.ComponentProps<"legend">) {
	return (
		<legend
			data-slot="field-legend"
			className={cn(
				"text-foreground mb-1.5 text-[13px] leading-5 font-semibold",
				className,
			)}
			{...props}
		/>
	);
}

function FieldLabel(props: React.ComponentProps<typeof Label>) {
	return <Label data-slot="field-label" {...props} />;
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
	return (
		<p
			data-slot="field-description"
			className={cn("text-muted-foreground text-[13px] leading-5", className)}
			{...props}
		/>
	);
}

/**
 * The error under a field. Link it from the control with `aria-describedby`
 * and set `aria-invalid` on the control; renders nothing without a message.
 */
function FieldError({
	className,
	children,
	...props
}: React.ComponentProps<"p">) {
	if (!children) return null;
	return (
		<p
			data-slot="field-error"
			className={cn("text-destructive text-sm", className)}
			{...props}
		>
			{children}
		</p>
	);
}

export {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
};
