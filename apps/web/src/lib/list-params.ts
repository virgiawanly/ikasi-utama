// Reads list filters from the address bar. Anything invalid counts as not set.

export type SearchParams = Record<string, string | string[] | undefined>;

export const QUERY_MAX_LENGTH = 100;

export const firstParam = (value: string | string[] | undefined) =>
	Array.isArray(value) ? value[0] : value;

/** A page number, 1 when it is missing or nonsense. */
export function pageParam(value: string | string[] | undefined) {
	const page = firstParam(value);
	return page && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1;
}

/** Text to search for. */
export function queryParam(value: string | string[] | undefined) {
	// NUL is the one character PostgreSQL refuses in a parameter.
	return (
		firstParam(value)?.replaceAll("\0", "").trim().slice(0, QUERY_MAX_LENGTH) ||
		undefined
	);
}
