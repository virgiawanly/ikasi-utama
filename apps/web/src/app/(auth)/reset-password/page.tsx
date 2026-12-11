import type { Metadata } from "next";

import { Panel } from "@/components/ui/panel";
import { ResetLinkUnusable } from "@/features/auth/components/reset-link-unusable";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { findResetTokenEmail } from "@/server/auth/reset-token";

export const metadata: Metadata = {
	title: "Atur ulang kata sandi",
	robots: { index: false },
	// The URL carries the reset token.
	referrer: "no-referrer",
};

/**
 * Where Better Auth sends the browser after a reset link
 * (`RESET_PASSWORD_CALLBACK`): with `?token=` when the link is valid and
 * `?error=INVALID_TOKEN` when it is not. Renders for a signed-in account too,
 * since the token, not the session, decides whose password changes.
 */
export default async function ResetPasswordPage({
	searchParams,
}: PageProps<"/reset-password">) {
	const { token, error } = await searchParams;
	const email =
		typeof token === "string" && token && error === undefined
			? await findResetTokenEmail(token)
			: null;

	return (
		<Panel accent className="px-5 py-6 md:px-8 md:py-8">
			{email && typeof token === "string" ? (
				<ResetPasswordForm token={token} email={email} />
			) : (
				<ResetLinkUnusable />
			)}
		</Panel>
	);
}
