import z from "zod";

/** Whether an account or an open application claims a record's NIM. */
export const linkStates = ["linked", "pending", "unlinked"] as const;
export type LinkState = (typeof linkStates)[number];

export const LINK_LABELS: Record<LinkState, string> = {
	linked: "Terhubung ke akun",
	pending: "Ada pengajuan",
	unlinked: "Belum terhubung",
};

/** Link states as the address bar shows them. */
const LINK_PARAMS: Record<LinkState, string> = {
	linked: "terhubung",
	pending: "pengajuan",
	unlinked: "belum",
};

export type ReferenceFilters = {
	query?: string;
	entryYear?: number;
	studyProgramId?: string;
	link?: LinkState;
	page: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

const QUERY_MAX_LENGTH = 100;

const first = (value: string | string[] | undefined) =>
	Array.isArray(value) ? value[0] : value;

/** A page number from the address, 1 when it is missing or nonsense. */
export function pageParam(value: string | string[] | undefined) {
	const page = first(value);
	return page && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1;
}

/** Reads the filters from the address. Anything invalid counts as not set. */
export function parseFilters(params: SearchParams): ReferenceFilters {
	const entryYear = first(params.angkatan);
	const program = z.uuid().safeParse(first(params.program));
	return {
		// NUL is the one character PostgreSQL refuses in a parameter.
		query:
			first(params.q)?.replaceAll("\0", "").trim().slice(0, QUERY_MAX_LENGTH) ||
			undefined,
		entryYear:
			entryYear && /^\d{4}$/.test(entryYear) ? Number(entryYear) : undefined,
		studyProgramId: program.success ? program.data : undefined,
		link: linkStates.find(
			(state) => LINK_PARAMS[state] === first(params.keterkaitan),
		),
		page: pageParam(params.halaman),
	};
}

/** The list's address with these filters, leaving out those not set. */
export function referencesHref(filters: Partial<ReferenceFilters>) {
	const params = new URLSearchParams();
	if (filters.query) params.set("q", filters.query);
	if (filters.entryYear) params.set("angkatan", String(filters.entryYear));
	if (filters.studyProgramId) params.set("program", filters.studyProgramId);
	if (filters.link) params.set("keterkaitan", LINK_PARAMS[filters.link]);
	if (filters.page && filters.page > 1) {
		params.set("halaman", String(filters.page));
	}
	const search = params.toString();
	return `/admin/references${search ? `?${search}` : ""}`;
}

export function activeFilterCount(filters: ReferenceFilters) {
	return [
		filters.query,
		filters.entryYear,
		filters.studyProgramId,
		filters.link,
	].filter(Boolean).length;
}
