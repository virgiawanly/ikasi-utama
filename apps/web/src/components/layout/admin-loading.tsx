import { Panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";

/** The `loading.tsx` of an admin section that opens on a list. */
export function AdminListLoading() {
	return (
		<div role="status" aria-label="Memuat">
			<Skeleton className="bg-border h-5 w-48" />
			<Skeleton className="bg-border mt-4 h-8 w-56" />
			<Skeleton className="bg-border mt-2 h-5 w-full max-w-md" />
			<Panel className="mt-5 space-y-4 px-4 py-5 md:px-5">
				<Skeleton className="h-11 w-full" />
				{[0, 1, 2, 3, 4, 5].map((row) => (
					<Skeleton key={row} className="h-12 w-full" />
				))}
			</Panel>
		</div>
	);
}
