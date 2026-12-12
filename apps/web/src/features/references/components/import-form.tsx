"use client";

import {
	DownloadSimpleIcon,
	UploadSimpleIcon,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Panel,
	PanelContent,
	PanelHeader,
	PanelTitle,
} from "@/components/ui/panel";
import { formatCount } from "@/lib/format-count";
import { client } from "@/lib/orpc";
import { cn } from "@/lib/utils";

import { importErrorText } from "../import-errors";
import {
	countsText,
	type ExistingMode,
	fileProblem,
	IMPORT_COLUMNS,
	type ImportCounts,
	type ImportOutcome,
	importLabel,
	type PreviewRow,
	TEMPLATE_FILE_NAME,
	templateCsv,
} from "../import-rules";

type Review = { file: File; rows: PreviewRow[] };
type Result = { number: number; counts: ImportCounts };

const OUTCOME_TONES: Record<ImportOutcome, string> = {
	new: "text-success",
	existing: "text-warning",
	error: "text-destructive",
};

const countOf = (rows: PreviewRow[], outcome: ImportOutcome) =>
	rows.filter((row) => row.outcome === outcome).length;

/**
 * Upload, check, review, confirm (ADMIN-09). The server checks the file and
 * checks it again on confirmation; nothing is stored before that.
 */
