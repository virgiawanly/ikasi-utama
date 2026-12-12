/**
 * A failed query carries its parameters, such as names and NIMs, and the API
 * logs every error. Keeps only the PostgreSQL error code.
 */
export function withoutRowData(task: string, error: unknown) {
	const cause = error instanceof Error ? (error.cause ?? error) : error;
	const code =
		cause && typeof cause === "object" && "code" in cause
			? String(cause.code)
			: "unknown";
	return new Error(`${task} failed (${code}).`);
}
