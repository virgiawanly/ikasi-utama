"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";

import {
	LINK_LABELS,
	type LinkState,
	linkStates,
	type ReferenceFilters,
	referencesHref,
} from "../reference-filters";

const SEARCH_DELAY = 350;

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

/**
 * Search and filters of the reference list. They live in the address, so a
 * filtered list can be reloaded, shared and reached with the back button.
 */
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
	const router = useRouter();
	const queryRef = useRef<HTMLInputElement>(null);
	const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
	const [pending, startTransition] = useTransition();

	const applied = toValues(filters);
	const appliedHref = toHref(applied);
	const [values, setValues] = useState(applied);
	const [requestedHref, setRequestedHref] = useState(appliedHref);
	const [seenHref, setSeenHref] = useState(appliedHref);
	// The address changed without this form, as with the back button.
	if (seenHref !== appliedHref) {
		setSeenHref(appliedHref);
		if (requestedHref !== appliedHref) {
			setRequestedHref(appliedHref);
			setValues(applied);
		}
	}

	useEffect(() => () => clearTimeout(timerRef.current), []);

	const apply = (next: Values, delay = 0) => {
		setValues(next);
		clearTimeout(timerRef.current);
		const go = () => {
			const href = toHref(next);
			setRequestedHref(href);
			startTransition(() => router.replace(href as Route, { scroll: false }));
		};
		if (delay) timerRef.current = setTimeout(go, delay);
		else go();
	};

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
					<div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
						<Label htmlFor={`${id}-query`}>Cari nama atau NIM</Label>
						<InputGroup>
							<MagnifyingGlassIcon
								aria-hidden="true"
								className="text-muted-foreground ml-3 size-4 shrink-0 self-center"
							/>
							<InputGroupInput
								ref={queryRef}
								id={`${id}-query`}
								name="q"
								type="search"
								autoComplete="off"
								maxLength={100}
								value={values.query}
								onChange={(event) =>
									apply({ ...values, query: event.target.value }, SEARCH_DELAY)
								}
							/>
						</InputGroup>
					</div>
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
				<div className="mt-2 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
					<p
						role="status"
						className="text-muted-foreground text-[13px] leading-5"
					>
						{pending ? "Memuat…" : summary}
					</p>
					{filtered ? (
						<Button
							variant="link"
							onClick={() => {
								apply(EMPTY);
								queryRef.current?.focus();
							}}
						>
							Atur ulang filter
						</Button>
					) : null}
				</div>
			</form>
		</search>
	);
}

function FilterSelect({
	id,
	name,
	label,
	all,
	value,
	onChange,
	options,
}: {
	id: string;
	name?: string;
	label: string;
	all: string;
	value: string;
	onChange: (value: string) => void;
	options: [value: string, label: string][];
}) {
	return (
		<div className="space-y-1.5">
			<Label htmlFor={id}>{label}</Label>
			<NativeSelect
				id={id}
				name={name}
				value={value}
				onChange={(event) => onChange(event.target.value)}
			>
				<option value="">{all}</option>
				{options.map(([optionValue, optionLabel]) => (
					<option key={optionValue} value={optionValue}>
						{optionLabel}
					</option>
				))}
			</NativeSelect>
		</div>
	);
}
