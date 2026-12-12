import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { QUERY_MAX_LENGTH } from "@/lib/list-params";

// Fields of the toolbar above an admin list (DESIGN_SYSTEM.md section 5).

export function FilterSearch({
	id,
	label,
	value,
	onChange,
	ref,
}: {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	ref: React.Ref<HTMLInputElement>;
}) {
	return (
		<div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
			<Label htmlFor={id}>{label}</Label>
			<InputGroup>
				<MagnifyingGlassIcon
					aria-hidden="true"
					className="text-muted-foreground ml-3 size-4 shrink-0 self-center"
				/>
				<InputGroupInput
					ref={ref}
					id={id}
					name="q"
					type="search"
					autoComplete="off"
					maxLength={QUERY_MAX_LENGTH}
					value={value}
					onChange={(event) => onChange(event.target.value)}
				/>
			</InputGroup>
		</div>
	);
}

export function FilterSelect({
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

/** The result count, announced when it changes, and the way to reset. */
export function FilterSummary({
	summary,
	pending,
	onReset,
}: {
	summary: string;
	pending: boolean;
	/** Left out while no filter is set. */
	onReset?: () => void;
}) {
	return (
		<div className="mt-2 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
			<p role="status" className="text-muted-foreground text-[13px] leading-5">
				{pending ? "Memuat…" : summary}
			</p>
			{onReset ? (
				<Button variant="link" onClick={onReset}>
					Atur ulang filter
				</Button>
			) : null}
		</div>
	);
}
