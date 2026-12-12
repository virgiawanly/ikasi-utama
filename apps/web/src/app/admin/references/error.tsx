"use client";

import { WarningCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect } from "react";

import { adminTitleClass } from "@/components/layout/admin-page";
import { Button } from "@/components/ui/button";
import { Panel, PanelContent } from "@/components/ui/panel";

export default function ReferencesError({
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
		<Panel>
			<PanelContent>
				<h1 className={adminTitleClass}>Data belum dapat dimuat</h1>
				<p
					role="alert"
					className="bg-danger-surface text-destructive mt-3 flex gap-3 rounded-md px-4 py-3 text-sm"
				>
					<WarningCircleIcon aria-hidden="true" className="size-5 shrink-0" />
					<span>Periksa koneksi Anda, lalu coba lagi.</span>
				</p>
				<Button className="mt-5" onClick={() => retry()}>
					Coba lagi
				</Button>
			</PanelContent>
		</Panel>
	);
}
