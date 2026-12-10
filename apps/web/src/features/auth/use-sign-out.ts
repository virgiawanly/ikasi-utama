"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

/** Ends the session on the server, then returns to the login page. */
export function useSignOut() {
	const router = useRouter();
	const [pending, setPending] = useState(false);

	async function signOut() {
		setPending(true);
		try {
			const { error } = await authClient.signOut();
			if (error) throw error;
		} catch {
			setPending(false);
			toast.error("Gagal keluar. Coba lagi.");
			return;
		}
		router.replace("/login");
		router.refresh();
	}

	return { signOut, pending };
}
