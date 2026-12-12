import {
	CaretDownIcon,
	UploadSimpleIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";

import {
	AdminBreadcrumbs,
	AdminPageHeader,
} from "@/components/layout/admin-page";
import { PageLinks } from "@/components/list/page-links";
import { buttonVariants } from "@/components/ui/button";
import { Panel, PanelContent } from "@/components/ui/panel";
import { ImportStatusTag } from "@/features/references/components/reference-status";
import { importLabel } from "@/features/references/import-rules";
import { formatCount } from "@/lib/format-count";
import { formatDateTime } from "@/lib/format-date";
import { pageParam } from "@/lib/list-params";
import { rolesWith } from "@/server/auth/access";
import { requireAdminPermission } from "@/server/auth/session";
import { resolveReach } from "@/server/organization/scope";
import { listImports } from "@/server/references/queries";

export const metadata: Metadata = { title: "Riwayat impor" };

export default async function ReferenceImportsPage({
	searchParams,
}: PageProps<"/admin/references/imports">) {
	const { session, access, roles } = await requireAdminPermission(
		"/admin/references/imports",
		"verify",
	);
	const canImport = rolesWith(access, "program_admin").length > 0;
	const { impor, halaman } = await searchParams;
	// `?impor=3` shows a single import, as linked from a record.
	const number = impor ? pageParam(impor) : undefined;
	const { rows, page, pageCount } = await listImports(
		await resolveReach(roles),
		session.user.id,
		{ number, page: pageParam(halaman) },
	);

	return (
		<>
			<AdminBreadcrumbs
				parents={[{ label: "Data referensi", href: "/admin/references" }]}
				current="Riwayat impor"
			/>
			<AdminPageHeader
				title="Riwayat impor"
				description="Hasil setiap impor yang dijalankan. Berkas yang hanya diperiksa tidak dicatat."
			>
				{canImport ? (
					<Link href="/admin/references/import" className={buttonVariants()}>
						<UploadSimpleIcon aria-hidden="true" /> Impor CSV
					</Link>
				) : null}
			</AdminPageHeader>

			{number ? (
				<Link
					href="/admin/references/imports"
					className="text-brand-text hover:text-brand-text-hover mt-3 inline-flex min-h-11 items-center text-sm font-semibold"
				>
					Lihat semua impor
				</Link>
			) : null}

			<div className="mt-5 space-y-4">
				{rows.length === 0 ? (
					<Panel>
						<PanelContent className="py-10 text-center">
							<p className="text-foreground text-base leading-6 font-semibold">
								{number ? "Impor tidak ditemukan" : "Belum ada impor"}
							</p>
							<p className="text-muted-foreground mt-1">
								{number
									? "Impor ini tidak ada atau berada di luar cakupan Anda."
									: "Impor yang dijalankan akan tercatat di sini."}
							</p>
						</PanelContent>
					</Panel>
				) : (
					rows.map((row) => (
						<ImportEntry key={row.id} row={row} open={number !== undefined} />
					))
				)}
				<PageLinks
					page={page}
					pageCount={pageCount}
					hrefFor={(target) => `/admin/references/imports?halaman=${target}`}
				/>
			</div>
		</>
	);
}

type ImportRow = Awaited<ReturnType<typeof listImports>>["rows"][number];

function ImportEntry({ row, open }: { row: ImportRow; open: boolean }) {
	const label = importLabel(row.number);
	const counts = [
		["Baris", row.rowCount],
		["Baru", row.createdCount],
		["Diperbarui", row.updatedCount],
		["Dilewati", row.skippedCount],
		["Galat", row.errorCount],
	] as const;

	return (
		<Panel aria-labelledby={`${label}-title`} className="overflow-hidden">
			<PanelContent className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0">
					<h2
						id={`${label}-title`}
						className="text-base leading-6 font-semibold wrap-anywhere"
					>
						{label} <span aria-hidden="true">·</span> {row.fileName}
					</h2>
					<p className="text-muted-foreground text-[13px] leading-5">
						<time dateTime={row.createdAt.toISOString()}>
							{formatDateTime(row.createdAt)}
						</time>{" "}
						<span aria-hidden="true">·</span>{" "}
						{row.importedByName ?? "Akun yang sudah dihapus"}
					</p>
				</div>
				<ImportStatusTag status={row.status} errorCount={row.errorCount} />
			</PanelContent>
			{row.rejection ? (
				<p className="border-border border-t px-4 py-4 text-sm md:px-5">
					{row.rejection} Tidak ada data yang diubah.
				</p>
			) : null}
			{row.rowCount > 0 ? (
				<dl className="border-border grid grid-cols-3 border-t text-center sm:grid-cols-5">
					{counts.map(([term, count]) => (
						<div key={term} className="px-2 py-3">
							<dt className="text-muted-foreground text-[13px] leading-5">
								{term}
							</dt>
							<dd className="text-foreground text-lg font-semibold tabular-nums">
								{formatCount(count)}
							</dd>
						</div>
					))}
				</dl>
			) : null}
			{row.rowErrors.length > 0 ? (
				<details className="group border-border border-t" open={open}>
					<summary className="text-foreground flex min-h-11 items-center justify-between gap-3 px-4 py-4 text-sm font-semibold md:px-5">
						Lihat {formatCount(row.rowErrors.length)} baris bergalat
						<CaretDownIcon
							aria-hidden="true"
							className="size-4 group-open:rotate-180"
						/>
					</summary>
					<ul className="divide-border border-border max-h-105 divide-y overflow-auto border-t text-sm">
						{row.rowErrors.map(({ line, reasons }) => (
							<li key={line} className="flex gap-3 px-4 py-2 md:px-5">
								<span className="text-muted-foreground w-20 shrink-0 tabular-nums">
									Baris {line}
								</span>
								<span>{reasons.join(". ")}</span>
							</li>
						))}
					</ul>
				</details>
			) : null}
		</Panel>
	);
}
