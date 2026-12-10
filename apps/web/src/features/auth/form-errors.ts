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
