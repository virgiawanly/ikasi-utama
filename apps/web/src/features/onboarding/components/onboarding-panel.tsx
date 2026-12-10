import type * as React from "react";

import { Panel } from "@/components/ui/panel";
import { RegistrationSteps } from "@/features/auth/components/registration-steps";

export const pageTitleClass =
	"text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]";

/** The registration steps above an accented panel, as every onboarding page. */
export function OnboardingPanel({
	step,
	eyebrow,
	title,
	children,
}: {
	step: 3 | 4;
	/** "Data alumni, bagian 1 dari 3: identitas" above the title. */
	eyebrow?: string;
	title: string;
	children: React.ReactNode;
}) {
	return (
		<>
			<RegistrationSteps current={step} />
			<Panel accent className="px-5 py-6 md:px-8 md:py-8">
				{eyebrow && (
					<p className="text-muted-foreground text-[13px] leading-5">
						{eyebrow}
					</p>
				)}
				<h1 className={eyebrow ? `${pageTitleClass} mt-1` : pageTitleClass}>
					{title}
				</h1>
				{children}
			</Panel>
		</>
	);
}
