"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type * as React from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

import { isCurrent, type NavItem } from "./nav-items";

/** Explains a destination that is not built yet (section 5). */
export function announceSoon(label: string) {
	toast(`${label} sedang disiapkan dan belum bisa dibuka.`);
}

/** The "Segera" tag on a destination that is not built yet. */
export function SoonTag({
	onBrand = false,
	className,
}: {
	onBrand?: boolean;
	className?: string;
}) {
	return (
		<span
			className={cn(
				"rounded-sm px-1.5 text-[11px] leading-4 font-medium",
				onBrand
					? "bg-white/15 text-white"
					: "bg-muted text-muted-foreground ml-auto",
				className,
			)}
		>
			Segera
		</span>
	);
}

/**
 * A link that marks the current page with `aria-current`, or a button with a
 * toast when the destination is not built yet. `children` receives whether
 * the item is current, to switch to a filled icon.
 */
export function NavLink({
	item,
	className,
	children,
	onNavigate,
}: {
	item: NavItem;
	className?: string;
	children: (current: boolean) => React.ReactNode;
	onNavigate?: () => void;
}) {
	const pathname = usePathname();

	if (!item.ready) {
		return (
			<button
				type="button"
				data-planned=""
				className={className}
				onClick={() => announceSoon(item.label)}
			>
				{children(false)}
			</button>
		);
	}

	const current = isCurrent(pathname, item.href);
	return (
		<Link
			href={item.href as Route}
			aria-current={current ? "page" : undefined}
			className={className}
			onClick={onNavigate}
		>
			{children(current)}
		</Link>
	);
}
