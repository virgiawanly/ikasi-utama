import {
	CaretRightIcon,
	ClockCounterClockwiseIcon,
	UploadSimpleIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Metadata, Route } from "next";
import Image from "next/image";
import Link from "next/link";

import {
	AdminBreadcrumbs,
	AdminPageHeader,
} from "@/components/layout/admin-page";
import { buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import {
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { PageLinks } from "@/features/references/components/page-links";
import { ReferenceFilterForm } from "@/features/references/components/reference-filter-form";
import { LinkStateTag } from "@/features/references/components/reference-status";
import { formatCount, importLabel } from "@/features/references/import-rules";
import {
	activeFilterCount,
	parseFilters,
	referencesHref,
} from "@/features/references/reference-filters";
import { rolesWith } from "@/server/auth/access";
import { requireAdminPermission } from "@/server/auth/session";
import { resolveReach } from "@/server/organization/scope";
import { listReferences } from "@/server/references/queries";

export const metadata: Metadata = { title: "Data referensi" };

export default async function ReferencesPage({
	searchParams,
}: PageProps<"/admin/references">) {
	const { access, roles } = await requireAdminPermission(
		"/admin/references",
		"verify",
	);
	const canImport = rolesWith(access, "program_admin").length > 0;
	const filters = parseFilters(await searchParams);
	const reach = await resolveReach(roles);
	const list = await listReferences(reach, filters);
	const active = activeFilterCount(filters);
	const manyPrograms = reach.programs.length > 1;

	return (
		<>
			<AdminBreadcrumbs current="Data referensi" />
			<AdminPageHeader
				title="Data referensi"
				description="Data lulusan dari institusi, dipakai sebagai bahan pencocokan saat verifikasi."
			>
				<Link
					href="/admin/references/imports"
					className={buttonVariants({ variant: "outline" })}
				>
					<ClockCounterClockwiseIcon aria-hidden="true" /> Riwayat impor
				</Link>
				{canImport ? <ImportLink /> : null}
			</AdminPageHeader>

			<Panel className="mt-5 overflow-hidden">
				{list.total === 0 ? (
					<EmptyList
						illustration="empty-list"
						title="Belum ada data referensi"
						text={
							canImport
								? "Impor berkas CSV dari institusi untuk mengisinya."
								: "Data muncul di sini setelah admin program studi mengimpornya."
						}
					>
						{canImport ? <ImportLink /> : null}
					</EmptyList>
				) : (
					<>
						<ReferenceFilterForm
							filters={filters}
							cohorts={list.cohorts}
							programs={reach.programs}
							summary={
								active > 0
									? `${formatCount(list.matching)} dari ${formatCount(list.total)} data · ${active} filter aktif`
									: `${formatCount(list.total)} data`
							}
						/>
						{list.matching === 0 ? (
							<EmptyList
								illustration="empty-search"
								title="Data belum ditemukan"
								text="Coba kata kunci lain atau atur ulang filter."
							/>
						) : (
							<Table>
								<TableCaption className="sr-only">
									Data referensi alumni, urut nama
								</TableCaption>
								<TableHeader>
									<TableRow>
										<TableHead scope="col">Nama dan NIM</TableHead>
										<TableHead scope="col" className="hidden md:table-cell">
											Angkatan
										</TableHead>
										<TableHead scope="col" className="hidden lg:table-cell">
											Impor
										</TableHead>
										<TableHead scope="col" className="hidden md:table-cell">
											Keterkaitan
										</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{list.rows.map((row) => (
										<TableRow key={row.id}>
											<th
												scope="row"
												className="relative px-4 py-3 text-left font-semibold md:px-5"
											>
												<Link
													href={`/admin/references/${row.id}`}
													prefetch={false}
													className="text-brand-text hover:text-brand-text-hover flex w-fit items-center gap-1 wrap-anywhere after:absolute after:inset-0"
												>
													{row.fullName}
													<CaretRightIcon
														aria-hidden="true"
														className="size-3 shrink-0"
													/>
												</Link>
												<span className="text-muted-foreground block text-[13px] leading-5 font-normal">
													{row.nim}
													{manyPrograms ? ` · ${row.programName}` : null}
													<span className="md:hidden">
														{" "}
														· Angkatan {row.entryYear}
													</span>
												</span>
												<span className="mt-1 block md:hidden">
													<LinkStateTag state={row.link} />
												</span>
											</th>
											<TableCell className="hidden md:table-cell">
												{row.entryYear}
												<span className="text-muted-foreground block text-[13px] leading-5">
													Lulus {row.graduationYear}
												</span>
											</TableCell>
											<TableCell className="hidden whitespace-nowrap lg:table-cell">
												{importLabel(row.importNumber)}
											</TableCell>
											<TableCell className="hidden whitespace-nowrap md:table-cell">
												<LinkStateTag state={row.link} />
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						)}
					</>
				)}
				{list.pageCount > 1 ? (
					<div className="border-border border-t px-4 py-3">
						<PageLinks
							page={list.page}
							pageCount={list.pageCount}
							hrefFor={(page) => referencesHref({ ...filters, page })}
						/>
					</div>
				) : null}
			</Panel>
		</>
	);
}

function ImportLink() {
	return (
		<Link
			href={"/admin/references/import" satisfies Route}
			className={buttonVariants()}
		>
			<UploadSimpleIcon aria-hidden="true" /> Impor CSV
		</Link>
	);
}

function EmptyList({
	illustration,
	title,
	text,
	children,
}: {
	illustration: "empty-list" | "empty-search";
	title: string;
	text: string;
	children?: React.ReactNode;
}) {
	return (
		<div className="px-4 py-10 text-center md:px-5">
			<Image
				src={`/images/illustrations/${illustration}.svg`}
				width={400}
				height={260}
				alt=""
				className="mx-auto mb-3 h-auto w-full max-w-56"
				unoptimized
			/>
			<p className="text-foreground text-base leading-6 font-semibold">
				{title}
			</p>
			<p className="text-muted-foreground mt-1">{text}</p>
			{children ? <div className="mt-4">{children}</div> : null}
		</div>
	);
}
