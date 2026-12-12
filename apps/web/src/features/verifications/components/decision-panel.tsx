"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Panel, PanelContent, PanelTitle } from "@/components/ui/panel";
import { client } from "@/lib/orpc";

import type { ReviewStatus } from "../queue-filters";
import { reviewErrorText, reviewRefusal } from "../review-errors";
import type { Decision } from "../review-rules";
import { DecisionDialog, type DecisionInput } from "./decision-dialog";

const EXPLANATIONS: Record<ReviewStatus, string> = {
	submitted: "Setujui, minta perbaikan, atau tolak pengajuan ini.",
	under_review: "Setujui, minta perbaikan, atau tolak pengajuan ini.",
	needs_correction:
		"Menunggu pemohon memperbaiki data dan mengirim ulang. Sampai saat itu, data di halaman ini masih dapat berubah.",
	approved: "Pengajuan disetujui. Pemohon sudah menjadi alumni terverifikasi.",
	rejected: "Pengajuan ditolak. Akses anggota tidak dibuka.",
};

const DONE_TEXTS: Record<Decision, string> = {
	approve: "Persetujuan tersimpan.",
	requestCorrection: "Permintaan perbaikan tersimpan.",
	reject: "Penolakan tersimpan.",
};

/** The reviewer's actions, and what happens next once there are none. */
export function DecisionPanel({
	applicationId,
	submittedAt,
	status,
	ownApplication,
	nimTaken,
	membership,
}: {
	applicationId: string;
	submittedAt: Date;
	status: ReviewStatus;
	/** Nobody decides their own application. */
	ownApplication: boolean;
	/** A verified alumnus holds the NIM, so approval is not possible. */
	nimTaken: boolean;
	/** What approval grants, such as "Sistem Informasi, angkatan 2017". */
	membership: string;
}) {
	const id = useId();
	const router = useRouter();
	const titleRef = useRef<HTMLHeadingElement>(null);
	// The button that opened the dialog goes away with the reloaded data.
	const reloadedRef = useRef(false);
	const [open, setOpen] = useState(false);
	const [sending, setSending] = useState(false);
	const [dialogError, setDialogError] = useState<string | null>(null);
	const [panelError, setPanelError] = useState<string | null>(null);
	const [done, setDone] = useState<string | null>(null);

	const target = { applicationId, submittedAt };
	const undecided = status === "submitted" || status === "under_review";

	/** Runs a review and reloads the page's data, whatever came of it. */
	const run = async (task: () => Promise<void>, doneText: string) => {
		setDialogError(null);
		setPanelError(null);
		setDone(null);
		setSending(true);
		try {
			await task();
			setDone(doneText);
			reloadedRef.current = true;
			setOpen(false);
		} catch (error) {
			const refusal = reviewRefusal(error);
			if (refusal === "outdated" || refusal === "not_found") {
				// What the reviewer decided on is no longer what is stored.
				setPanelError(reviewErrorText(error));
				reloadedRef.current = true;
				setOpen(false);
			} else if (open) {
				setDialogError(reviewErrorText(error));
			} else {
				setPanelError(reviewErrorText(error));
			}
		} finally {
			setSending(false);
			router.refresh();
		}
	};

	const decide = ({ decision, text }: DecisionInput) =>
		run(
			() =>
				decision === "requestCorrection"
					? client.verifications.requestCorrection({ ...target, note: text })
					: client.verifications[decision]({ ...target, internalReason: text }),
			`${DONE_TEXTS[decision]} Pemohon diberi tahu lewat email.`,
		);

	return (
		<Panel accent aria-labelledby={id}>
			<PanelContent>
				<PanelTitle
					ref={titleRef}
					id={id}
					tabIndex={-1}
					className="outline-none"
				>
					Keputusan verifikasi
				</PanelTitle>
				<p className="text-muted-foreground mt-1 text-sm">
					{undecided && ownApplication
						? "Ini pengajuan Anda sendiri, jadi peninjau lain yang harus memutuskannya."
						: EXPLANATIONS[status]}
				</p>
				{undecided && !ownApplication ? (
					<div className="mt-3 flex flex-col gap-2">
						<Button
							disabled={sending}
							onClick={() => {
								setDialogError(null);
								reloadedRef.current = false;
								setOpen(true);
							}}
						>
							Tentukan keputusan
						</Button>
						{status === "submitted" ? (
							<Button
								variant="outline"
								disabled={sending}
								onClick={async () => {
									await run(
										() => client.verifications.startReview(target),
										"Pengajuan ditandai sedang ditinjau.",
									);
									titleRef.current?.focus();
								}}
							>
								Tandai sedang ditinjau
							</Button>
						) : null}
					</div>
				) : null}
				<p
					role="status"
					className="text-success mt-3 text-sm font-semibold empty:hidden"
				>
					{done}
				</p>
				<p
					role="alert"
					className="bg-danger-surface text-destructive mt-3 rounded-md px-4 py-3 text-sm empty:hidden"
				>
					{panelError}
				</p>
			</PanelContent>
			<DecisionDialog
				open={open}
				onOpenChange={(next) => {
					if (!sending) setOpen(next);
				}}
				sending={sending}
				error={dialogError}
				nimTaken={nimTaken}
				membership={membership}
				onDecide={decide}
				finalFocus={() => (reloadedRef.current ? titleRef.current : true)}
			/>
		</Panel>
	);
}
