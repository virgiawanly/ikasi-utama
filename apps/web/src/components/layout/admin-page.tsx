import type { Route } from "next";
import Link from "next/link";
import type * as React from "react";

export type Crumb = { label: string; href: Route };

export const adminTitleClass =
	"text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]";

const ADMIN_ROOT: Crumb = { label: "Ringkasan", href: "/admin" };

/** The way back to the pages above, ending with the current one. */
export function AdminBreadcrumbs({
	parents = [],
	current,
}: {
	parents?: Crumb[];
	current: string;
}) {
	return (
		<nav
			aria-label="Jejak navigasi"
			className="-mt-2 flex flex-wrap items-center gap-x-2 text-sm"
		>
			{[ADMIN_ROOT, ...parents].map((crumb) => (
				<span key={crumb.href} className="contents">
					<Link
						href={crumb.href}
						className="text-brand-text hover:text-brand-text-hover inline-flex min-h-11 items-center font-semibold"
					>
						{crumb.label}
					</Link>
					<span aria-hidden="true">/</span>
				</span>
			))}
			<span className="inline-flex min-h-11 items-center" aria-current="page">
				{current}
			</span>
		</nav>
	);
}

/** Title and one sentence about the page, with its actions on the right. */
export function AdminPageHeader({
	title,
	description,
	children,
}: {
	title: string;
	description: string;
	children?: React.ReactNode;
}) {
	return (
		<div className="flex flex-wrap items-start justify-between gap-3">
			<div>
				<h1 className={adminTitleClass}>{title}</h1>
				<p className="text-muted-foreground mt-1 max-w-[68ch]">{description}</p>
			</div>
			{children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
		</div>
	);
}
