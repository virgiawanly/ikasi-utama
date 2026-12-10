import type * as React from "react";

import { fieldBoxClass, fieldFocusClass } from "@/components/ui/field-styles";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
	return (
		<textarea
			data-slot="textarea"
			className={cn(
				fieldBoxClass,
				fieldFocusClass,
				"placeholder:text-muted-foreground enabled:hover:border-muted-foreground disabled:text-muted-foreground field-sizing-content min-h-24 w-full px-3 py-2 disabled:cursor-not-allowed",
				className,
			)}
			{...props}
		/>
	);
}

export { Textarea };
