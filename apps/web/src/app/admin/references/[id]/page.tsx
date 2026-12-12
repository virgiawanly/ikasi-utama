import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type * as React from "react";

import {
	AdminBreadcrumbs,
	adminTitleClass,
} from "@/components/layout/admin-page";
import {
	Panel,
	PanelContent,
	PanelHeader,
	PanelTitle,
} from "@/components/ui/panel";
import { LinkStateTag } from "@/features/references/components/reference-status";
import { importLabel } from "@/features/references/import-rules";
import type { LinkState } from "@/features/references/reference-filters";
import { formatDateTime } from "@/lib/format-date";
import { requireAdminPermission } from "@/server/auth/session";
import { resolveReach } from "@/server/organization/scope";
import { getReference } from "@/server/references/queries";

// No name here: titles end up in browser history.
export const metadata: Metadata = { title: "Detail data referensi" };

const LINK_TEXTS: Record<LinkState, string> = {
	linked: "NIM ini terhubung ke satu akun alumni.",
	pending:
		"NIM ini dipakai pada pengajuan verifikasi yang belum diputuskan. Keputusan tetap manual.",
	unlinked: "Belum terhubung ke akun atau pengajuan.",
};

export default async function ReferencePage({
	params,
}: PageProps<"/admin/references/[id]">) {
	const { id } = await params;
	const { session, roles } = await requireAdminPermission(
		`/admin/references/${encodeURIComponent(id)}`,
		"verify",
	);
	const record = await getReference(
		await resolveReach(roles),
		session.user.id,
		id,
	);
	if (!record) notFound();

	const { firstImport, lastImport } = record;
	const fields: [string, React.ReactNode][] = [
		["Nama", record.fullName],
		["NIM", record.nim],
		["Program studi", record.studyProgram.name],
		["Angkatan", record.entryYear],
		["Tahun lulus", record.graduationYear],
	];

	return (
		<>
			<AdminBreadcrumbs
				parents={[{ label: "Data referensi", href: "/admin/references" }]}
				current="Detail"
			/>
			<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
				<h1 className={`${adminTitleClass} wrap-anywhere`}>
					{record.fullName}
				</h1>
				<LinkStateTag state={record.link} />
			</div>

			<div className="mt-5 grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
				<Panel aria-labelledby="data-title">
					<PanelHeader>
						<PanelTitle id="data-title">Data dari institusi</PanelTitle>
					</PanelHeader>
					<dl className="divide-border divide-y text-sm">
						{fields.map(([term, value]) => (
							<div
								key={term}
								className="grid gap-1 px-4 py-3 sm:grid-cols-[160px_minmax(0,1fr)] md:px-5"
							>
								<dt className="text-muted-foreground">{term}</dt>
								<dd className="text-foreground min-w-0 wrap-anywhere tabular-nums">
									{value}
								</dd>
							</div>
						))}
					</dl>
				</Panel>

				<div className="space-y-5">
					<Panel aria-labelledby="link-title">
						<PanelHeader>
							<PanelTitle id="link-title">Keterkaitan</PanelTitle>
						</PanelHeader>
						<PanelContent>
							<p className="text-sm">{LINK_TEXTS[record.link]}</p>
						</PanelContent>
					</Panel>

					<Panel aria-labelledby="source-title">
						<PanelHeader>
							<PanelTitle id="source-title">Sumber</PanelTitle>
						</PanelHeader>
						<PanelContent className="text-sm">
							<p>
								Impor <strong>{importLabel(lastImport.number)}</strong>
							</p>
							<ImportDate date={lastImport.createdAt} />
							{record.importVisible ? (
								<Link
									href={
										`/admin/references/imports?impor=${lastImport.number}` as Route
									}
									className="text-brand-text hover:text-brand-text-hover inline-flex min-h-11 items-center font-semibold"
								>
									Lihat hasil impor
								</Link>
							) : null}
						</PanelContent>
					</Panel>

					<Panel aria-labelledby="history-title">
						<PanelHeader>
							<PanelTitle id="history-title">Riwayat</PanelTitle>
						</PanelHeader>
						<ol className="divide-border divide-y">
							{lastImport.id !== firstImport.id ? (
								<HistoryItem
									title={`Terakhir diperbarui lewat impor ${importLabel(lastImport.number)}`}
									actor={lastImport.importedBy?.name}
									date={lastImport.createdAt}
								/>
							) : null}
							<HistoryItem
								title={`Masuk lewat impor ${importLabel(firstImport.number)}`}
								actor={firstImport.importedBy?.name}
								date={firstImport.createdAt}
							/>
						</ol>
					</Panel>
				</div>
			</div>
		</>
	);
}

function ImportDate({ date }: { date: Date }) {
	return (
		<p className="text-muted-foreground text-[13px] leading-5">
			<time dateTime={date.toISOString()}>{formatDateTime(date)}</time>
		</p>
	);
}

function HistoryItem({
	title,
	actor,
	date,
}: {
	title: string;
	actor: string | undefined;
	date: Date;
}) {
	return (
		<li className="px-4 py-3 md:px-5">
			<p className="text-foreground text-sm font-semibold">{title}</p>
			<ImportDate date={date} />
			<p className="text-muted-foreground text-[13px] leading-5">
				{actor ?? "Akun yang sudah dihapus"}
			</p>
		</li>
	);
}
