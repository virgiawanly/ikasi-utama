import { Input as InputPrimitive } from "@base-ui/react/input";
import type * as React from "react";

import { fieldBoxClass, fieldFocusClass } from "@/components/ui/field-styles";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
	return (
		<InputPrimitive
			type={type}
			data-slot="input"
			className={cn(
				fieldBoxClass,
				fieldFocusClass,
				"placeholder:text-muted-foreground enabled:hover:border-muted-foreground disabled:text-muted-foreground file:text-foreground min-h-11 w-full min-w-0 px-3 py-2 file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-semibold disabled:cursor-not-allowed",
				className,
			)}
			{...props}
		/>
	);
}

export { Input };
