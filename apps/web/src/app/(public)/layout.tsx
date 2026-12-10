import Image from "next/image";
import Link from "next/link";

import { BrandLink } from "@/components/layout/brand-link";
import { publicFooterNav } from "@/components/layout/nav-items";
import {
	PublicFooterLink,
	PublicNavLinks,
	PublicNavMenu,
} from "@/components/layout/public-nav";
import { SkipLink } from "@/components/layout/skip-link";
import { buttonVariants } from "@/components/ui/button";

import logo from "../../../public/images/widyatama-logo-white.png";

/**
 * Public shell (DESIGN_SYSTEM.md section 4). Light only: `theme-light` keeps
 * the light tokens even when the visitor chose dark mode elsewhere, and there
 * is no theme toggle.
 *
 * The header is the solid gradient here. Running it transparent over the home
 * hero belongs to the home page (#76).
 */
export default function PublicLayout({ children }: LayoutProps<"/">) {
	return (
		<div className="theme-light bg-background flex min-h-dvh flex-col">
			<SkipLink />
			<header className="brand-gradient on-brand sticky top-0 z-40 text-white">
				<div className="mx-auto flex h-20 w-full max-w-[1200px] items-center gap-2 px-4 md:px-6 lg:grid lg:h-22 lg:grid-cols-[1fr_auto_1fr] lg:gap-4">
					<BrandLink href="/" className="lg:justify-self-start" />
					<PublicNavLinks />
					<div className="ml-auto flex items-center gap-1 sm:gap-2 lg:ml-0 lg:justify-self-end">
						<Link
							href="/login"
							className={buttonVariants({
								variant: "on-brand",
								className: "border-white/45 px-5 hover:border-white/70",
							})}
						>
							Masuk
						</Link>
						<PublicNavMenu />
					</div>
				</div>
			</header>

			<main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
				{children}
			</main>

			<footer className="brand-gradient on-brand text-white">
				<div className="mx-auto grid w-full max-w-[1200px] gap-8 px-4 py-10 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] md:px-6 md:py-14">
					<div>
						<Image src={logo} alt="" className="h-auto w-36" />
						<p className="text-header-muted mt-4 max-w-[36ch] text-sm">
							Ikatan Alumni Sistem Informasi Universitas Widyatama.
						</p>
					</div>
					{publicFooterNav.map((group) => (
						<div key={group.label}>
							<h2 className="text-sm font-semibold text-white">
								{group.label}
							</h2>
							<ul className="mt-1">
								{group.items.map((item) => (
									<li key={item.href}>
										<PublicFooterLink item={item} />
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</footer>
		</div>
	);
}
