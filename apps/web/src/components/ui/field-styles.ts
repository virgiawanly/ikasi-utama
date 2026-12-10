// Shared look of a boxed field (DESIGN_SYSTEM.md section 5): 1px `input`
// border, 6px radius, 44px tall, a ring on focus and a red border when
// invalid. Used by Input, Textarea and InputGroup.
export const fieldBoxClass =
	"rounded-md border border-input bg-card text-sm leading-5 text-foreground";

export const fieldFocusClass =
	"focus-visible:border-brand-text focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring aria-invalid:border-destructive";
