import type { Metadata } from "next";

import { AccountMenu } from "@/components/layout/account-menu";
import { BrandLink } from "@/components/layout/brand-link";
import {
	MemberBottomNav,
	MemberHeaderInbox,
	MemberHeaderSearch,
	MemberNavRow,
} from "@/components/layout/member-nav";
import { SkipLink } from "@/components/layout/skip-link";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { accountStatusLabel } from "@/server/auth/labels";
import { ADMIN_HOME } from "@/server/auth/redirect";
import { requireMember } from "@/server/auth/session";

export const metadata: Metadata = {
	robots: { index: false, follow: false },
};

/**
 * Member shell (DESIGN_SYSTEM.md section 4): from `lg`, an 88px masthead and
 * a 56px sticky navigation row; below it, a sticky 64px masthead and a fixed
 * bottom navigation.
 */
export default async function MemberLayout({ children }: LayoutProps<"/app">) {
	const { session, access } = await requireMember("/app");

	return (
		<div className="flex min-h-dvh flex-col">
			<SkipLink />
			<header
				className="brand-surface on-brand relative z-40 text-white max-lg:sticky max-lg:top-0"
				data-hall="top"
			>
				<div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-2 px-4 md:px-6 lg:h-22">
					<BrandLink href="/app" context={["Alumni", "Sistem Informasi"]} />
					<div className="ml-auto flex items-center gap-1">
						<MemberHeaderSearch />
						<ThemeToggle />
						<MemberHeaderInbox />
						<AccountMenu
							account={{
								name: session.user.name,
								statusLabel: accountStatusLabel(access, "member"),
							}}
							switchTo={
								access.adminRoles.length > 0
									? { label: "Panel pengelola", href: ADMIN_HOME }
									: undefined
							}
						/>
					</div>
				</div>
			</header>
			<MemberNavRow />

			<main
				id="main"
				tabIndex={-1}
				className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-4 focus:outline-none md:px-6 md:py-6"
			>
				{children}
			</main>

			<footer className="mx-auto w-full max-w-[1200px] px-4 pb-20 md:px-6 lg:pb-4">
				<p className="border-border text-muted-foreground border-t py-3 text-[13px] leading-5">
					Ikatan Alumni Sistem Informasi Universitas Widyatama
				</p>
			</footer>

			<MemberBottomNav />
		</div>
	);
}
