import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// DESIGN_SYSTEM.md section 5: violet fill for the primary action, bordered
// outline for secondary, quiet for low emphasis. 6px radius, 44px minimum
// height, never a pill.
const baseButtonVariants = cva(
	"focus-visible:outline-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent text-center text-sm leading-5 font-semibold whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none aria-disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				default:
					"bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80 disabled:bg-muted disabled:text-muted-foreground",
				outline:
					"border-input bg-card text-foreground hover:bg-muted active:bg-border aria-expanded:bg-muted disabled:text-muted-foreground",
				secondary:
					"bg-secondary text-secondary-foreground disabled:text-muted-foreground hover:bg-[color-mix(in_srgb,var(--secondary),var(--foreground)_6%)]",
				ghost:
					"text-foreground hover:bg-muted active:bg-border aria-expanded:bg-muted disabled:text-muted-foreground",
				destructive:
					"bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80 disabled:bg-muted disabled:text-muted-foreground",
				link: "text-brand-text hover:text-brand-text-hover h-auto min-h-11 px-0",
				/** Outline for the brand surface (header buttons). */
				"on-brand":
					"border-white/35 text-white hover:border-white/60 hover:bg-white/10 focus-visible:outline-white active:bg-white/20",
			},
			size: {
				default: "min-h-11 px-4 py-2",
				sm: "min-h-9 px-3 py-1.5",
				icon: "size-11",
				"icon-sm": "size-9",
			},
		},
		compoundVariants: [{ variant: "link", class: "px-0 py-0" }],
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

/**
 * Button classes for elements that are not a <Button>, such as links. The
 * result goes through `cn`, so a `className` here overrides conflicting
 * defaults (`hidden` over `inline-flex`).
 */
function buttonVariants(props?: Parameters<typeof baseButtonVariants>[0]) {
	return cn(baseButtonVariants(props));
}

function Button({
	className,
	variant = "default",
	size = "default",
	...props
}: ButtonPrimitive.Props & VariantProps<typeof baseButtonVariants>) {
	return (
		<ButtonPrimitive
			data-slot="button"
			className={cn(baseButtonVariants({ variant, size, className }))}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
