import { FileLockIcon, HourglassIcon } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Button, buttonVariants } from "@/components/ui/button";
import { OnboardingPanel } from "@/features/onboarding/components/onboarding-panel";
import { ONBOARDING_HOME } from "@/server/auth/redirect";
import { requireApplicant } from "@/server/auth/session";
import { getApplication, isEditable } from "@/server/onboarding/application";

export const metadata: Metadata = {
	title: "Bukti identitas",
	robots: { index: false },
};

/**
 * Provisional (PRD 16.2): which evidence is accepted, who may see it and how
 * long it is kept are undecided, so uploading stays off until they are.
 */
export default async function EvidencePage() {
	const { session } = await requireApplicant("/onboarding/evidence");
	const application = await getApplication(session.user.id);
	if (application && !isEditable(application.status)) {
		redirect(ONBOARDING_HOME);
	}

	return (
		<OnboardingPanel
			step={3}
			eyebrow="Data alumni, bagian 2 dari 3: bukti"
			title="Bukti identitas"
		>
			<p className="bg-warning-surface text-warning mt-3 inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs leading-5 font-semibold">
				<HourglassIcon aria-hidden="true" /> Kebijakan belum ditetapkan
			</p>
			<p className="mt-3">
				Institusi belum memutuskan jenis bukti yang diterima, siapa yang boleh
				melihatnya, dan berapa lama disimpan. Karena itu unggah berkas belum
				diaktifkan.
			</p>
			<div className="border-input bg-muted text-muted-foreground mt-5 flex min-h-36 flex-col items-center justify-center gap-1 rounded-sm border border-dashed p-3 text-center text-[13px] leading-5">
				<FileLockIcon aria-hidden="true" className="size-6" />
				<p id="upload-reason">
					Tempat unggah bukti. Aktif setelah kebijakan disetujui.
				</p>
				<Button
					type="button"
					variant="outline"
					className="mt-2"
					disabled
					aria-describedby="upload-reason"
				>
					Pilih berkas
				</Button>
			</div>
			<p className="text-muted-foreground mt-4 text-sm">
				Anda tetap dapat mengirim pengajuan. Jika peninjau memerlukan
				penjelasan, statusnya berubah menjadi perlu perbaikan.
			</p>
			<div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
				<Link
					href="/onboarding/identity"
					className={buttonVariants({ variant: "outline" })}
				>
					Kembali ke identitas
				</Link>
				<Link href="/onboarding/review" className={buttonVariants()}>
					Lanjut tanpa bukti
				</Link>
			</div>
		</OnboardingPanel>
	);
}
