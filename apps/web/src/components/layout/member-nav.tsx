"use client";

import {
	BellIcon,
	CaretDownIcon,
	ChatsIcon,
	DotsThreeIcon,
	GlobeIcon,
	MagnifyingGlassIcon,
	SquaresFourIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import {
	headerIconButtonClass,
	headerNavLinkClass,
	sideLinkClass,
} from "./header-styles";
import {
	isCurrent,
	memberBottomNav,
	memberMoreNav,
	memberPrimaryNav,
	memberSheetNav,
} from "./nav-items";
import { announceSoon, NavLink, SoonTag } from "./nav-link";

/** Header search for alumni. The directory page has its own search. */
export function MemberHeaderSearch() {
	const pathname = usePathname();
	if (pathname.startsWith("/app/alumni")) return null;

	return (
		<>
			<search className="relative mr-2 hidden md:block">
				<form
					aria-label="Cari alumni"
					onSubmit={(event) => {
						event.preventDefault();
						announceSoon("Direktori alumni");
					}}
				>
					<MagnifyingGlassIcon
						className="text-header-muted pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
						aria-hidden="true"
					/>
					<input
						type="search"
						name="q"
						aria-label="Cari alumni"
						placeholder="Cari alumni"
						className="placeholder:text-header-muted h-11 w-64 rounded-md border border-white/20 bg-white/10 pr-3 pl-9 text-sm text-white hover:border-white/40 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-white lg:w-80"
					/>
				</form>
			</search>
			<button
				type="button"
				className={cn(headerIconButtonClass, "max-sm:hidden md:hidden")}
				aria-label="Cari alumni"
				onClick={() => announceSoon("Direktori alumni")}
			>
				<MagnifyingGlassIcon aria-hidden="true" />
			</button>
		</>
	);
}

/** Messages and notifications, until those features ship. */
export function MemberHeaderInbox() {
	return (
		<>
			<button
				type="button"
				className={headerIconButtonClass}
				aria-label="Pesan"
				title="Pesan"
				onClick={() => announceSoon("Pesan")}
			>
				<ChatsIcon aria-hidden="true" />
			</button>
			<button
				type="button"
				className={headerIconButtonClass}
				aria-label="Notifikasi"
				title="Notifikasi"
				onClick={() => announceSoon("Notifikasi")}
			>
				<BellIcon aria-hidden="true" />
			</button>
		</>
	);
}

/** Second header row from `lg`: primary links with icons and "Lainnya". */
export function MemberNavRow() {
	const pathname = usePathname();
	const moreCurrent = memberMoreNav.some((item) =>
		isCurrent(pathname, item.href),
	);

	return (
		<nav
			aria-label="Navigasi anggota"
			className="brand-surface on-brand sticky top-0 z-30 hidden border-t border-white/12 text-white lg:block"
			data-hall="bottom"
		>
			<div className="mx-auto w-full max-w-[1200px] px-6">
				<div className="-ml-3.5 flex">
					{memberPrimaryNav.map((item) => (
						<NavLink key={item.href} item={item} className={headerNavLinkClass}>
							{(current) => (
								<>
									{item.icon ? (
										<item.icon
											weight={current ? "fill" : "regular"}
											aria-hidden="true"
										/>
									) : null}
									{item.label}
									{item.ready ? null : <SoonTag onBrand />}
								</>
							)}
						</NavLink>
					))}
					<DropdownMenu>
						<DropdownMenuTrigger
							className={headerNavLinkClass}
							aria-current={moreCurrent ? "page" : undefined}
						>
							<SquaresFourIcon aria-hidden="true" />
							Lainnya
							<CaretDownIcon className="size-4!" aria-hidden="true" />
						</DropdownMenuTrigger>
						<DropdownMenuContent>
							{memberMoreNav.map((item) =>
								item.ready ? (
									<DropdownMenuItem
										key={item.href}
										render={<Link href={item.href as Route} />}
									>
										{item.icon ? <item.icon aria-hidden="true" /> : null}
										{item.label}
									</DropdownMenuItem>
								) : (
									<DropdownMenuItem
										key={item.href}
										onClick={() => announceSoon(item.label)}
									>
										{item.icon ? <item.icon aria-hidden="true" /> : null}
										{item.label}
										<SoonTag />
									</DropdownMenuItem>
								),
							)}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
		</nav>
	);
}

const bottomLinkClass =
	"relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] leading-4 font-medium text-muted-foreground hover:bg-muted active:bg-border focus-visible:-outline-offset-2 aria-[current=page]:font-semibold aria-[current=page]:text-brand-text aria-[current=page]:shadow-[inset_0_3px_0_var(--brand-secondary)] [&_svg]:size-5";

/** Phone and tablet navigation, fixed to the bottom below `lg`. */
export function MemberBottomNav() {
	const [sheetOpen, setSheetOpen] = useState(false);

	return (
		<nav
			aria-label="Navigasi bawah anggota"
			className="border-border bg-card fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t pb-[env(safe-area-inset-bottom)] lg:hidden"
		>
			{memberBottomNav.map((item) => (
				<NavLink key={item.href} item={item} className={bottomLinkClass}>
					{(current) => (
						<>
							{item.icon ? (
								<item.icon
									weight={current ? "fill" : "regular"}
									aria-hidden="true"
								/>
							) : null}
							{item.label}
						</>
					)}
				</NavLink>
			))}
			<Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
				<SheetTrigger className={bottomLinkClass}>
					<DotsThreeIcon aria-hidden="true" />
					Lainnya
				</SheetTrigger>
				<SheetContent side="bottom">
					<SheetHeader>
						<SheetTitle>Menu lainnya</SheetTitle>
					</SheetHeader>
					{memberSheetNav.map((item) => (
						<NavLink
							key={item.href}
							item={item}
							className={sideLinkClass}
							onNavigate={() => setSheetOpen(false)}
						>
							{(current) => (
								<>
									{item.icon ? (
										<item.icon
											weight={current ? "fill" : "regular"}
											aria-hidden="true"
										/>
									) : null}
									{item.label}
									{item.ready ? null : <SoonTag />}
								</>
							)}
						</NavLink>
					))}
					<div className="border-border mt-1 border-t pt-1">
						<Link
							href="/"
							className={sideLinkClass}
							onClick={() => setSheetOpen(false)}
						>
							<GlobeIcon aria-hidden="true" />
							Beranda publik
						</Link>
					</div>
				</SheetContent>
			</Sheet>
		</nav>
	);
}
