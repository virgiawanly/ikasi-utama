"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

/** Ends the session on the server, then opens `to` (the login page). */
export function useSignOut(to: Route = "/login") {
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
		router.replace(to);
		router.refresh();
	}

	return { signOut, pending };
}
