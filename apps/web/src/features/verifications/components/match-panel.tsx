import type { Route } from "next";
import Link from "next/link";

import { Panel, PanelHeader, PanelTitle } from "@/components/ui/panel";
import { cn } from "@/lib/utils";
import type { Candidate } from "@/server/verifications/matching";
import type { ApplicationForReview } from "@/server/verifications/queries";

import type { MatchResult } from "../review-rules";
import { MatchTag } from "./review-status";

const EXPLANATIONS: Record<MatchResult, string> = {
	exact: "Satu data referensi sama dengan data yang diajukan.",
	partial: "Ada data referensi dengan NIM atau nama yang sama.",
	none: "Tidak ada data referensi dengan NIM atau nama yang sama di program studi ini.",
};

/** The submitted data beside what the institution lists (PRD 4.2 step 3). */
export function MatchPanel({
	application,
}: {
	application: ApplicationForReview;
}) {
	const { result, candidates } = application.match;

	return (
		<Panel aria-labelledby="match-title" className="overflow-hidden">
			<PanelHeader>
				<PanelTitle id="match-title">Pencocokan referensi</PanelTitle>
				<MatchTag result={result} />
			</PanelHeader>
			{candidates.length === 0 ? (
				<MatchTable application={application} />
			) : (
				candidates.map((candidate, index) => (
					<div
						key={candidate.id}
						className={cn(index > 0 && "border-border border-t")}
					>
						<MatchTable
							application={application}
							candidate={candidate}
							label={
								candidates.length > 1 ? `Kandidat ${index + 1}` : undefined
							}
						/>
						<p className="border-border border-t px-4 md:px-5">
							<Link
								href={`/admin/references/${candidate.id}` as Route}
								prefetch={false}
								className="text-brand-text hover:text-brand-text-hover inline-flex min-h-11 items-center text-sm font-semibold"
							>
								Buka data referensi
								{candidates.length > 1 ? (
									<span className="sr-only"> kandidat {index + 1}</span>
								) : null}
							</Link>
						</p>
					</div>
				))
			)}
			<p className="border-border text-muted-foreground border-t px-4 py-4 text-[13px] leading-5 md:px-5">
				{EXPLANATIONS[result]} Kecocokan tidak membuktikan identitas, sehingga
				keputusan tetap manual.
			</p>
		</Panel>
	);
}

function MatchTable({
	application,
	candidate,
	label,
}: {
	application: ApplicationForReview;
	candidate?: Candidate;
	label?: string;
}) {
	const rows = [
		{ term: "Nama", field: "fullName" },
		{ term: "NIM", field: "nim" },
		{ term: "Program studi", field: "programName" },
		{ term: "Angkatan", field: "entryYear" },
		{ term: "Tahun lulus", field: "graduationYear" },
	] as const;
	const head = "px-3 py-2 font-semibold";

	return (
		<table className="w-full table-fixed text-left text-sm leading-5">
			<caption
				className={cn(
					label
						? "text-foreground px-4 pt-3 pb-2 text-left font-semibold md:px-5"
						: "sr-only",
				)}
			>
				{label ??
					(candidate
						? "Data yang diajukan dibandingkan dengan data referensi"
						: "Data yang diajukan")}
			</caption>
			<thead className="border-border bg-muted text-muted-foreground border-b text-xs">
				<tr>
					<th scope="col" className={cn(head, "px-4 md:px-5")}>
						Data
					</th>
					<th scope="col" className={head}>
						Diajukan
					</th>
					{candidate ? (
						<>
							<th scope="col" className={head}>
								Referensi
							</th>
							<th scope="col" className={cn(head, "hidden w-28 sm:table-cell")}>
								Hasil
							</th>
						</>
					) : null}
				</tr>
			</thead>
			<tbody className="divide-border text-foreground divide-y align-top wrap-anywhere tabular-nums">
				{rows.map(({ term, field }) => {
					// Candidates are only looked up in the program applied for.
					const same =
						!candidate || field === "programName" || candidate.same[field];
					const verdict = same ? "Sesuai" : "Berbeda";
					const verdictClass = same ? "text-success" : "text-warning";
					return (
						<tr
							key={field}
							className={cn(!same && "bg-warning-surface font-semibold")}
						>
							<th
								scope="row"
								className={cn(
									"px-4 py-3 md:px-5",
									same ? "text-muted-foreground font-normal" : "font-semibold",
								)}
							>
								{term}
								{candidate ? (
									<span
										className={cn(
											"block font-semibold sm:hidden",
											verdictClass,
										)}
									>
										{verdict}
									</span>
								) : null}
							</th>
							<td className="px-3 py-3">{application[field]}</td>
							{candidate ? (
								<>
									<td className="px-3 py-3">
										{field === "programName"
											? application.programName
											: candidate[field]}
									</td>
									<td
										className={cn(
											"hidden px-3 py-3 sm:table-cell",
											verdictClass,
										)}
									>
										{verdict}
									</td>
								</>
							) : null}
						</tr>
					);
				})}
			</tbody>
		</table>
	);
}
