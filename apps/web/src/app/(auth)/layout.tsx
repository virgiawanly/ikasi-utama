import Image from "next/image";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";

import logo from "../../../public/images/widyatama-logo-white.png";

/** Auth shell (DESIGN_SYSTEM.md section 4): one branded row and a footer. */
export default function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className="flex min-h-dvh flex-col">
			<a
				href="#main"
				className="bg-card text-brand-text sr-only rounded-md px-4 py-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
			>
				Lewati ke konten utama
			</a>
			<header className="brand-surface sticky top-0 z-30 text-white">
				<div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-2 px-4 md:px-6 lg:h-22">
					<Link
						href="/"
						className="inline-flex min-h-11 shrink-0 items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
					>
						<Image
							src={logo}
							alt="IKASI Universitas Widyatama"
							className="h-auto w-28 lg:w-40"
							priority
						/>
						<span className="hidden border-l border-white/25 pl-3 text-[13px] leading-4 font-semibold sm:block lg:text-[15px] lg:leading-5">
							Alumni
							<br />
							Sistem Informasi
						</span>
					</Link>
					<nav
						aria-label="Navigasi akun"
						className="ml-auto flex items-center gap-1 sm:gap-2"
					>
						<ThemeToggle />
						<Link
							href="/"
							className="inline-flex min-h-11 items-center rounded-md border border-white/35 px-4 text-sm font-semibold transition-colors hover:border-white/60 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:bg-white/20"
						>
							Beranda publik
						</Link>
					</nav>
				</div>
			</header>

			<main
				id="main"
				tabIndex={-1}
				className="mx-auto w-full max-w-[452px] flex-1 px-4 py-8 focus:outline-none md:py-14"
			>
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
