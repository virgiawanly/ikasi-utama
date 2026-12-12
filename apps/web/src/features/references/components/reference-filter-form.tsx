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
	LINK_LABELS,
	type LinkState,
	linkStates,
	type ReferenceFilters,
	referencesHref,
} from "../reference-filters";

type Values = {
	query: string;
	entryYear: string;
	studyProgramId: string;
	link: string;
};

const toValues = (filters: ReferenceFilters): Values => ({
	query: filters.query ?? "",
	entryYear: filters.entryYear?.toString() ?? "",
	studyProgramId: filters.studyProgramId ?? "",
	link: filters.link ?? "",
});

const toHref = (values: Values) =>
	referencesHref({
		query: values.query.trim(),
		entryYear: Number(values.entryYear) || undefined,
		studyProgramId: values.studyProgramId,
		link: (values.link || undefined) as LinkState | undefined,
	});

const EMPTY = toValues({ page: 1 });

/** Search and filters of the reference list. */
export function ReferenceFilterForm({
	filters,
	cohorts,
	programs,
	summary,
}: {
	filters: ReferenceFilters;
	cohorts: number[];
	programs: { id: string; name: string }[];
	/** How many records the list shows, announced when it changes. */
	summary: string;
}) {
	const id = useId();
	const queryRef = useRef<HTMLInputElement>(null);
	const { values, apply, pending } = useListFilters(toValues(filters), toHref);
	const filtered = toHref(values) !== toHref(EMPTY);

	return (
		<search aria-label="Saring data referensi">
			<form
				action="/admin/references"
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
							? "lg:grid-cols-[minmax(0,1fr)_160px_200px_200px]"
							: "lg:grid-cols-[minmax(0,1fr)_180px_220px]",
					)}
				>
					<FilterSearch
						ref={queryRef}
						id={`${id}-query`}
						label="Cari nama atau NIM"
						value={values.query}
						onChange={(query) => apply({ ...values, query }, { typing: true })}
					/>
					<FilterSelect
						id={`${id}-cohort`}
						name="angkatan"
						label="Angkatan"
						all="Semua angkatan"
						value={values.entryYear}
						onChange={(entryYear) => apply({ ...values, entryYear })}
						options={cohorts.map((year) => [String(year), String(year)])}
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
						id={`${id}-link`}
						label="Keterkaitan"
						all="Semua"
						value={values.link}
						onChange={(link) => apply({ ...values, link })}
						options={linkStates.map((state) => [state, LINK_LABELS[state]])}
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
