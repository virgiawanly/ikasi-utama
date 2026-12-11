import { Panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";

export default function OnboardingLoading() {
	return (
		<div role="status" aria-label="Memuat">
			<div className="mb-4 grid grid-cols-4 gap-2">
				{[0, 1, 2, 3].map((step) => (
					<Skeleton key={step} className="h-6" />
				))}
			</div>
			<Panel accent className="space-y-4 px-5 py-6 md:px-8 md:py-8">
				<Skeleton className="h-8 w-2/3" />
				<Skeleton className="h-5 w-full" />
				<Skeleton className="h-11 w-full" />
				<Skeleton className="h-11 w-full" />
				<Skeleton className="h-11 w-full" />
			</Panel>
		</div>
	);
}
