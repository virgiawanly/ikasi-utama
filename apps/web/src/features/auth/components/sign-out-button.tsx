"use client";

import { LogOutIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function SignOutButton({ className }: { className?: string }) {
	const router = useRouter();
	const [pending, setPending] = useState(false);

	async function signOut() {
		setPending(true);
		const { error } = await authClient.signOut();
		if (error) {
			setPending(false);
			toast.error("Gagal keluar. Coba lagi.");
			return;
		}
		router.replace("/login");
		router.refresh();
	}

	return (
		<button
			type="button"
			onClick={signOut}
			disabled={pending}
			className={cn(
				"border-input bg-card text-foreground hover:bg-muted focus-visible:outline-ring active:bg-border disabled:text-muted-foreground inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm leading-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed",
				className,
			)}
		>
			<LogOutIcon className="size-4" aria-hidden="true" />
			{pending ? "Memproses…" : "Keluar"}
		</button>
	);
}
