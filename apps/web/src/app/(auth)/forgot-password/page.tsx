import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { getAccountAccess } from "@/server/auth/access";
import { resolveSignedInPath } from "@/server/auth/redirect";
import { getSession } from "@/server/auth/session";

export const metadata: Metadata = {
	title: "Lupa kata sandi",
	robots: { index: false },
};

export default async function ForgotPasswordPage() {
	const session = await getSession();
	if (session) {
		const access = await getAccountAccess(session.user.id);
		redirect(resolveSignedInPath(session.user, access));
	}

	return (
		<Panel accent className="px-5 py-6 md:px-8 md:py-8">
			<ForgotPasswordForm />
			<p className="border-border mt-5 border-t pt-3 text-center text-sm">
				<Link href="/login" className={buttonVariants({ variant: "link" })}>
					Kembali ke halaman Masuk
				</Link>
			</p>
		</Panel>
	);
}
