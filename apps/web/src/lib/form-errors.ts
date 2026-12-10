/** The first TanStack Form error of a field, as text. */
export function errorText(errors: unknown[]) {
	const first = errors[0];
	if (typeof first === "string") return first;
	if (first && typeof first === "object" && "message" in first) {
		return String(first.message);
	}
	return undefined;
}
