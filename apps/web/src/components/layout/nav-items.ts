import type { Icon } from "@phosphor-icons/react";
import {
	BookmarkSimpleIcon,
	BriefcaseIcon,
	CalendarBlankIcon,
	ChartBarIcon,
	ChartLineUpIcon,
	ChatCircleTextIcon,
	ClockCounterClockwiseIcon,
	DatabaseIcon,
	FlagIcon,
	GearIcon,
	HandshakeIcon,
	HouseIcon,
	KeyIcon,
	NewspaperIcon,
	ShieldCheckIcon,
	TreeStructureIcon,
	UsersIcon,
	UsersThreeIcon,
} from "@phosphor-icons/react/dist/ssr";

import type { AdminRequirement } from "@/server/auth/access";

/**
 * A navigation destination. Pages that do not exist yet stay visible with
 * `ready: false`: they show a "Segera" tag and explain themselves in a toast
 * instead of leading to a dead link (DESIGN_SYSTEM.md section 5).
 */
export type NavItem = {
	label: string;
	href: string;
	icon?: Icon;
	ready?: boolean;
	/** Administration: what the account needs to open it. Hidden otherwise. */
	requires?: AdminRequirement;
};

export type NavGroup = { label?: string; items: NavItem[] };

// Navigation model: docs/SITEMAP.md section 4. Mark an item `ready` when its
// page ships.

export const publicNav: NavItem[] = [
	{ label: "Beranda", href: "/", ready: true },
	{ label: "Tentang Kami", href: "/about" },
	{ label: "Kegiatan", href: "/events" },
	{ label: "Lowongan", href: "/careers" },
	{ label: "Berita", href: "/news" },
];

export const publicFooterNav: NavGroup[] = [
	{
		label: "Jelajahi",
		items: [
			{ label: "Tentang Kami", href: "/about" },
			{ label: "Kegiatan", href: "/events" },
			{ label: "Lowongan", href: "/careers" },
			{ label: "Berita", href: "/news" },
		],
	},
	{
		label: "Bantuan",
		items: [
			{ label: "Kontak dan bantuan", href: "/help" },
			{ label: "Kebijakan privasi", href: "/privacy" },
			{ label: "Ketentuan penggunaan", href: "/terms" },
			{ label: "Pedoman komunitas", href: "/guidelines" },
		],
	},
	{
		label: "Akun",
		items: [
			{ label: "Masuk", href: "/login", ready: true },
			{ label: "Daftar", href: "/register", ready: true },
		],
	},
];

/** Desktop navigation row, in order. */
export const memberPrimaryNav: NavItem[] = [
	{ label: "Beranda", href: "/app", icon: HouseIcon, ready: true },
	{ label: "Alumni", href: "/app/alumni", icon: UsersIcon },
	{ label: "Karier", href: "/app/careers", icon: BriefcaseIcon },
	{ label: "Komunitas", href: "/app/communities", icon: UsersThreeIcon },
	{ label: "Kegiatan", href: "/app/events", icon: CalendarBlankIcon },
];

/** Under "Lainnya" on desktop. */
export const memberMoreNav: NavItem[] = [
	{ label: "Mentoring", href: "/app/mentorship", icon: HandshakeIcon },
	{ label: "Berita", href: "/app/news", icon: NewspaperIcon },
	{ label: "Tersimpan", href: "/app/saved", icon: BookmarkSimpleIcon },
];

/**
 * Phone bottom navigation holds four destinations and "Lainnya"; Kegiatan
 * moves into the sheet with the secondary modules.
 */
export const memberBottomNav = memberPrimaryNav.slice(0, 4);
export const memberSheetNav: NavItem[] = [
	memberPrimaryNav[4] as NavItem,
	...memberMoreNav,
];

export const adminNav: NavGroup[] = [
	{
		items: [
			{ label: "Ringkasan", href: "/admin", icon: ChartBarIcon, ready: true },
			{ label: "Analitik", href: "/admin/analytics", icon: ChartLineUpIcon },
		],
	},
	{
		label: "Keanggotaan",
		items: [
			{
				label: "Verifikasi alumni",
				href: "/admin/verifications",
				icon: ShieldCheckIcon,
				ready: true,
				requires: "verify",
			},
			{ label: "Alumni", href: "/admin/alumni", icon: UsersIcon },
			{
				label: "Data referensi",
				href: "/admin/references",
				icon: DatabaseIcon,
				ready: true,
				requires: "verify",
			},
		],
	},
	{
		label: "Aktivitas",
		items: [
			{ label: "Diskusi", href: "/admin/forum", icon: ChatCircleTextIcon },
			{
				label: "Komunitas",
				href: "/admin/communities",
				icon: UsersThreeIcon,
			},
			{ label: "Kegiatan", href: "/admin/events", icon: CalendarBlankIcon },
			{ label: "Karier", href: "/admin/careers", icon: BriefcaseIcon },
			{ label: "Mentoring", href: "/admin/mentorship", icon: HandshakeIcon },
		],
	},
	{
		label: "Konten dan tata kelola",
		items: [
			{ label: "Konten", href: "/admin/content", icon: NewspaperIcon },
			{ label: "Laporan", href: "/admin/moderation", icon: FlagIcon },
			{
				label: "Organisasi",
				href: "/admin/organization",
				icon: TreeStructureIcon,
			},
			{ label: "Hak akses", href: "/admin/access", icon: KeyIcon },
			{
				label: "Audit log",
				href: "/admin/audit-logs",
				icon: ClockCounterClockwiseIcon,
			},
			{ label: "Pengaturan", href: "/admin/settings", icon: GearIcon },
		],
	},
];

/** Exact match for area homes, prefix match for everything else. */
export function isCurrent(pathname: string, href: string) {
	if (href === "/" || href === "/app" || href === "/admin") {
		return pathname === href;
	}
	return pathname === href || pathname.startsWith(`${href}/`);
}
