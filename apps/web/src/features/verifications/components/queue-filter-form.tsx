"use client";

import { useId, useRef } from "react";

import {
	FilterSearch,
	FilterSelect,
	FilterSummary,
} from "@/components/list/filter-fields";
import { useListFilters } from "@/components/list/use-list-filters";
import { cn } from "@/lib/utils";

import {
	type QueueFilters,
	queueHref,
	type ReviewStatus,
	reviewStatuses,
	STATUS_LABELS,
} from "../queue-filters";

type Values = { query: string; status: string; studyProgramId: string };

const toValues = (filters: QueueFilters): Values => ({
	query: filters.query ?? "",
	status: filters.status ?? "",
	studyProgramId: filters.studyProgramId ?? "",
});

const toHref = (values: Values) =>
	queueHref({
		query: values.query.trim(),
		status: (values.status || undefined) as ReviewStatus | undefined,
		studyProgramId: values.studyProgramId,
	});

const EMPTY = toValues({ page: 1 });

/** Search and filters of the verification queue. */
export function QueueFilterForm({
	filters,
	programs,
	summary,
}: {
	filters: QueueFilters;
	programs: { id: string; name: string }[];
	/** How many applications the queue shows, announced when it changes. */
	summary: string;
}) {
	const id = useId();
	const queryRef = useRef<HTMLInputElement>(null);
	const { values, apply, pending } = useListFilters(toValues(filters), toHref);
	const filtered = toHref(values) !== toHref(EMPTY);

	return (
		<search aria-label="Saring pengajuan verifikasi">
			<form
				action="/admin/verifications"
				className="border-border border-b p-4 md:px-5"
				onSubmit={(event) => {
					event.preventDefault();
					apply(values);
				}}
			>
				<div
					className={cn(
						"grid gap-3 sm:grid-cols-2",
						programs.length > 1
							? "lg:grid-cols-[minmax(0,1fr)_200px_220px]"
							: "lg:grid-cols-[minmax(0,1fr)_220px]",
					)}
				>
					<FilterSearch
						ref={queryRef}
						id={`${id}-query`}
						label="Cari nama atau nomor pengajuan"
						value={values.query}
						onChange={(query) => apply({ ...values, query }, { typing: true })}
					/>
					{programs.length > 1 ? (
						<FilterSelect
							id={`${id}-program`}
							name="program"
							label="Program studi"
							all="Semua program studi"
							value={values.studyProgramId}
							onChange={(studyProgramId) =>
								apply({ ...values, studyProgramId })
							}
							options={programs.map((program) => [program.id, program.name])}
						/>
					) : null}
					<FilterSelect
						id={`${id}-status`}
						label="Status"
						all="Semua status"
						value={values.status}
						onChange={(status) => apply({ ...values, status })}
						options={reviewStatuses.map((status) => [
							status,
							STATUS_LABELS[status],
						])}
					/>
				</div>
				<FilterSummary
					summary={summary}
					pending={pending}
					onReset={
						filtered
							? () => {
									apply(EMPTY);
									queryRef.current?.focus();
								}
							: undefined
					}
				/>
			</form>
		</search>
	);
}
