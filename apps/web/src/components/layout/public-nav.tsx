"use client";

import { ListIcon } from "@phosphor-icons/react/dist/ssr";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { headerIconButtonClass } from "./header-styles";
import { isCurrent, publicNav } from "./nav-items";
import { announceSoon, NavLink, SoonTag } from "./nav-link";

const publicLinkClass =
	"flex min-h-11 items-center gap-1.5 rounded-sm px-3 text-sm font-medium whitespace-nowrap text-white/85 hover:bg-white/10 hover:text-white active:bg-white/20 aria-[current=page]:font-semibold aria-[current=page]:text-[#ffb066]";

/** Centered text links from `lg`; the current one in orange, no underline. */
export function PublicNavLinks() {
	return (
		<nav aria-label="Navigasi publik" className="hidden lg:flex">
			{publicNav.map((item) => (
				<NavLink key={item.href} item={item} className={publicLinkClass}>
					{() => (
						<>
							{item.label}
							{item.ready ? null : <SoonTag onBrand />}
						</>
					)}
				</NavLink>
			))}
		</nav>
	);
}

/** Below `lg` the links move into a menu. */
export function PublicNavMenu() {
	const pathname = usePathname();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				className={`${headerIconButtonClass} lg:hidden`}
				aria-label="Menu situs"
			>
				<ListIcon aria-hidden="true" />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-56">
				{publicNav.map((item) =>
					item.ready ? (
						<DropdownMenuItem
							key={item.href}
							render={
								<Link
									href={item.href as Route}
									aria-current={
										isCurrent(pathname, item.href) ? "page" : undefined
									}
								/>
							}
							className="aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground aria-[current=page]:font-semibold"
						>
							{item.label}
						</DropdownMenuItem>
					) : (
						<DropdownMenuItem
							key={item.href}
							onClick={() => announceSoon(item.label)}
						>
							{item.label}
							<SoonTag />
						</DropdownMenuItem>
					),
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

const footerLinkClass =
	"inline-flex min-h-11 items-center gap-2 text-left text-sm text-header-muted hover:text-white";

/** A footer link, or a "Segera" button when the page is not built yet. */
export function PublicFooterLink({
	item,
}: {
	item: { label: string; href: string; ready?: boolean };
}) {
	return (
		<NavLink item={item} className={footerLinkClass}>
			{() => (
				<>
					{item.label}
					{item.ready ? null : <SoonTag onBrand />}
				</>
			)}
		</NavLink>
	);
}
