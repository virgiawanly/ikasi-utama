import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

/** Also shown for an application out of scope or still a draft. */
export default function VerificationNotFound() {
	return (
		<Panel className="px-4 py-10 text-center md:px-5">
			<h1 className="text-base leading-6 font-semibold">
				Pengajuan tidak ditemukan
			</h1>
			<p className="text-muted-foreground mt-1">
				Pengajuan ini tidak ada atau berada di luar cakupan Anda.
			</p>
			<Link
				href="/admin/verifications"
				className={buttonVariants({ variant: "outline", className: "mt-4" })}
			>
				Kembali ke antrean
			</Link>
		</Panel>
	);
}
