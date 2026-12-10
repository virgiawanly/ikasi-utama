import type { Metadata } from "next";

import { Panel } from "@/components/ui/panel";
import { requireApplicant } from "@/server/auth/session";

export const metadata: Metadata = {
	title: "Status verifikasi",
	robots: { index: false },
};

// Placeholder until the verification flow ships. Signed-in accounts without a
// verified affiliation land here (PRD 4.2 step 6).
export default async function OnboardingStatusPage() {
	await requireApplicant("/onboarding/status");

	return (
		<Panel accent className="px-5 py-6 md:px-8 md:py-8">
			<h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]">
				Status verifikasi
			</h1>
			<p className="mt-2">
				Akun Anda belum terverifikasi sebagai alumni. Ruang anggota terbuka
				setelah pengurus menyetujui data alumni Anda.
			</p>
			<p className="text-muted-foreground mt-2 text-sm">
				Formulir pengajuan verifikasi sedang disiapkan.
			</p>
		</Panel>
	);
}
