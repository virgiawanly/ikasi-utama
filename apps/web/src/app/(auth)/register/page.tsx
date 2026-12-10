import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/features/auth/components/register-form";
import { getAccountAccess } from "@/server/auth/access";
import { resolveSignedInPath } from "@/server/auth/redirect";
import { getSession } from "@/server/auth/session";

export const metadata: Metadata = {
	title: "Daftar",
	robots: { index: false },
};

export default async function RegisterPage() {
	const session = await getSession();
	if (session) {
		const access = await getAccountAccess(session.user.id);
		redirect(resolveSignedInPath(session.user, access));
	}

	return <RegisterForm />;
}
