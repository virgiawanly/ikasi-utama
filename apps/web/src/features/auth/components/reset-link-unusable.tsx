import { WarningIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

import { authTitleClass } from "./auth-title";

/** Expired, already used, or not a valid reset link. No illustration: bad news. */
export function ResetLinkUnusable() {
	return (
		<>
			<h1 className={authTitleClass}>Tautan tidak berlaku lagi</h1>
			<p className="bg-warning-surface text-warning mt-3 flex gap-3 rounded-md px-4 py-3 text-sm">
				<WarningIcon aria-hidden="true" className="size-5 shrink-0" />
				<span>Tautan atur ulang sudah kedaluwarsa atau pernah dipakai.</span>
			</p>
			<Link
				href="/forgot-password"
				className={buttonVariants({ className: "mt-5 w-full" })}
			>
				Minta tautan baru
			</Link>
			<p className="border-border mt-5 border-t pt-3 text-center text-sm">
				<Link href="/login" className={buttonVariants({ variant: "link" })}>
					Kembali ke halaman Masuk
				</Link>
			</p>
		</>
	);
}
