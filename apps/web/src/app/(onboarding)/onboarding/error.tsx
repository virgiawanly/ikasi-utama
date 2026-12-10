"use client";

import { WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { pageTitleClass } from "@/features/onboarding/components/onboarding-panel";

export default function OnboardingError({
	error,
	retry,
}: {
	error: unknown;
	retry: () => void;
}) {
	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<Panel accent className="px-5 py-6 md:px-8 md:py-8">
			<h1 className={pageTitleClass}>Halaman belum dapat dimuat</h1>
			<p
				role="alert"
				className="bg-danger-surface text-destructive mt-3 flex gap-3 rounded-md px-4 py-3 text-sm"
			>
				<WarningCircleIcon aria-hidden="true" className="size-5 shrink-0" />
				<span>
					Data belum dapat dimuat. Periksa koneksi Anda, lalu coba lagi.
				</span>
			</p>
			<Button type="button" className="mt-5" onClick={() => retry()}>
				Coba lagi
			</Button>
		</Panel>
	);
}
