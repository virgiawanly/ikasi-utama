import Image from "next/image";
import type * as React from "react";

/** In place of the rows of an admin list, with the spot illustration. */
export function EmptyList({
	illustration,
	title,
	text,
	children,
}: {
	illustration: "empty-list" | "empty-search";
	title: string;
	text: string;
	children?: React.ReactNode;
}) {
	return (
		<div className="px-4 py-10 text-center md:px-5">
			<Image
				src={`/images/illustrations/${illustration}.svg`}
				width={400}
				height={260}
				alt=""
				className="mx-auto mb-3 h-auto w-full max-w-56"
				unoptimized
			/>
			<p className="text-foreground text-base leading-6 font-semibold">
				{title}
			</p>
			<p className="text-muted-foreground mt-1">{text}</p>
			{children ? <div className="mt-4">{children}</div> : null}
		</div>
	);
}
