const ESCAPES: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
};

/** Markup that is already safe to insert. Only `html` and `raw` create it. */
export class SafeHtml {
	constructor(readonly value: string) {}

	toString() {
		return this.value;
	}
}

type Value = string | number | SafeHtml | readonly Value[] | null | undefined;

export function escapeHtml(value: string) {
	return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

function render(value: Value): string {
	if (value === null || value === undefined) return "";
	if (value instanceof SafeHtml) return value.value;
	if (Array.isArray(value)) return value.map(render).join("");
	return escapeHtml(String(value));
}

/**
 * Tagged template for email markup. Every interpolated string is escaped;
 * nested `html` results and arrays of them are inserted as they are.
 */
export function html(
	strings: TemplateStringsArray,
	...values: readonly Value[]
): SafeHtml {
	let out = strings[0] ?? "";
	values.forEach((value, index) => {
		out += render(value) + (strings[index + 1] ?? "");
	});
	return new SafeHtml(out);
}

/** Inserts markup without escaping. For fixed strings in this folder only. */
export function raw(markup: string) {
	return new SafeHtml(markup);
}

/**
 * Accepts only absolute http(s) links, so a value from the database cannot
 * become a `javascript:` or relative link in someone's inbox.
 */
export function assertEmailUrl(url: string) {
	const { protocol } = new URL(url);
	if (protocol !== "https:" && protocol !== "http:") {
		throw new Error(`Email links must use http or https, not ${protocol}`);
	}
	return url;
}
