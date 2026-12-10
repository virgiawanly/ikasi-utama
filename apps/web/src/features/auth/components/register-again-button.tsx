"use client";

import { Button } from "@/components/ui/button";

import { useSignOut } from "../use-sign-out";

/** Signs out of an unverified account and opens the registration form. */
export function RegisterAgainButton() {
	const { signOut, pending } = useSignOut("/register");

	return (
		<Button variant="link" onClick={signOut} disabled={pending}>
			{pending ? "Memproses…" : "Daftar ulang"}
		</Button>
	);
}
