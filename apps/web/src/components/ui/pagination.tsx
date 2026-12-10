import {
	CaretLeftIcon,
	CaretRightIcon,
	DotsThreeIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Route } from "next";
import Link from "next/link";
import type * as React from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Pagination (section 5): previous/next and page numbers. Links keep the
// current filters, so build each href from the current query string.

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
	return (
		<nav
			aria-label="Halaman"
			data-slot="pagination"
			className={cn("flex w-full justify-center", className)}
			{...props}
		/>
	);
}

function PaginationContent({
	className,
	...props
}: React.ComponentProps<"ul">) {
	return (
		<ul
			data-slot="pagination-content"
			className={cn("flex flex-wrap items-center gap-1", className)}
			{...props}
		/>
	);
}

function PaginationItem(props: React.ComponentProps<"li">) {
	return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = Omit<React.ComponentProps<typeof Link>, "href"> & {
	href: string;
	isActive?: boolean;
};

function PaginationLink({
	className,
	isActive,
	href,
	...props
}: PaginationLinkProps) {
	return (
		<Link
			href={href as Route}
			aria-current={isActive ? "page" : undefined}
			data-slot="pagination-link"
			className={cn(
				buttonVariants({
					variant: isActive ? "outline" : "ghost",
					size: "icon",
				}),
				"tabular-nums",
				isActive && "border-brand-text text-brand-text",
				className,
			)}
			{...props}
		/>
	);
}

function PaginationPrevious({
	className,
	href,
	...props
}: Omit<PaginationLinkProps, "children">) {
	return (
		<Link
			href={href as Route}
			data-slot="pagination-previous"
			className={cn(buttonVariants({ variant: "ghost" }), "pl-2.5", className)}
			{...props}
		>
			<CaretLeftIcon aria-hidden="true" />
			Sebelumnya
		</Link>
	);
}

function PaginationNext({
	className,
	href,
	...props
}: Omit<PaginationLinkProps, "children">) {
	return (
		<Link
			href={href as Route}
			data-slot="pagination-next"
			className={cn(buttonVariants({ variant: "ghost" }), "pr-2.5", className)}
			{...props}
		>
			Berikutnya
			<CaretRightIcon aria-hidden="true" />
		</Link>
	);
}

function PaginationEllipsis({
	className,
	...props
}: React.ComponentProps<"span">) {
	return (
		<span
			data-slot="pagination-ellipsis"
			className={cn(
				"text-muted-foreground grid size-11 place-items-center",
				className,
			)}
			{...props}
		>
			<DotsThreeIcon className="size-5" aria-hidden="true" />
			<span className="sr-only">Halaman lainnya</span>
		</span>
	);
}

export {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
};
