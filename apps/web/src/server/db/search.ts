/** An `ilike` pattern for text anywhere, with its wildcards taken literally. */
export const contains = (text: string) =>
	`%${text.replace(/[\\%_]/g, "\\$&")}%`;
