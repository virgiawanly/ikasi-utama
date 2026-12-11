import type { Application } from "@/server/onboarding/application";

/** The identity data as submitted, for the review and status pages. */
export function ApplicationSummary({
	application,
	showEvidence = false,
}: {
	application: Application;
	showEvidence?: boolean;
}) {
	const rows: [string, string][] = [
		["Nama lengkap", application.fullName ?? "–"],
		["NIM", application.nim ?? "–"],
		["Program studi", application.studyProgram?.name ?? "–"],
		["Angkatan", application.entryYear?.toString() ?? "–"],
		["Tahun lulus", application.graduationYear?.toString() ?? "–"],
	];
	if (showEvidence) {
		rows.push([
			"Bukti identitas",
			"Tidak dilampirkan (kebijakan belum ditetapkan)",
		]);
	}

	return (
		<dl className="divide-border border-border mt-5 divide-y border-y">
			{rows.map(([term, value]) => (
				<div key={term} className="grid gap-x-4 py-3 sm:grid-cols-[160px_1fr]">
					<dt className="text-muted-foreground text-[13px] leading-5">
						{term}
					</dt>
					<dd className="text-foreground break-words">{value}</dd>
				</div>
			))}
		</dl>
	);
}
