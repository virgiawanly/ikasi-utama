import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { LoginForm } from "@/features/auth/components/login-form";
import { getAccountAccess } from "@/server/auth/access";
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
		const access = await getAccountAccess(session.user.id);
		redirect(
			resolveSignedInPath(
				session.user,
				access,
				typeof next === "string" ? next : null,
			),
		);
	}

	return (
		<Panel accent className="px-5 py-6 md:px-8 md:py-8">
			<h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]">
				Masuk ke IKASI
			</h1>
			<p className="text-muted-foreground mt-1 text-sm">
				Gunakan akun alumni untuk membuka ruang anggota atau melihat status
				verifikasi.
			</p>
			<LoginForm />
			<p className="border-border mt-5 border-t pt-3 text-center text-sm">
				Belum terdaftar?{" "}
				<Link href="/register" className={buttonVariants({ variant: "link" })}>
					Daftar sebagai alumni
				</Link>
			</p>
		</Panel>
	);
}
