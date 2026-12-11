"use client";

import { revalidateLogic, useForm } from "@tanstack/react-form";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import z from "zod";

import { Button, buttonVariants } from "@/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
} from "@/components/ui/field";
import { Label, LabelHint } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/account-rules";
import { authClient } from "@/lib/auth-client";
import { errorText } from "@/lib/form-errors";

import { retryAfterSeconds, waitText } from "../form-errors";
import { authTitleClass } from "./auth-title";
import { ResetLinkUnusable } from "./reset-link-unusable";

const resetSchema = z
	.object({
		password: z
			.string()
			.min(
				PASSWORD_MIN_LENGTH,
				`Gunakan paling sedikit ${PASSWORD_MIN_LENGTH} karakter.`,
			)
			.max(
				PASSWORD_MAX_LENGTH,
				`Gunakan paling banyak ${PASSWORD_MAX_LENGTH} karakter.`,
			),
		confirmPassword: z.string().min(1, "Ulangi kata sandi baru Anda."),
	})
	.refine((value) => value.confirmPassword === value.password, {
		path: ["confirmPassword"],
		message: "Ulangi kata sandi yang sama persis.",
	});

const FAILED =
	"Kata sandi belum dapat disimpan. Periksa koneksi Anda, lalu coba lagi.";
// The form already checks the length, so another 400 means the rules drifted
// apart.
const REJECTED =
	"Kata sandi belum dapat diproses. Periksa isian Anda, lalu coba lagi.";

type State = "form" | "done" | "unusable";

/**
 * Sets a new password with the token from a reset link. Better Auth signs
 * every session of the account out afterwards, so the person signs in again.
 */
export function ResetPasswordForm({
	token,
	email,
}: {
	token: string;
	email: string;
}) {
	const [state, setState] = useState<State>("form");

	if (state === "unusable") return <ResetLinkUnusable />;
	if (state === "done") return <PasswordUpdated />;
	return (
		<NewPasswordForm
			token={token}
			email={email}
			onDone={() => setState("done")}
			onUnusable={() => setState("unusable")}
		/>
	);
}

function NewPasswordForm({
	token,
	email,
	onDone,
	onUnusable,
}: {
	token: string;
	email: string;
	onDone: () => void;
	onUnusable: () => void;
}) {
	const id = useId();
	const formRef = useRef<HTMLFormElement>(null);
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [formError, setFormError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: { password: "", confirmPassword: "" },
		validationLogic: revalidateLogic(),
		validators: { onDynamic: resetSchema },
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

			let error: { status: number; code?: string } | null;
			try {
				({ error } = await authClient.resetPassword(
					{ newPassword: value.password, token },
					{
						onError: ({ response }) => {
							retryAfter = retryAfterSeconds(response);
						},
					},
				));
			} catch {
				error = { status: 0 };
			}

			if (!error) {
				onDone();
				return;
			}
			// Expired or used while the page was open.
			if (error.code === "INVALID_TOKEN" || error.code === "USER_NOT_FOUND") {
				onUnusable();
				return;
			}
			if (error.status === 429) {
				setFormError(
					`Terlalu banyak percobaan. Coba lagi dalam ${waitText(retryAfter)}.`,
				);
				return;
			}
			setFormError(error.status === 400 ? REJECTED : FAILED);
		},
	});

	const clearFormError = () => setFormError(null);

	return (
		<>
			<h1 className={authTitleClass}>Atur ulang kata sandi</h1>
			<p className="text-muted-foreground mt-1 text-sm">
				Buat kata sandi baru untuk akun{" "}
				<span className="break-words">{email}</span>.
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
				{/* Lets password managers save the new password for this account. */}
				<input
					type="email"
					name="username"
					autoComplete="username"
					value={email}
					readOnly
					hidden
				/>
				<FieldGroup>
					<form.Field name="password">
						{(field) => {
							const error = errorText(field.state.meta.errors);
							const hintId = `${id}-password-hint`;
							const errorId = `${id}-password-error`;
							return (
								<Field>
									<Label htmlFor={`${id}-password`}>
										Kata sandi baru <LabelHint>(wajib)</LabelHint>
									</Label>
									<PasswordInput
										id={`${id}-password`}
										name={field.name}
										autoComplete="new-password"
										maxLength={PASSWORD_MAX_LENGTH}
										required
										visible={showPassword}
										onVisibleChange={setShowPassword}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => {
											clearFormError();
											field.handleChange(event.target.value);
										}}
										aria-invalid={error ? true : undefined}
										aria-describedby={error ? `${hintId} ${errorId}` : hintId}
									/>
									<FieldDescription id={hintId}>
										Paling sedikit {PASSWORD_MIN_LENGTH} karakter.
									</FieldDescription>
									<FieldError id={errorId}>{error}</FieldError>
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="confirmPassword">
						{(field) => {
							const error = errorText(field.state.meta.errors);
							const errorId = `${id}-confirm-error`;
							return (
								<Field>
									<Label htmlFor={`${id}-confirm`}>
										Ulangi kata sandi baru <LabelHint>(wajib)</LabelHint>
									</Label>
									<PasswordInput
										id={`${id}-confirm`}
										name={field.name}
										autoComplete="new-password"
										maxLength={PASSWORD_MAX_LENGTH}
										required
										visible={showConfirm}
										onVisibleChange={setShowConfirm}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => {
											clearFormError();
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
								{submitting ? "Menyimpan…" : "Simpan kata sandi"}
							</Button>
						)}
					</form.Subscribe>
				</FieldGroup>
			</form>
		</>
	);
}

function PasswordUpdated() {
	const headingRef = useRef<HTMLHeadingElement>(null);

	// The form this replaced had focus; move it to the new heading.
	useEffect(() => {
		headingRef.current?.focus();
	}, []);

	return (
		<>
			<Image
				src="/images/illustrations/success.svg"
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
				Kata sandi diperbarui
			</h1>
			<p className="mt-2" role="status">
				Gunakan kata sandi baru saat masuk berikutnya.
			</p>
			{/* A full page load: the layout still shows the revoked session. */}
			<a href="/login" className={buttonVariants({ className: "mt-5 w-full" })}>
				Masuk
			</a>
		</>
	);
}