export function ImportForm({ programNames }: { programNames: string[] }) {
	const id = useId();
	const inputRef = useRef<HTMLInputElement>(null);
	const pickRef = useRef<HTMLButtonElement>(null);
	const reviewTitleRef = useRef<HTMLHeadingElement>(null);
	const doneTitleRef = useRef<HTMLHeadingElement>(null);
	const [busy, setBusy] = useState<"check" | "run" | null>(null);
	const [fileError, setFileError] = useState<string | null>(null);
	const [runError, setRunError] = useState<string | null>(null);
	const [review, setReview] = useState<Review | null>(null);
	const [onExisting, setOnExisting] = useState<ExistingMode>("skip");
	const [confirming, setConfirming] = useState(false);
	const [result, setResult] = useState<Result | null>(null);

	useEffect(() => {
		if (review) reviewTitleRef.current?.focus();
	}, [review]);
	useEffect(() => {
		if (result) doneTitleRef.current?.focus();
	}, [result]);

	const rejectFile = (message: string) => {
		setFileError(message);
		setBusy(null);
		requestAnimationFrame(() => pickRef.current?.focus());
	};

	const check = async (picked: File) => {
		setFileError(null);
		setRunError(null);
		setReview(null);
		setResult(null);
		setOnExisting("skip");

		const problem = fileProblem(picked);
		if (problem) return rejectFile(problem);

		setBusy("check");
		try {
			// A copy in memory, so editing the file on disk after the review cannot
			// change what is imported.
			const file = new File([await picked.arrayBuffer()], picked.name, {
				type: "text/csv",
			});
			const { rows } = await client.references.previewImport({ file });
			setReview({ file, rows });
			setBusy(null);
		} catch (error) {
			rejectFile(importErrorText(error, "check"));
		}
	};

	const run = async () => {
		if (!review) return;
		setConfirming(false);
		setRunError(null);
		setBusy("run");
		try {
			const done = await client.references.runImport({
				file: review.file,
				onExisting,
			});
			setReview(null);
			setResult(done);
		} catch (error) {
			setRunError(importErrorText(error, "run"));
		} finally {
			setBusy(null);
		}
	};

	const rows = review?.rows ?? [];
	const created = countOf(rows, "new");
	const existing = countOf(rows, "existing");
	const updated = onExisting === "update" ? existing : 0;
	const total = created + updated;
	const expected = countsText({
		createdCount: created,
		updatedCount: updated,
		skippedCount: existing - updated,
		errorCount: countOf(rows, "error"),
	});

	return (
		<div className="mt-5 space-y-4">
			<Panel aria-labelledby={`${id}-file`}>
				<PanelHeader>
					<PanelTitle id={`${id}-file`}>1. Pilih berkas</PanelTitle>
				</PanelHeader>
				<PanelContent>
					<p className="text-sm">
						Kolom wajib:{" "}
						{IMPORT_COLUMNS.map((column, index) => (
							<span key={column}>
								{index > 0 ? ", " : null}
								<code className="text-foreground">{column}</code>
							</span>
						))}
						. Pemisah koma atau titik koma.
					</p>
					<input
						ref={inputRef}
						type="file"
						accept=".csv,text/csv"
						className="hidden"
						aria-label="Berkas CSV"
						onChange={(event) => {
							const [file] = event.target.files ?? [];
							if (file) check(file);
							// Lets the same file be picked again after it was corrected.
							event.target.value = "";
						}}
					/>
					<div className="mt-3 flex flex-wrap gap-2">
						<Button
							ref={pickRef}
							variant={review ? "outline" : "default"}
							disabled={busy !== null}
							aria-describedby={`${id}-hint ${id}-file-error`}
							onClick={() => inputRef.current?.click()}
						>
							<UploadSimpleIcon aria-hidden="true" />
							{busy === "check"
								? "Memeriksa…"
								: review
									? "Ganti berkas"
									: "Pilih berkas CSV"}
						</Button>
						<a
							href={`data:text/csv;charset=utf-8,${encodeURIComponent(templateCsv(programNames))}`}
							download={TEMPLATE_FILE_NAME}
							className={buttonVariants({ variant: "ghost" })}
						>
							<DownloadSimpleIcon aria-hidden="true" /> Unduh template CSV
						</a>
					</div>
					<p
						id={`${id}-hint`}
						className="text-muted-foreground mt-2 text-[13px] leading-5"
					>
						CSV UTF-8, paling besar 1 MB dan 1.000 baris. Template berisi baris
						contoh; hapus sebelum mengimpor.
					</p>
					<p
						id={`${id}-file-error`}
						role="alert"
						className="text-destructive mt-1 text-sm empty:hidden"
					>
						{fileError}
					</p>
					<p role="status" className="sr-only">
						{busy === "check" ? "Memeriksa berkas" : null}
					</p>
				</PanelContent>
			</Panel>

			{review ? (
				<Panel aria-labelledby={`${id}-review`} className="overflow-hidden">
					<PanelHeader>
						<PanelTitle
							ref={reviewTitleRef}
							id={`${id}-review`}
							tabIndex={-1}
							className="outline-none"
						>
							2. Periksa hasil
						</PanelTitle>
						<span className="text-muted-foreground text-[13px] leading-5 wrap-anywhere">
							{review.file.name}
						</span>
					</PanelHeader>
					<dl className="divide-border border-border grid grid-cols-3 divide-x border-b text-center">
						{(
							[
								["Data baru", created],
								["NIM sudah ada", existing],
								["Galat", countOf(rows, "error")],
							] as const
						).map(([label, count]) => (
							<div key={label} className="px-2 py-3">
								<dt className="text-muted-foreground text-[13px] leading-5">
									{label}
								</dt>
								<dd className="text-foreground text-2xl font-semibold tabular-nums">
									{formatCount(count)}
								</dd>
							</div>
						))}
					</dl>
					<PreviewTable rows={rows} labelledBy={`${id}-review`} />
					{existing > 0 ? (
						<fieldset
							className="border-border border-t px-4 py-4 md:px-5"
							disabled={busy !== null}
						>
							<legend className="text-foreground float-left mb-1 w-full text-sm font-semibold">
								Jika NIM sudah ada
							</legend>
							{(
								[
									["skip", "Lewati, data lama dipertahankan"],
									["update", "Perbarui dengan isi berkas"],
								] as const
							).map(([mode, label]) => (
								<label
									key={mode}
									className="text-foreground clear-left flex min-h-11 cursor-pointer items-center gap-3 text-sm"
								>
									<input
										type="radio"
										name={`${id}-existing`}
										value={mode}
										checked={onExisting === mode}
										onChange={() => setOnExisting(mode)}
										className="accent-primary size-4"
									/>
									{label}
								</label>
							))}
						</fieldset>
					) : null}
					<div className="border-border flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4 md:px-5">
						<p className="text-muted-foreground text-[13px] leading-5">
							Baris bergalat tidak diimpor.
						</p>
						<Button
							disabled={total === 0 || busy !== null}
							onClick={() => setConfirming(true)}
						>
							{busy === "run"
								? "Mengimpor…"
								: total > 0
									? `Impor ${formatCount(total)} data`
									: "Tidak ada data untuk diimpor"}
						</Button>
						<p
							role="alert"
							className="bg-danger-surface text-destructive w-full rounded-md px-4 py-3 text-sm empty:hidden"
						>
							{runError}
						</p>
					</div>
				</Panel>
			) : null}

			{result ? (
				<Panel aria-labelledby={`${id}-done`}>
					<PanelContent>
						<PanelTitle
							ref={doneTitleRef}
							id={`${id}-done`}
							tabIndex={-1}
							className="outline-none"
						>
							Impor {importLabel(result.number)} selesai
						</PanelTitle>
						<p className="mt-1 text-sm">{countsText(result.counts)}</p>
						<div className="mt-3 flex flex-wrap gap-2">
							<Link
								href="/admin/references/imports"
								className={buttonVariants({ variant: "outline" })}
							>
								Lihat riwayat impor
							</Link>
							<Link
								href="/admin/references"
								className={buttonVariants({ variant: "ghost" })}
							>
								Kembali ke data referensi
							</Link>
						</div>
					</PanelContent>
				</Panel>
			) : null}

			<Dialog open={confirming} onOpenChange={setConfirming}>
				<DialogContent showCloseButton={false}>
					<DialogHeader className="pr-0">
						<DialogTitle>Jalankan impor?</DialogTitle>
						<DialogDescription>
							{expected} Tindakan ini dicatat di audit log.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<DialogClose render={<Button variant="outline" />}>
							Batal
						</DialogClose>
						<Button onClick={run}>Jalankan impor</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}

function PreviewTable({
	rows,
	labelledBy,
}: {
	rows: PreviewRow[];
	labelledBy: string;
}) {
	return (
		<section
			aria-labelledby={labelledBy}
			// biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users need focus here to scroll the rows
			tabIndex={0}
			className="max-h-105 overflow-auto focus-visible:-outline-offset-2"
		>
			<table className="w-full text-left text-sm leading-5 tabular-nums">
				<caption className="sr-only">Hasil pemeriksaan per baris</caption>
				<thead className="bg-muted text-muted-foreground sticky top-0 text-xs">
					<tr>
						<th scope="col" className="w-14 px-4 py-2 font-semibold md:px-5">
							Baris
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							Data
						</th>
						<th scope="col" className="px-3 py-2 font-semibold">
							Hasil
						</th>
					</tr>
				</thead>
				<tbody className="divide-border divide-y align-top">
					{rows.map((row) => (
						<tr
							key={row.line}
							className={row.outcome === "error" ? "bg-destructive/5" : ""}
						>
							<td className="px-4 py-2 md:px-5">{row.line}</td>
							<td className="px-3 py-2 wrap-anywhere">
								<span className="text-foreground block font-semibold">
									{row.fullName || "(tanpa nama)"}
								</span>
								<span className="text-muted-foreground block text-[13px] leading-5">
									{[row.nim || "(tanpa NIM)", row.entryYear, row.graduationYear]
										.filter(Boolean)
										.join(" · ")}
								</span>
							</td>
							<td className={cn("px-3 py-2", OUTCOME_TONES[row.outcome])}>
								{row.outcome === "error"
									? row.reasons.join(". ")
									: row.outcome === "existing"
										? "NIM sudah ada"
										: "Data baru"}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	);
}
