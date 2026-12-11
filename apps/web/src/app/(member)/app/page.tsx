import type { Metadata } from "next";

import { Panel, PanelContent } from "@/components/ui/panel";
import { requireMember } from "@/server/auth/session";

export const metadata: Metadata = { title: "Beranda" };

// Placeholder until the member dashboard ships. It gives sign-in a
// destination inside the member shell.
export default async function MemberHomePage() {
	const { session } = await requireMember("/app");

	return (
		<>
			<h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]">
				Halo, {session.user.name}
			</h1>
			<Panel className="mt-5">
				<PanelContent>
					<p>
						Ruang anggota sedang disiapkan. Diskusi, direktori alumni, kegiatan,
						dan fitur lainnya akan muncul di sini.
					</p>
				</PanelContent>
			</Panel>
		</>
	);
}
