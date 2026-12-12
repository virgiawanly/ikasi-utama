import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "@/components/ui/pagination";

/** The first, last and neighboring pages, with `null` where some are left out. */
function pageItems(page: number, pageCount: number) {
	const shown = [...new Set([1, page - 1, page, page + 1, pageCount])].filter(
		(number) => number >= 1 && number <= pageCount,
	);
	return shown.flatMap((number, index) =>
		index > 0 && number - (shown[index - 1] as number) > 1
			? [null, number]
			: [number],
	);
}

/** Pagination under a list. `hrefFor` keeps the current filters. */
export function PageLinks({
	page,
	pageCount,
	hrefFor,
}: {
	page: number;
	pageCount: number;
	hrefFor: (page: number) => string;
}) {
	if (pageCount <= 1) return null;
	return (
		<Pagination>
			<PaginationContent>
				{page > 1 ? (
					<PaginationItem>
						<PaginationPrevious href={hrefFor(page - 1)} />
					</PaginationItem>
				) : null}
				<PaginationItem className="text-muted-foreground px-2 text-sm sm:hidden">
					Halaman {page} dari {pageCount}
				</PaginationItem>
				{pageItems(page, pageCount).map((number, index, items) => (
					<PaginationItem
						key={number ?? `gap-after-${items[index - 1]}`}
						className="max-sm:hidden"
					>
						{number === null ? (
							<PaginationEllipsis />
						) : (
							<PaginationLink
								href={hrefFor(number)}
								isActive={number === page}
								aria-label={`Halaman ${number}`}
							>
								{number}
							</PaginationLink>
						)}
					</PaginationItem>
				))}
				{page < pageCount ? (
					<PaginationItem>
						<PaginationNext href={hrefFor(page + 1)} />
					</PaginationItem>
				) : null}
			</PaginationContent>
		</Pagination>
	);
}
