import type { Metadata } from "next";

import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { requireSession } from "@/server/auth/session";

export const metadata: Metadata = {
	title: "Beranda anggota",
	robots: { index: false },
};

// Placeholder until the member layout and dashboard exist (#9). It gives
// sign-in a destination and sign-out a place to start.
export default async function MemberHomePage() {
	const { user } = await requireSession("/app");

	return (
		<main className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6">
			<h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]">
				Halo, {user.name}
			</h1>
			<p className="text-muted-foreground mt-2">
				Ruang anggota sedang disiapkan. Anda masuk sebagai{" "}
				<strong className="text-foreground">{user.email}</strong>.
			</p>
			<SignOutButton className="mt-6" />
		</main>
	);
}
