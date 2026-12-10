import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/features/auth/components/login-form";
import { resolveSignedInPath } from "@/server/auth/redirect";
import { getSession } from "@/server/auth/session";

export const metadata: Metadata = {
	title: "Masuk",
	robots: { index: false },
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
	const { next } = await searchParams;
	const session = await getSession();

	// Also runs after a successful sign-in, when the form refreshes this page.
	if (session) {
		redirect(
			resolveSignedInPath(session.user, typeof next === "string" ? next : null),
		);
	}

	return (
		<div className="border-border border-t-brand-secondary bg-card text-card-foreground rounded-lg border border-t-3 px-5 py-6 md:px-8 md:py-8">
			<h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]">
				Masuk ke IKASI
			</h1>
			<p className="text-muted-foreground mt-1 text-sm">
				Gunakan akun alumni untuk membuka ruang anggota atau melihat status
				verifikasi.
			</p>
			<LoginForm />
		</div>
	);
}
