"use client";

import { revalidateLogic, useForm } from "@tanstack/react-form";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import z from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label, LabelHint } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { errorText } from "@/lib/form-errors";

import { retryAfterSeconds, waitText } from "../form-errors";
import { authTitleClass } from "./auth-title";

const forgotSchema = z.object({
	email: z
		.string()
		.trim()
		.min(1, "Masukkan alamat email.")
		.pipe(
			z.email("Masukkan alamat email yang valid, misalnya nama@email.com."),
		),
});

const FAILED =
	"Permintaan belum dapat diproses. Periksa koneksi Anda, lalu coba lagi.";

function requestErrorMessage(status: number, retryAfter: number | null) {
	if (status === 429) {
		return `Terlalu banyak percobaan. Coba lagi dalam ${waitText(retryAfter)}.`;
	}
	return FAILED;
}

/**
 * Asks for a reset link (AUTH-01). Better Auth answers every address the same
 * way and sends after the response, so the confirmation never says whether
 * the address is registered (AUTH-05).
 */
export function ForgotPasswordForm() {
	const [sent, setSent] = useState(false);

	return sent ? (
		<CheckEmail onRestart={() => setSent(false)} />
	) : (
		<RequestForm onSent={() => setSent(true)} />
	);
}

function RequestForm({ onSent }: { onSent: () => void }) {
	const id = useId();
	const formRef = useRef<HTMLFormElement>(null);
	const [formError, setFormError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: { email: "" },
		validationLogic: revalidateLogic(),
		validators: { onDynamic: forgotSchema },
		onSubmitInvalid: () => {
			requestAnimationFrame(() => {
				formRef.current
					?.querySelector<HTMLElement>('[aria-invalid="true"]')
					?.focus();
			});
		},
		onSubmit: async ({ value }) => {
			setFormError(null);
			let retryAfter: number | null = null;

			let error: { status: number } | null;
			try {
				// The auth config replaces `redirectTo` with the reset page.
				({ error } = await authClient.requestPasswordReset(
					{ email: value.email.trim() },
					{
						onError: ({ response }) => {
							retryAfter = retryAfterSeconds(response);
						},
					},
				));
			} catch {
				error = { status: 0 };
			}

			if (error) {
				setFormError(requestErrorMessage(error.status, retryAfter));
				return;
			}
			onSent();
		},
	});

	return (
		<>
			<h1 className={authTitleClass}>Lupa kata sandi</h1>
			<p className="text-muted-foreground mt-1 text-sm">
				Isi alamat email akun Anda. Kami akan mengirim tautan untuk membuat kata
				sandi baru.
			</p>

			<form
				ref={formRef}
				noValidate
				className="mt-6"
				onSubmit={(event) => {
					event.preventDefault();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.Field name="email">
						{(field) => {
							const error = errorText(field.state.meta.errors);
							const errorId = `${id}-email-error`;
							return (
								<Field>
									<Label htmlFor={`${id}-email`}>
										Alamat email <LabelHint>(wajib)</LabelHint>
									</Label>
									<Input
										id={`${id}-email`}
										name={field.name}
										type="email"
										inputMode="email"
										autoComplete="email"
										placeholder="nama@email.com"
										required
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => {
											setFormError(null);
											field.handleChange(event.target.value);
										}}
										aria-invalid={error ? true : undefined}
										aria-describedby={error ? errorId : undefined}
									/>
									<FieldError id={errorId}>{error}</FieldError>
								</Field>
							);
						}}
					</form.Field>

					<p
						role="alert"
						className="bg-danger-surface text-destructive rounded-md px-4 py-3 text-sm empty:hidden"
					>
						{formError}
					</p>

					<form.Subscribe selector={(state) => state.isSubmitting}>
						{(submitting) => (
							<Button type="submit" disabled={submitting} className="w-full">
								{submitting ? "Memproses…" : "Kirim tautan"}
							</Button>
						)}
					</form.Subscribe>
				</FieldGroup>
			</form>
		</>
	);
}

function CheckEmail({ onRestart }: { onRestart: () => void }) {
	const headingRef = useRef<HTMLHeadingElement>(null);

	// The form this replaced had focus; move it to the new heading.
	useEffect(() => {
		headingRef.current?.focus();
	}, []);

	return (
		<>
			<Image
				src="/images/illustrations/email-sent.svg"
				width={400}
				height={260}
				alt=""
				className="mx-auto mb-4 h-auto w-full max-w-64"
				unoptimized
			/>
			<h1
				ref={headingRef}
				tabIndex={-1}
				className={`${authTitleClass} focus:outline-none`}
			>
				Periksa email Anda
			</h1>
			<p className="mt-2" role="status">
				Jika alamat tersebut terdaftar, kami mengirim tautan untuk mengatur
				ulang kata sandi. Tautan hanya berlaku untuk waktu terbatas.
			</p>
			<Button variant="outline" className="mt-5 w-full" onClick={onRestart}>
				Gunakan alamat lain
			</Button>
		</>
	);
}
