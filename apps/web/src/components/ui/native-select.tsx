import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr";
import type * as React from "react";

import { fieldBoxClass, fieldFocusClass } from "@/components/ui/field-styles";
import { cn } from "@/lib/utils";

/**
 * A boxed native `<select>` with a caret (section 5). Native, so phones show
 * their own picker and keyboard selection works without extra code.
 */
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
	return (
		<div className="relative">
			<select
				data-slot="native-select"
				className={cn(
					fieldBoxClass,
					fieldFocusClass,
					"enabled:hover:border-muted-foreground disabled:text-muted-foreground min-h-11 w-full min-w-0 appearance-none py-2 pr-9 pl-3 disabled:cursor-not-allowed",
					className,
				)}
				{...props}
			/>
			<CaretDownIcon
				aria-hidden="true"
				className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
			/>
		</div>
	);
}

export { NativeSelect };
