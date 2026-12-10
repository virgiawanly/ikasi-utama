"use client";

import {
	GearIcon,
	GlobeIcon,
	SignOutIcon,
	SquaresFourIcon,
	UserIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Route } from "next";
import Link from "next/link";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSignOut } from "@/features/auth/use-sign-out";

import { headerIconButtonClass } from "./header-styles";
import { announceSoon, SoonTag } from "./nav-link";

export type AccountSummary = {
	name: string;
	/** "Alumni terverifikasi", "Admin program studi", … */
	statusLabel: string;
};

function initials(name: string) {
	const words = name.trim().split(/\s+/);
	const first = words[0]?.[0] ?? "";
	const last = words.length > 1 ? (words.at(-1)?.[0] ?? "") : "";
	return `${first}${last}`.toUpperCase();
}

/**
 * Avatar button with the account menu: profile, settings, switching between
 * the member space and administration, and signing out.
 */
export function AccountMenu({
	account,
	switchTo,
}: {
	account: AccountSummary;
	/** The other area this account may open, if any. */
	switchTo?: { label: string; href: Route };
}) {
	const { signOut, pending } = useSignOut();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				className={headerIconButtonClass}
				aria-label={`Menu akun ${account.name}`}
			>
				<span
					className="text-brand-primary grid size-9 place-items-center rounded-full bg-white text-xs font-semibold"
					aria-hidden="true"
				>
					{initials(account.name)}
				</span>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				<div className="px-3 py-2">
					<p className="text-foreground text-sm font-semibold">
						{account.name}
					</p>
					<p className="text-muted-foreground text-[13px] leading-5">
						{account.statusLabel}
					</p>
				</div>
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={() => announceSoon("Profil saya")}>
					<UserIcon aria-hidden="true" />
					Profil saya
					<SoonTag />
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => announceSoon("Pengaturan")}>
					<GearIcon aria-hidden="true" />
					Pengaturan
					<SoonTag />
				</DropdownMenuItem>
				{switchTo ? (
					<DropdownMenuItem render={<Link href={switchTo.href} />}>
						<SquaresFourIcon aria-hidden="true" />
						{switchTo.label}
					</DropdownMenuItem>
				) : null}
				<DropdownMenuItem render={<Link href="/" />}>
					<GlobeIcon aria-hidden="true" />
					Beranda publik
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					onClick={signOut}
					disabled={pending}
					closeOnClick={false}
				>
					<SignOutIcon aria-hidden="true" />
					{pending ? "Memproses…" : "Keluar"}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
