import type { Metadata } from "next";
import { notFound } from "next/navigation";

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
import { DecisionPanel } from "@/features/verifications/components/decision-panel";
import { MatchPanel } from "@/features/verifications/components/match-panel";
import { NimClaimsPanel } from "@/features/verifications/components/nim-claims-panel";
import { ReviewStatusTag } from "@/features/verifications/components/review-status";
import { STATUS_LABELS } from "@/features/verifications/queue-filters";
import { applicationLabel } from "@/features/verifications/review-rules";
import { formatDateTime } from "@/lib/format-date";
import { requireAdminPermission } from "@/server/auth/session";
import { resolveReach } from "@/server/organization/scope";
import {
	type ApplicationForReview,
	getApplicationForReview,
} from "@/server/verifications/queries";

// No name here: titles end up in browser history.
export const metadata: Metadata = { title: "Tinjau pengajuan" };

export default async function VerificationPage({
	params,
}: PageProps<"/admin/verifications/[id]">) {
	const { id } = await params;
	const { session, roles } = await requireAdminPermission(
		`/admin/verifications/${encodeURIComponent(id)}`,
		"verify",
	);
	const application = await getApplicationForReview(
		await resolveReach(roles),
		id,
	);
	if (!application) notFound();

	const label = applicationLabel(application.number);

	return (
		<>
			<AdminBreadcrumbs
				parents={[{ label: "Verifikasi alumni", href: "/admin/verifications" }]}
				current={label}
			/>
			<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
				<h1 className={`${adminTitleClass} wrap-anywhere`}>
					{application.fullName}
				</h1>
				<ReviewStatusTag status={application.status} />
			</div>
			<p className="text-muted-foreground mt-1 text-[13px] leading-5">
				Pengajuan {label} · diajukan{" "}
				<time dateTime={application.submittedAt.toISOString()}>
					{formatDateTime(application.submittedAt)}
				</time>
			</p>

			<div className="mt-5 grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
				<div className="min-w-0 space-y-5">
					<NimClaimsPanel application={application} />
					<MatchPanel application={application} />
					<Panel aria-labelledby="evidence-title">
						<PanelHeader>
							<PanelTitle id="evidence-title">Bukti identitas</PanelTitle>
						</PanelHeader>
						<PanelContent>
							<p className="text-sm">
								Pemohon tidak melampirkan bukti. Jenis bukti dan masa simpannya
								belum ditetapkan.
							</p>
						</PanelContent>
					</Panel>
				</div>

				<div className="space-y-5">
					<DecisionPanel
						applicationId={application.id}
						submittedAt={application.submittedAt}
						status={application.status}
						ownApplication={application.userId === session.user.id}
						nimTaken={application.claims.alumnus !== null}
						membership={`${application.programName}, angkatan ${application.entryYear}`}
					/>
					<HistoryPanel events={application.events} />
				</div>
			</div>
		</>
	);
}

function HistoryPanel({ events }: { events: ApplicationForReview["events"] }) {
	// Events are newest first, so the first submission is the last one listed.
	const firstSubmission = events.findLast(
		(event) => event.status === "submitted",
	);

	return (
		<Panel aria-labelledby="history-title">
			<PanelHeader>
				<PanelTitle id="history-title">Riwayat pengajuan</PanelTitle>
			</PanelHeader>
			<ol className="divide-border divide-y">
				{events.map((event) => (
					<li key={event.id} className="px-4 py-3 md:px-5">
						<p className="text-foreground text-sm font-semibold">
							{event.status === "draft" || event.status === "submitted"
								? event === firstSubmission
									? "Pengajuan dikirim"
									: "Pengajuan dikirim ulang"
								: STATUS_LABELS[event.status]}
						</p>
						<p className="text-muted-foreground text-[13px] leading-5">
							<time dateTime={event.createdAt.toISOString()}>
								{formatDateTime(event.createdAt)}
							</time>
						</p>
						<p className="text-muted-foreground text-[13px] leading-5">
							{event.actor?.name ?? "Akun yang sudah dihapus"}
						</p>
						<HistoryText label="Catatan untuk pemohon" text={event.note} />
						<HistoryText label="Catatan internal" text={event.internalReason} />
					</li>
				))}
			</ol>
		</Panel>
	);
}

function HistoryText({ label, text }: { label: string; text: string | null }) {
	if (!text) return null;
	return (
		<div className="mt-2 text-[13px] leading-5">
			<p className="text-foreground font-semibold">{label}</p>
			<p className="wrap-anywhere whitespace-pre-line">{text}</p>
		</div>
	);
}
