import type { Route } from "next";
import Link from "next/link";

import {
	Panel,
	PanelContent,
	PanelHeader,
	PanelTitle,
} from "@/components/ui/panel";
import type { ApplicationForReview } from "@/server/verifications/queries";

import type { ReviewStatus } from "../queue-filters";
import { applicationLabel } from "../review-rules";
import { NimClaimedTag, ReviewStatusTag } from "./review-status";

/**
 * Who else uses the applicant's NIM. Only the reviewer learns this: knowing
 * an NIM proves nothing (PRD 9.2), so the applicant is never told.
 */
export function NimClaimsPanel({
	application,
}: {
	application: ApplicationForReview;
}) {
	const { alumnus, applications } = application.claims;
	const claimed = alumnus !== null || applications.length > 0;
	if (!claimed && !application.nimConflict) return null;

	return (
		<Panel aria-labelledby="claims-title">
			<PanelHeader>
				<PanelTitle id="claims-title">NIM dipakai akun lain</PanelTitle>
				<NimClaimedTag />
			</PanelHeader>
			<PanelContent>
				<p className="text-sm">
					{claimed
						? "Pastikan siapa pemilik NIM ini sebelum memutuskan. Pemohon tidak diberi tahu."
						: "NIM ini dipakai akun lain saat pengajuan dikirim. Sekarang tidak ada lagi akun lain yang memakainya."}
				</p>
			</PanelContent>
			{claimed ? (
				<ul className="divide-border border-border divide-y border-t">
					{alumnus ? (
						<li className="px-4 py-3 md:px-5">
							<p className="text-foreground text-sm font-semibold">
								{alumnus.name}
							</p>
							<p className="text-muted-foreground text-[13px] leading-5">
								Alumni terverifikasi
							</p>
						</li>
					) : null}
					{applications.map((other) => (
						<li
							key={other.id}
							className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-1 md:px-5"
						>
							<Link
								href={`/admin/verifications/${other.id}` as Route}
								prefetch={false}
								className="text-brand-text hover:text-brand-text-hover inline-flex min-h-11 items-center text-sm font-semibold wrap-anywhere"
							>
								{other.fullName} ({applicationLabel(other.number)})
							</Link>
							<ReviewStatusTag status={other.status as ReviewStatus} />
						</li>
					))}
				</ul>
			) : null}
		</Panel>
	);
}
