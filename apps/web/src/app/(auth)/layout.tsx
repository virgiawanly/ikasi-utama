import Link from "next/link";

import { AuthShell } from "@/components/layout/auth-shell";
import { buttonVariants } from "@/components/ui/button";

/** Signed-out pages: login now; registration and password reset later. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
	return (
		<AuthShell
			actions={
				<Link href="/" className={buttonVariants({ variant: "on-brand" })}>
					Beranda publik
				</Link>
			}
		>
			<div className="mx-auto w-full max-w-[452px] px-4 py-8 md:py-14">
				{children}
			</div>
		</AuthShell>
	);
}
