"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import z from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label, LabelHint } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

import { retryAfterSeconds, waitText } from "../form-errors";

// Matches the client cooldown to Better Auth's limit of 3 requests a minute.
const COOLDOWN_SECONDS = 60;

const emailSchema = z
	.string()
	.min(1, "Masukkan alamat email.")
	.pipe(z.email("Masukkan alamat email yang valid, misalnya nama@email.com."));

const SENT =
	"Tautan baru sudah dikirim. Buka email yang paling akhir Anda terima.";
// Without a session the answer is the same for every address (AUTH-05).
const SENT_IF_PENDING =
	"Jika alamat itu menunggu verifikasi, tautan baru sudah dikirim ke sana. Buka email yang paling akhir Anda terima.";
const SEND_FAILED =
	"Permintaan belum dapat diproses. Periksa koneksi Anda, lalu coba lagi.";

type Result = { kind: "success" | "error"; text: string };

/**
 * Sends a new verification link. Pass `email` when it is known: the address
 * of the signed-in account, or the one just entered in the registration form.
 * Without it the visitor types the address.
 */
export function ResendVerification({
	email: knownEmail,
	signedIn = false,
	label,
	className,
}: {
	email?: string;
	/** The request carries a session, so the result can be stated plainly. */
	signedIn?: boolean;
	label: string;
	className?: string;
}) {
	const router = useRouter();
	const id = useId();
	const inputRef = useRef<HTMLInputElement>(null);
	const [email, setEmail] = useState("");
	const [emailError, setEmailError] = useState<string>();
	const [pending, setPending] = useState(false);
	const [result, setResult] = useState<Result | null>(null);
	const [cooldown, setCooldown] = useState(0);

	useEffect(() => {
		if (cooldown <= 0) return;
		const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
		return () => clearTimeout(timer);
	}, [cooldown]);

	async function send() {
		const address = knownEmail ?? email.trim();
		if (knownEmail === undefined) {
			const parsed = emailSchema.safeParse(address);
			if (!parsed.success) {
				setEmailError(parsed.error.issues[0]?.message);
				inputRef.current?.focus();
				return;
			}
		}

		setPending(true);
		setResult(null);
		let retryAfter: number | null = null;
		let error: { status: number; code?: string } | null;
		try {
			({ error } = await authClient.sendVerificationEmail(
				{ email: address },
				{
					onError: ({ response }) => {
						retryAfter = retryAfterSeconds(response);
					},
				},
			));
		} catch {
			error = { status: 0 };
		}
		setPending(false);

		if (!error) {
			setResult({ kind: "success", text: signedIn ? SENT : SENT_IF_PENDING });
			setCooldown(COOLDOWN_SECONDS);
			return;
		}
		if (error.code === "EMAIL_ALREADY_VERIFIED") {
			// Verified in another tab: the page sends the account onward.
			router.refresh();
			return;
		}
		if (error.status === 429) {
			setResult({
				kind: "error",
				text: `Terlalu banyak permintaan. Coba lagi dalam ${waitText(retryAfter)}.`,
			});
			setCooldown(retryAfter ?? COOLDOWN_SECONDS);
			return;
		}
		setResult({ kind: "error", text: SEND_FAILED });
	}

	const errorId = `${id}-email-error`;

	return (
		<form
			noValidate
			aria-busy={pending || undefined}
			className={cn("flex flex-col gap-4", className)}
			onSubmit={(event) => {
				event.preventDefault();
				send();
			}}
		>
			{knownEmail === undefined && (
				<Field>
					<Label htmlFor={`${id}-email`}>
						Alamat email <LabelHint>(wajib)</LabelHint>
					</Label>
					<Input
						ref={inputRef}
						id={`${id}-email`}
						type="email"
						inputMode="email"
						autoComplete="email"
						placeholder="nama@email.com"
						required
						value={email}
						onChange={(event) => {
							setEmailError(undefined);
							setResult(null);
							setEmail(event.target.value);
						}}
						aria-invalid={emailError ? true : undefined}
						aria-describedby={emailError ? errorId : undefined}
					/>
					<FieldError id={errorId}>{emailError}</FieldError>
				</Field>
			)}

			<p
				role="status"
				className="bg-success-surface text-success rounded-md px-4 py-3 text-sm empty:hidden"
			>
				{result?.kind === "success" ? result.text : null}
			</p>
			<p
				role="alert"
				className="bg-danger-surface text-destructive rounded-md px-4 py-3 text-sm empty:hidden"
			>
				{result?.kind === "error" ? result.text : null}
			</p>

			<Button
				type="submit"
				disabled={pending || cooldown > 0}
				className="w-full"
			>
				{pending
					? "Mengirim…"
					: cooldown > 0
						? `Kirim lagi dalam ${cooldown} detik`
						: label}
			</Button>
		</form>
	);
}
