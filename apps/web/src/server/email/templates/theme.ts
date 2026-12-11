// Email values from docs/DESIGN_SYSTEM.md (light theme). Email clients do not
// read CSS variables, so templates take these as literal inline styles.
import { ENV } from "@/env";

export const COLOR = {
	brand: "#26166C",
	// White at 25% over brand, like the header divider in the app.
	brandDivider: "#5C5091",
	marker: "#DF731A",
	canvas: "#F4F4F7",
	card: "#FFFFFF",
	border: "#E9E8EE",
	foreground: "#1B1A22",
	body: "#4A4855",
	muted: "#696775",
	onBrand: "#FFFFFF",
} as const;

// No quotes, so the value can sit inside a double-quoted style attribute.
// Web fonts are not loaded: most clients ignore them. Inter is used where it
// is installed, then each platform's system font.
export const FONT =
	"Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif";

/** Content width. Wider layouts are cut off or scaled in many clients. */
export const MAX_WIDTH = 600;

/**
 * Images are linked, not attached, from `public/email/` on the app's own
 * origin. Clients fetch them from there, so in staging and production
 * BETTER_AUTH_URL must be a public HTTPS address.
 */
export const LOGO = {
	src: new URL(
		"/email/widyatama-logo-white.png",
		ENV.BETTER_AUTH_URL,
	).toString(),
	// The file is twice this size, for sharp rendering on high-density screens.
	width: 140,
	height: 43,
	alt: "IKASI Universitas Widyatama",
} as const;
