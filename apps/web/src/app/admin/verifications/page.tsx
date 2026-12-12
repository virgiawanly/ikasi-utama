import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";

import {
	AdminBreadcrumbs,
	AdminPageHeader,
} from "@/components/layout/admin-page";
import { EmptyList } from "@/components/list/empty-list";
import { PageLinks } from "@/components/list/page-links";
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
import { QueueFilterForm } from "@/features/verifications/components/queue-filter-form";
import {
	NimClaimedTag,
	ReviewStatusTag,
} from "@/features/verifications/components/review-status";
import {
	activeQueueFilterCount,
	parseQueueFilters,
	queueHref,
} from "@/features/verifications/queue-filters";
import {
	applicationLabel,
	MATCH_LABELS,
} from "@/features/verifications/review-rules";
import { formatCount } from "@/lib/format-count";
import { formatDate } from "@/lib/format-date";
import { requireAdminPermission } from "@/server/auth/session";
import { resolveReach } from "@/server/organization/scope";
import { listApplications } from "@/server/verifications/queries";

export const metadata: Metadata = { title: "Verifikasi alumni" };

export default async function VerificationsPage({
	searchParams,
}: PageProps<"/admin/verifications">) {
	const { roles } = await requireAdminPermission(
		"/admin/verifications",
		"verify",
	);
	const filters = parseQueueFilters(await searchParams);
	const reach = await resolveReach(roles);
	const list = await listApplications(reach, filters);
	const active = activeQueueFilterCount(filters);
	const manyPrograms = reach.programs.length > 1;

	return (
		<>
			<AdminBreadcrumbs current="Verifikasi alumni" />
			<AdminPageHeader
				title="Verifikasi alumni"
				description="Tinjau pengajuan keanggotaan alumni. Hasil pencocokan hanya menjadi bahan peninjauan; keputusan tetap manual."
			/>

			<Panel className="mt-5 overflow-hidden">
				{list.total === 0 ? (
					<EmptyList
						illustration="empty-list"
						title="Belum ada pengajuan"
						text="Pengajuan muncul di sini setelah pemohon mengirim data alumninya."
					/>
				) : (
					<>
						<QueueFilterForm
							filters={filters}
							programs={reach.programs}
							summary={
								active > 0
									? `${formatCount(list.matching)} dari ${formatCount(list.total)} pengajuan · ${active} filter aktif`
									: `${formatCount(list.total)} pengajuan`
							}
						/>
						{list.matching === 0 ? (
							<EmptyList
								illustration="empty-search"
								title="Pengajuan belum ditemukan"
								text="Coba status lain atau atur ulang filter."
							/>
						) : (
							<Table>
								<TableCaption className="sr-only">
									Pengajuan verifikasi alumni, terbaru lebih dulu
								</TableCaption>
								<TableHeader>
									<TableRow>
										<TableHead scope="col">Pemohon</TableHead>
										<TableHead scope="col" className="hidden md:table-cell">
											Diajukan
										</TableHead>
										<TableHead scope="col" className="hidden md:table-cell">
											Pencocokan
										</TableHead>
										<TableHead scope="col" className="hidden md:table-cell">
											Status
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
													href={`/admin/verifications/${row.id}`}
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
													{applicationLabel(row.number)}
													{manyPrograms ? ` · ${row.programName}` : null} ·
													Angkatan {row.entryYear}
												</span>
												<span className="text-muted-foreground block text-[13px] leading-5 font-normal md:hidden">
													{formatDate(row.submittedAt)} ·{" "}
													{MATCH_LABELS[row.match]}
												</span>
												<span className="mt-1 flex flex-wrap gap-1 empty:hidden">
													{row.nimClaimed ? <NimClaimedTag /> : null}
													<span className="md:hidden">
														<ReviewStatusTag status={row.status} />
													</span>
												</span>
											</th>
											<TableCell className="hidden whitespace-nowrap md:table-cell">
												<time dateTime={row.submittedAt.toISOString()}>
													{formatDate(row.submittedAt)}
												</time>
											</TableCell>
											<TableCell className="hidden md:table-cell">
												{MATCH_LABELS[row.match]}
											</TableCell>
											<TableCell className="hidden whitespace-nowrap md:table-cell">
												<ReviewStatusTag status={row.status} />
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
							hrefFor={(page) => queueHref({ ...filters, page })}
						/>
					</div>
				) : null}
			</Panel>
		</>
	);
}
