import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Panel } from "@/components/ui/panel";
import { getAccountAccess } from "@/server/auth/access";
import { homePath } from "@/server/auth/redirect";
import { requireSession } from "@/server/auth/session";

export const metadata: Metadata = {
	title: "Verifikasi email",
	robots: { index: false },
};

// Placeholder until registration and email verification ship (#4).
export default async function VerifyEmailPage() {
	const session = await requireSession("/verify-email");
	if (session.user.emailVerified) {
		redirect(homePath(await getAccountAccess(session.user.id)));
	}

	return (
		<Panel accent className="px-5 py-6 md:px-8 md:py-8">
			<h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]">
				Verifikasi email Anda
			</h1>
			<p className="mt-2">
				Email <strong>{session.user.email}</strong> belum terverifikasi, jadi
				akun ini belum bisa dipakai.
			</p>
			<p className="text-muted-foreground mt-2 text-sm">
				Pengiriman email verifikasi sedang disiapkan. Untuk sementara, hubungi
				pengurus agar email Anda diverifikasi.
			</p>
		</Panel>
	);
}
