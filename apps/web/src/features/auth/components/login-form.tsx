"use client";

import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import z from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label, LabelHint } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";

const loginSchema = z.object({
	email: z
		.string()
		.trim()
		.min(1, "Masukkan alamat email.")
		.pipe(
			z.email("Masukkan alamat email yang valid, misalnya nama@email.com."),
		),
	password: z.string().min(1, "Masukkan kata sandi."),
});

// One message for an unknown email and a wrong password, so the form never
// reveals whether an address is registered (AUTH-05).
const INVALID_CREDENTIALS =
	"Email atau kata sandi salah. Periksa lalu coba lagi.";
// Shown only after the password matched, so it reveals nothing new.
const ACCOUNT_DEACTIVATED =
	"Akun ini sudah dinonaktifkan. Hubungi pengurus melalui halaman Bantuan untuk memulihkannya.";
const UNEXPECTED_ERROR =
	"Masuk gagal karena gangguan pada sistem. Coba lagi beberapa saat lagi.";

function rateLimitMessage(retryAfter: number | null) {
	const wait =
		retryAfter && retryAfter > 0 ? `${retryAfter} detik` : "beberapa saat";
	return `Terlalu banyak percobaan masuk. Coba lagi dalam ${wait}.`;
}

function errorText(errors: unknown[]) {
	const first = errors[0];
	if (typeof first === "string") return first;
	if (first && typeof first === "object" && "message" in first) {
		return String(first.message);
	}
	return undefined;
}

function signInErrorMessage(
	error: { status: number; code?: string },
	retryAfter: number | null,
) {
	if (error.status === 429) return rateLimitMessage(retryAfter);
	if (error.code === "ACCOUNT_DEACTIVATED") return ACCOUNT_DEACTIVATED;
	if (error.status === 401 || error.status === 400) return INVALID_CREDENTIALS;
	return UNEXPECTED_ERROR;
}

export function LoginForm() {
	const router = useRouter();
	const id = useId();
	const formRef = useRef<HTMLFormElement>(null);
	const [showPassword, setShowPassword] = useState(false);
	const [formError, setFormError] = useState<string | null>(null);
	// Keeps the button busy between a successful sign-in and the redirect.
	const [redirecting, setRedirecting] = useState(false);

	const form = useForm({
		defaultValues: { email: "", password: "" },
		validationLogic: revalidateLogic(),
		validators: { onDynamic: loginSchema },
		onSubmitInvalid: () => {
			// Move focus to the first field to fix once its error has rendered.
			requestAnimationFrame(() => {
				formRef.current
					?.querySelector<HTMLElement>('[aria-invalid="true"]')
					?.focus();
			});
		},
		onSubmit: async ({ value, formApi }) => {
			setFormError(null);
			let retryAfter: number | null = null;

			let error: { status: number; code?: string } | null;
			try {
				({ error } = await authClient.signIn.email(
					{ email: value.email.trim(), password: value.password },
					{
						onError: ({ response }) => {
							const header = response.headers.get("X-Retry-After");
							retryAfter = header ? Number.parseInt(header, 10) : null;
						},
					},
				));
			} catch {
				// Network failure: the request never got a response.
				error = { status: 0 };
			}

			if (error) {
				formApi.setFieldValue("password", "", { dontValidate: true });
				setShowPassword(false);
				setFormError(signInErrorMessage(error, retryAfter));
				return;
			}

			setRedirecting(true);
			// The login page reads the new session on the server and redirects to
			// the right place for the account.
			router.refresh();
		},
	});

	return (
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
									autoComplete="username"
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

				<form.Field name="password">
					{(field) => {
						const error = errorText(field.state.meta.errors);
						const errorId = `${id}-password-error`;
						return (
							<Field>
								<Label htmlFor={`${id}-password`}>
									Kata sandi <LabelHint>(wajib)</LabelHint>
								</Label>
								<PasswordInput
									id={`${id}-password`}
									name={field.name}
									autoComplete="current-password"
									required
									visible={showPassword}
									onVisibleChange={setShowPassword}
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
					{(submitting) => {
						const busy = submitting || redirecting;
						return (
							<Button type="submit" disabled={busy} className="w-full">
								{busy ? "Memproses…" : "Masuk"}
							</Button>
						);
					}}
				</form.Subscribe>
			</FieldGroup>
		</form>
	);
}
