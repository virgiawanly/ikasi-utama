import { AuthShell } from "@/components/layout/auth-shell";
import { SignOutButton } from "@/features/auth/components/sign-out-button";

/**
 * Signed-in pages before membership: the alumni verification steps. Email
 * verification lives under `(auth)`, since a verification link can open it
 * signed out. Only Bantuan, account settings and logout, no member
 * navigation (SITEMAP.md section 4).
 */
export default function OnboardingLayout({ children }: LayoutProps<"/">) {
	return (
		<AuthShell actions={<SignOutButton variant="on-brand" />}>
			<div className="mx-auto w-full max-w-[640px] px-4 py-8 md:py-12">
				{children}
			</div>
		</AuthShell>
	);
}
