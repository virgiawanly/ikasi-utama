/** The first TanStack Form error of a field, as text. */
export function errorText(errors: unknown[]) {
	const first = errors[0];
	if (typeof first === "string") return first;
	if (first && typeof first === "object" && "message" in first) {
		return String(first.message);
	}
	return undefined;
}

/** Seconds from Better Auth's `X-Retry-After` header on a 429 response. */
export function retryAfterSeconds(response: Response) {
	const header = response.headers.get("X-Retry-After");
	const seconds = header ? Number.parseInt(header, 10) : Number.NaN;
	return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

/** "45 detik", or "beberapa saat" when the server did not say. */
export function waitText(retryAfter: number | null) {
	return retryAfter ? `${retryAfter} detik` : "beberapa saat";
}
