import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

/** Also shown for a record outside the operator's scope, without saying so. */
export default function ReferenceNotFound() {
	return (
		<Panel className="px-4 py-10 text-center md:px-5">
			<h1 className="text-base leading-6 font-semibold">
				Data tidak ditemukan
			</h1>
			<p className="text-muted-foreground mt-1">
				Data ini tidak ada atau berada di luar cakupan Anda.
			</p>
			<Link
				href="/admin/references"
				className={buttonVariants({ variant: "outline", className: "mt-4" })}
			>
				Kembali ke daftar
			</Link>
		</Panel>
	);
}
