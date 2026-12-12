import { WarningIcon } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { IdentityForm } from "@/features/onboarding/components/identity-form";
import { OnboardingPanel } from "@/features/onboarding/components/onboarding-panel";
import { yearOptions } from "@/features/onboarding/identity-rules";
import { ONBOARDING_HOME } from "@/server/auth/redirect";
import { requireApplicant } from "@/server/auth/session";
import {
	correctionNote,
	getApplication,
	getEnabledStudyPrograms,
	isEditable,
} from "@/server/onboarding/application";

export const metadata: Metadata = {
	title: "Identitas alumni",
	robots: { index: false },
};

export default async function IdentityPage() {
	const { session } = await requireApplicant("/onboarding/identity");
	const [application, programs] = await Promise.all([
		getApplication(session.user.id),
		getEnabledStudyPrograms(),
	]);
	if (application && !isEditable(application.status)) {
		redirect(ONBOARDING_HOME);
	}
	const note = correctionNote(application);

	return (
		<OnboardingPanel
			step={3}
			eyebrow="Data alumni, bagian 1 dari 3: identitas"
			title="Identitas alumni"
		>
			<p className="mt-1">
				Isi sesuai ijazah. Pengelola program studi mencocokkannya sebelum
				membuka akses anggota.
			</p>
			{application?.status === "needs_correction" && (
				<div className="bg-warning-surface text-warning mt-5 rounded-md px-4 py-3 text-sm">
					<p className="flex gap-3 font-semibold">
						<WarningIcon aria-hidden="true" className="size-5 shrink-0" />
						Catatan peninjau
					</p>
					<p className="mt-1 pl-8 whitespace-pre-line">
						{note ?? "Periksa kembali data Anda, lalu kirim ulang pengajuan."}
					</p>
				</div>
			)}
			<IdentityForm
				requireComplete={application?.status === "needs_correction"}
				programs={programs}
				years={yearOptions()}
				defaultValues={{
					fullName: application?.fullName ?? session.user.name,
					nim: application?.nim ?? "",
					// Preselect when there is only one program to choose from.
					studyProgramId:
						application?.studyProgramId ??
						(programs.length === 1 ? (programs[0]?.id ?? "") : ""),
					entryYear: application?.entryYear?.toString() ?? "",
					graduationYear: application?.graduationYear?.toString() ?? "",
				}}
			/>
		</OnboardingPanel>
	);
}
