import z from "zod";

import {
	firstParam,
	pageParam,
	queryParam,
	type SearchParams,
} from "@/lib/list-params";
import type { VerificationStatus } from "@/server/db/schema";

/** Statuses a reviewer sees. Drafts belong to the applicant alone. */
export type ReviewStatus = Exclude<VerificationStatus, "draft">;

export const reviewStatuses = [
	"submitted",
	"under_review",
	"needs_correction",
	"approved",
	"rejected",
] as const satisfies ReviewStatus[];

export const STATUS_LABELS: Record<ReviewStatus, string> = {
	submitted: "Menunggu peninjauan",
	under_review: "Sedang ditinjau",
	needs_correction: "Perbaikan diperlukan",
	approved: "Disetujui",
	rejected: "Ditolak",
};

/** Statuses as the address bar shows them. */
const STATUS_PARAMS: Record<ReviewStatus, string> = {
	submitted: "menunggu",
	under_review: "ditinjau",
	needs_correction: "perbaikan",
	approved: "disetujui",
	rejected: "ditolak",
};

export type QueueFilters = {
	query?: string;
	status?: ReviewStatus;
	studyProgramId?: string;
	page: number;
};

/** Reads the filters from the address. Anything invalid counts as not set. */
export function parseQueueFilters(params: SearchParams): QueueFilters {
	const program = z.uuid().safeParse(firstParam(params.program));
	return {
		query: queryParam(params.q),
		status: reviewStatuses.find(
			(status) => STATUS_PARAMS[status] === firstParam(params.status),
		),
		studyProgramId: program.success ? program.data : undefined,
		page: pageParam(params.halaman),
	};
}

/** The queue's address with these filters, leaving out those not set. */
export function queueHref(filters: Partial<QueueFilters>) {
	const params = new URLSearchParams();
	if (filters.query) params.set("q", filters.query);
	if (filters.status) params.set("status", STATUS_PARAMS[filters.status]);
	if (filters.studyProgramId) params.set("program", filters.studyProgramId);
	if (filters.page && filters.page > 1) {
		params.set("halaman", String(filters.page));
	}
	const search = params.toString();
	return `/admin/verifications${search ? `?${search}` : ""}`;
}

export function activeQueueFilterCount(filters: QueueFilters) {
	return [filters.query, filters.status, filters.studyProgramId].filter(Boolean)
		.length;
}
