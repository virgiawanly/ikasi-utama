import { CheckIcon } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/utils";

const STEPS = ["Akun", "Email", "Data alumni", "Peninjauan"] as const;

/** Progress above the registration panels (PRD 4.2). Steps start at 1. */
export function RegistrationSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
	return (
		<ol className="mb-4 grid grid-cols-4 gap-2" aria-label="Tahap pendaftaran">
			{STEPS.map((label, index) => {
				const step = index + 1;
				const done = step < current;
				const active = step === current;
				return (
					<li
						key={label}
						aria-current={active ? "step" : undefined}
						className={cn(
							"border-t-3 pt-2 text-xs leading-4",
							done && "border-brand-text text-foreground font-medium",
							active && "border-brand-secondary text-foreground font-semibold",
							!done && !active && "border-input text-muted-foreground",
						)}
					>
						{done ? (
							<>
								<CheckIcon aria-hidden="true" className="inline align-[-2px]" />{" "}
								{label}
								<span className="sr-only"> (selesai)</span>
							</>
						) : (
							`${step}. ${label}`
						)}
					</li>
				);
			})}
		</ol>
	);
}
