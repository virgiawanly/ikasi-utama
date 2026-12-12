import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

/**
 * A record that does not exist, or lies outside the operator's scope without
 * saying which. Uses the search illustration: nothing was found.
 */
export function AdminNotFound({
	title,
	text,
	backHref,
	backLabel,
}: {
	title: string;
	text: string;
	backHref: Route;
	backLabel: string;
}) {
	return (
		<Panel className="px-4 py-10 text-center md:px-5">
			<Image
				src="/images/illustrations/empty-search.svg"
				width={400}
				height={260}
				alt=""
				className="mx-auto mb-3 h-auto w-full max-w-56"
				unoptimized
			/>
			<h1 className="text-base leading-6 font-semibold">{title}</h1>
			<p className="text-muted-foreground mt-1">{text}</p>
			<Link
				href={backHref}
				className={buttonVariants({ variant: "outline", className: "mt-4" })}
			>
				{backLabel}
			</Link>
		</Panel>
	);
}
