import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

import logo from "../../../public/images/widyatama-logo-white.png";

/**
 * The white logo on the brand surface, with an optional two-line context
 * label ("Alumni / Sistem Informasi", "Panel / pengelola").
 */
export function BrandLink({
	href,
	context,
	className,
	logoClassName = "w-28 lg:w-40",
}: {
	href: Route;
	context?: [string, string];
	className?: string;
	logoClassName?: string;
}) {
	return (
		<Link
			href={href}
			className={cn(
				"inline-flex min-h-11 shrink-0 items-center gap-3 rounded-sm text-white",
				className,
			)}
		>
			<Image
				src={logo}
				alt="IKASI Universitas Widyatama"
				className={cn("h-auto", logoClassName)}
				priority
			/>
			{context ? (
				<span className="hidden border-l border-white/25 pl-3 text-[13px] leading-4 font-semibold sm:block lg:text-[15px] lg:leading-5">
					{context[0]}
					<br />
					{context[1]}
				</span>
			) : null}
		</Link>
	);
}
