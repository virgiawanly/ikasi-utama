import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { ApplicationSummary } from "@/features/onboarding/components/application-summary";
import { OnboardingPanel } from "@/features/onboarding/components/onboarding-panel";
import { SubmitApplicationForm } from "@/features/onboarding/components/submit-application-form";
import { ONBOARDING_HOME } from "@/server/auth/redirect";
import { requireApplicant } from "@/server/auth/session";
import {
	getApplication,
	isComplete,
	isEditable,
} from "@/server/onboarding/application";

export const metadata: Metadata = {
	title: "Konfirmasi pengajuan",
	robots: { index: false },
};

export default async function ReviewPage() {
	const { session } = await requireApplicant("/onboarding/review");
	const application = await getApplication(session.user.id);
	if (application && !isEditable(application.status)) {
		redirect(ONBOARDING_HOME);
	}

	return (
		<OnboardingPanel
			step={3}
			eyebrow="Data alumni, bagian 3 dari 3: konfirmasi"
			title="Konfirmasi pengajuan"
		>
			{application && isComplete(application) ? (
				<>
					<p className="mt-1">
						Periksa sekali lagi. Setelah dikirim, data tidak dapat diubah selama
						ditinjau.
					</p>
					<ApplicationSummary application={application} showEvidence />
					<Link
						href="/onboarding/identity"
						className={buttonVariants({
							variant: "link",
							className: "text-sm",
						})}
					>
						Ubah data identitas
					</Link>
					<p className="text-muted-foreground mt-3 text-sm">
						Data ini dipakai untuk memverifikasi bahwa Anda alumni. Rinciannya
						ada di {/* Plain anchor: the page ships with #32. */}
						<a
							className="text-brand-text hover:text-brand-text-hover font-semibold"
							href="/privacy"
							target="_blank"
							rel="noopener"
						>
							Kebijakan Privasi (tab baru)
						</a>
						.
					</p>
					<SubmitApplicationForm />
				</>
			) : (
				<div className="mt-4 text-center">
					<Image
						src="/images/illustrations/empty-list.svg"
						width={400}
						height={260}
						alt=""
						className="mx-auto mb-3 h-auto w-full max-w-56"
						unoptimized
					/>
					<p>
						{application
							? "Data identitas belum lengkap, jadi belum ada yang bisa dikirim."
							: "Data identitas belum diisi, jadi belum ada yang bisa dikirim."}
					</p>
					<Link
						href="/onboarding/identity"
						className={buttonVariants({ className: "mt-5" })}
					>
						{application ? "Lengkapi identitas" : "Isi identitas"}
					</Link>
				</div>
			)}
		</OnboardingPanel>
	);
}
