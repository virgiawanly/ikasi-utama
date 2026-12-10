import type { Icon } from "@phosphor-icons/react";
import {
	CheckCircleIcon,
	MagnifyingGlassIcon,
	NotePencilIcon,
	PaperPlaneTiltIcon,
	WarningIcon,
	XCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Metadata, Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { ApplicationSummary } from "@/features/onboarding/components/application-summary";
import { OnboardingPanel } from "@/features/onboarding/components/onboarding-panel";
import { formatDateTime } from "@/lib/format-date";
import { cn } from "@/lib/utils";
import { MEMBER_HOME } from "@/server/auth/redirect";
import { requireVerifiedSession } from "@/server/auth/session";
import type { VerificationStatus } from "@/server/db/schema";
import {
	type Application,
	correctionNote,
	getApplication,
} from "@/server/onboarding/application";

export const metadata: Metadata = {
	title: "Status verifikasi",
	robots: { index: false },
};

type View = {
	label: string;
	icon: Icon;
	tone: string;
	heading: string;
	body: string;
	illustration?: string;
	action?: { href: Route; label: string; external?: boolean };
};

const IDENTITY = "/onboarding/identity" satisfies Route;

// Bad news gets no illustration (DESIGN_SYSTEM.md, illustrations).
const VIEWS: Record<VerificationStatus | "none", View> = {
	none: {
		label: "Belum diisi",
		icon: NotePencilIcon,
		tone: "bg-muted text-muted-foreground",
		heading: "Isi data alumni Anda",
		body: "Ruang anggota terbuka setelah pengelola program studi menyetujui data alumni Anda.",
		illustration: "empty-list",
		action: { href: IDENTITY, label: "Isi data alumni" },
	},
	draft: {
		label: "Draf",
		icon: NotePencilIcon,
		tone: "bg-muted text-muted-foreground",
		heading: "Pengajuan belum dikirim",
		body: "Data Anda belum masuk antrean peninjauan.",
		illustration: "empty-list",
		action: { href: IDENTITY, label: "Lanjutkan pengisian" },
	},
	submitted: {
		label: "Diajukan",
		icon: PaperPlaneTiltIcon,
		tone: "bg-info-surface text-info",
		heading: "Menunggu peninjauan",
		body: "Pengajuan Anda sudah diterima. Data tidak dapat diubah selama menunggu dan selama ditinjau. Buka halaman ini lagi untuk melihat perkembangannya.",
		illustration: "verification-review",
	},
	under_review: {
		label: "Sedang ditinjau",
		icon: MagnifyingGlassIcon,
		tone: "bg-info-surface text-info",
		heading: "Peninjau sedang memeriksa data Anda",
		body: "Selama peninjauan, data tidak dapat diubah.",
		illustration: "verification-review",
	},
	needs_correction: {
		label: "Perlu perbaikan",
		icon: WarningIcon,
		tone: "bg-warning-surface text-warning",
		heading: "Ada data yang perlu Anda perbaiki",
		body: "Perbaiki sesuai catatan peninjau, lalu kirim ulang.",
		action: { href: IDENTITY, label: "Perbaiki data" },
	},
	approved: {
		label: "Disetujui",
		icon: CheckCircleIcon,
		tone: "bg-success-surface text-success",
		heading: "Anda terverifikasi sebagai alumni",
		body: "Ruang anggota sudah terbuka.",
		illustration: "verification-approved",
		action: { href: MEMBER_HOME, label: "Buka ruang anggota" },
	},
	rejected: {
		label: "Ditolak",
		icon: XCircleIcon,
		tone: "bg-danger-surface text-destructive",
		heading: "Pengajuan tidak dapat disetujui",
		body: "Akses anggota tidak dibuka. Jika menurut Anda ada kekeliruan, hubungi pengelola.",
		// The help page ships with #74.
		action: {
			href: "/help" as Route,
			label: "Hubungi pengelola",
			external: true,
		},
	},
};

const EVENT_LABELS: Record<VerificationStatus, string> = {
	draft: "Draf dibuat",
	submitted: "Pengajuan dikirim",
	under_review: "Mulai ditinjau",
	needs_correction: "Diminta perbaikan",
	approved: "Disetujui",
	rejected: "Ditolak",
};

/**
 * Verification status and what to do next (AUTH-02). The internal reason for
 * a decision is never read here; only the note meant for the applicant is.
 */
export default async function OnboardingStatusPage() {
	const { session, access } =
		await requireVerifiedSession("/onboarding/status");
	const application = await getApplication(session.user.id);

	// Members keep the approved view; anyone else with access goes home.
	if (access.isMember && application?.status !== "approved") {
		redirect(MEMBER_HOME);
	}

	const status = application?.status ?? "none";
	const view = VIEWS[status];
	const note = correctionNote(application);
	const sent = status !== "none" && status !== "draft";
	// Events are newest first, so the first submission is the last one listed.
	const firstSubmissionId = application?.events.findLast(
		(event) => event.status === "submitted",
	)?.id;

	return (
		<OnboardingPanel step={sent ? 4 : 3} title="Status verifikasi">
			{application?.fullName && (
				<p className="text-muted-foreground mt-1 text-[13px] leading-5">
					Pemohon: {applicantLine(application)}
				</p>
			)}
			<section className="mt-4" aria-labelledby="status-heading">
				{view.illustration && (
					<Image
						src={`/images/illustrations/${view.illustration}.svg`}
						width={400}
						height={260}
						alt=""
						className="mx-auto mb-4 h-auto w-full max-w-72"
						loading="eager"
						unoptimized
					/>
				)}
				<p
					className={cn(
						"inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs leading-5 font-semibold",
						view.tone,
					)}
				>
					<view.icon aria-hidden="true" /> {view.label}
				</p>
				<h2
					id="status-heading"
					className="mt-3 text-lg leading-7 font-semibold"
				>
					{view.heading}
				</h2>
				<p className="mt-1">{view.body}</p>

				{status === "needs_correction" && (
					<div className="bg-warning-surface text-warning mt-4 rounded-md px-4 py-3 text-sm">
						<p className="font-semibold">Catatan peninjau</p>
						<p className="mt-1 whitespace-pre-line">
							{note ?? "Periksa kembali data Anda, lalu kirim ulang pengajuan."}
						</p>
					</div>
				)}

				{view.action && (
					<div className="mt-5 flex flex-col gap-3 sm:flex-row">
						{view.action.external ? (
							<a href={view.action.href} className={buttonVariants()}>
								{view.action.label}
							</a>
						) : (
							<Link href={view.action.href} className={buttonVariants()}>
								{view.action.label}
							</Link>
						)}
					</div>
				)}

				{(status === "submitted" || status === "under_review") &&
					application && (
						<details className="mt-6">
							<summary className="text-brand-text hover:text-brand-text-hover inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold">
								Lihat data yang dikirim
							</summary>
							<ApplicationSummary application={application} />
						</details>
					)}

				{application && application.events.length > 0 && (
					<>
						<h3 className="mt-6 text-base leading-6 font-semibold">Riwayat</h3>
						<ol className="divide-border border-border mt-2 divide-y border-y">
							{application.events.map((event) => (
								<li key={event.id} className="py-3">
									<p className="text-foreground font-semibold">
										{event.id === firstSubmissionId
											? EVENT_LABELS.submitted
											: event.status === "submitted"
												? "Pengajuan dikirim ulang"
												: EVENT_LABELS[event.status]}
									</p>
									<p className="text-muted-foreground text-[13px] leading-5">
										<time dateTime={event.createdAt.toISOString()}>
											{formatDateTime(event.createdAt)}
										</time>
									</p>
								</li>
							))}
						</ol>
					</>
				)}
			</section>
		</OnboardingPanel>
	);
}

/** "Mira Weningtyas, Sistem Informasi, angkatan 2017" */
function applicantLine(application: Application) {
	return [
		application.fullName,
		application.studyProgram?.name,
		application.entryYear && `angkatan ${application.entryYear}`,
	]
		.filter(Boolean)
		.join(", ");
}
