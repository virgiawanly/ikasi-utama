"use client";

import { SignOutIcon } from "@phosphor-icons/react/dist/ssr";

import { Button } from "@/components/ui/button";

import { useSignOut } from "../use-sign-out";

export function SignOutButton({
	className,
	variant = "outline",
}: {
	className?: string;
	variant?: "outline" | "on-brand";
}) {
	const { signOut, pending } = useSignOut();

	return (
		<Button
			variant={variant}
			onClick={signOut}
			disabled={pending}
			className={className}
		>
			<SignOutIcon aria-hidden="true" />
			{pending ? "Memproses…" : "Keluar"}
		</Button>
	);
}
