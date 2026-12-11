import type * as React from "react";

import { BrandLink } from "./brand-link";
import { SkipLink } from "./skip-link";
import { ThemeToggle } from "./theme-toggle";

/**
 * Auth and onboarding shell (DESIGN_SYSTEM.md section 4): one branded row,
 * 64px, 88px from `lg`, with no member navigation; a centered column below.
 */
export function AuthShell({
	actions,
	children,
}: {
	/** Header controls after the theme toggle. */
	actions: React.ReactNode;
	children: React.ReactNode;
}) {
	return (
		<div className="flex min-h-dvh flex-col">
			<SkipLink />
			<header className="brand-surface on-brand sticky top-0 z-30 text-white">
				<div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-2 px-4 md:px-6 lg:h-22">
					<BrandLink href="/" context={["Alumni", "Sistem Informasi"]} />
					<nav
						aria-label="Navigasi akun"
						className="ml-auto flex items-center gap-1 sm:gap-2"
					>
						<ThemeToggle />
						{actions}
					</nav>
				</div>
			</header>

			<main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
				{children}
			</main>

			<footer className="border-border bg-card border-t">
				<div className="mx-auto w-full max-w-[1200px] px-4 py-5 md:px-6">
					<p className="text-muted-foreground text-[13px] leading-5">
						Ikatan Alumni Sistem Informasi Universitas Widyatama
					</p>
				</div>
			</footer>
		</div>
	);
}
