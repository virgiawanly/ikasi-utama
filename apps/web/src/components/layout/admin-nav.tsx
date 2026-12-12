"use client";

import { ListIcon } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";

import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { headerIconButtonClass, sideLinkClass } from "./header-styles";
import { adminNav } from "./nav-items";
import { NavLink, SoonTag } from "./nav-link";

/** `hidden` lists the destinations the account's roles cannot open. */
type AdminNavProps = { hidden: string[] };

function AdminNavLinks({
	hidden,
	onNavigate,
}: AdminNavProps & { onNavigate?: () => void }) {
	return adminNav.map((group, index) => (
		<div key={group.label ?? index}>
			{group.label ? (
				<p className="text-muted-foreground flex items-center px-3 pt-4 pb-1 text-xs font-semibold">
					{group.label}
				</p>
			) : null}
			{group.items
				.filter((item) => !hidden.includes(item.href))
				.map((item) => (
					<NavLink
						key={item.href}
						item={item}
						className={sideLinkClass}
						onNavigate={onNavigate}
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
		</div>
	));
}

/** Grouped sidebar from `lg` (248px), under the top bar. */
export function AdminSidebar({ hidden }: AdminNavProps) {
	return (
		<aside className="border-border bg-card hidden border-r lg:block">
			<nav
				aria-label="Navigasi pengelola"
				className="sticky top-18 max-h-[calc(100dvh-4.5rem)] overflow-y-auto p-3"
			>
				<AdminNavLinks hidden={hidden} />
			</nav>
		</aside>
	);
}

/** Below `lg` the sidebar becomes a drawer opened from the top bar. */
export function AdminDrawer({
	hidden,
	className,
}: AdminNavProps & { className?: string }) {
	const [open, setOpen] = useState(false);

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger
				className={cn(headerIconButtonClass, "-ml-2 lg:hidden", className)}
				aria-label="Buka menu pengelola"
			>
				<ListIcon aria-hidden="true" />
			</SheetTrigger>
			<SheetContent side="left">
				<SheetHeader>
					<SheetTitle>Menu pengelola</SheetTitle>
				</SheetHeader>
				<nav aria-label="Menu pengelola">
					<AdminNavLinks hidden={hidden} onNavigate={() => setOpen(false)} />
				</nav>
			</SheetContent>
		</Sheet>
	);
}
