import Link from "next/link";

import { AuthShell } from "@/components/layout/auth-shell";
import { buttonVariants } from "@/components/ui/button";
import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { getSession } from "@/server/auth/session";

/**
 * Login, registration, email verification and password reset. Only
 * `/verify-email` and `/reset-password` render for a signed-in account, which
 * gets Keluar to switch accounts.
 */
export default async function AuthLayout({ children }: LayoutProps<"/">) {
	const session = await getSession();

	return (
		<AuthShell
			actions={
				session ? (
					<SignOutButton variant="on-brand" />
				) : (
					<Link href="/" className={buttonVariants({ variant: "on-brand" })}>
						Beranda publik
					</Link>
				)
			}
		>
			<div className="mx-auto w-full max-w-[452px] px-4 py-8 md:py-14">
				{children}
			</div>
		</AuthShell>
	);
}
