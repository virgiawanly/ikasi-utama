import type { Metadata } from "next";
import Link from "next/link";
import { AccountMenu } from "@/components/layout/account-menu";
import { AdminDrawer, AdminSidebar } from "@/components/layout/admin-nav";
import { BrandLink } from "@/components/layout/brand-link";
import { adminNav } from "@/components/layout/nav-items";
import { SkipLink } from "@/components/layout/skip-link";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { rolesWith } from "@/server/auth/access";
import { accountStatusLabel } from "@/server/auth/labels";
import { MEMBER_HOME } from "@/server/auth/redirect";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = {
	title: { default: "Panel pengelola", template: "%s | Panel pengelola" },
	robots: { index: false, follow: false },
};

/**
 * Admin shell (DESIGN_SYSTEM.md section 4): a 72px top bar with the scope
 * indicator, a 248px grouped sidebar from `lg` and a drawer below it; content
 * up to 1120px, centered in the space beside the sidebar. Officers and
 * administrators share this shell.
 */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
	const { session, access } = await requireAdmin("/admin");
	const scopes = [...new Set(access.adminRoles.map((role) => role.scopeName))];
	const hidden = adminNav
		.flatMap((group) => group.items)
		.filter((item) => item.requires && !rolesWith(access, item.requires).length)
		.map((item) => item.href);

	return (
		<div className="flex min-h-dvh flex-col">
			<SkipLink />
			<header className="brand-surface on-brand sticky top-0 z-30 text-white">
				<div className="flex h-18 items-center gap-2 px-4 md:px-6">
					<AdminDrawer hidden={hidden} />
					<BrandLink
						href="/admin"
						context={["Panel", "pengelola"]}
						logoClassName="w-28 lg:w-36"
					/>
					<div className="ml-auto flex items-center gap-1 sm:gap-3">
						<p className="text-header-muted hidden text-[13px] leading-5 md:block">
							Cakupan:{" "}
							<strong className="font-semibold text-white">
								{scopes.join(", ")}
							</strong>
						</p>
						<ThemeToggle />
						{access.isMember ? (
							<Link
								href={MEMBER_HOME}
								className={buttonVariants({
									variant: "on-brand",
									className: "hidden sm:inline-flex",
								})}
							>
								Ruang anggota
							</Link>
						) : null}
						<AccountMenu
							account={{
								name: session.user.name,
								statusLabel: accountStatusLabel(access, "admin"),
							}}
							switchTo={
								access.isMember
									? { label: "Ruang anggota", href: MEMBER_HOME }
									: undefined
							}
						/>
					</div>
				</div>
			</header>

			<div className="flex-1 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
				<AdminSidebar hidden={hidden} />
				<div className="flex min-w-0 flex-col">
					<main
						id="main"
						tabIndex={-1}
						className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-6 focus:outline-none md:px-6 lg:px-8"
					>
						{children}
					</main>
					<footer className="mx-auto w-full max-w-[1120px] px-4 pb-4 md:px-6 lg:px-8">
						<p className="border-border text-muted-foreground border-t py-3 text-[13px] leading-5">
							Ikatan Alumni Sistem Informasi Universitas Widyatama
						</p>
					</footer>
				</div>
			</div>
		</div>
	);
}
