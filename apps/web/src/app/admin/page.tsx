import type { Metadata } from "next";

import { Panel, PanelContent } from "@/components/ui/panel";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "Ringkasan" };

// Placeholder until the admin dashboard ships (#66).
export default async function AdminHomePage() {
	const { access } = await requireAdmin("/admin");
	const scope = access.adminRoles[0]?.scopeName;

	return (
		<>
			<h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]">
				Ringkasan pengelola
			</h1>
			{scope ? (
				<p className="text-muted-foreground mt-1 text-[13px] leading-5">
					Cakupan: {scope}
				</p>
			) : null}
			<Panel className="mt-5">
				<PanelContent>
					<p>
						Panel pengelola sedang disiapkan. Antrean verifikasi, data alumni,
						dan alat moderasi akan muncul di sini.
					</p>
				</PanelContent>
			</Panel>
		</>
	);
}
