"use client";

import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import z from "zod";

import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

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

const fieldClass =
	"h-auto min-h-11 rounded-md bg-card px-3 py-2 text-sm leading-5 text-foreground hover:border-muted-foreground focus-visible:border-brand-text focus-visible:ring-2 focus-visible:ring-ring aria-invalid:ring-0 aria-invalid:focus-visible:ring-2 dark:bg-card md:text-sm";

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

			let error: { status: number } | null;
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
				if (error.status === 429) setFormError(rateLimitMessage(retryAfter));
				else if (error.status === 401 || error.status === 400)
					setFormError(INVALID_CREDENTIALS);
				else setFormError(UNEXPECTED_ERROR);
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
			className="mt-6 space-y-4"
			onSubmit={(event) => {
				event.preventDefault();
				form.handleSubmit();
			}}
		>
			<form.Field name="email">
				{(field) => {
					const error = errorText(field.state.meta.errors);
					return (
						<div>
							<label
								htmlFor={`${id}-email`}
								className="text-foreground mb-1.5 block text-[13px] leading-5 font-semibold"
							>
								Alamat email{" "}
								<span className="text-muted-foreground font-normal">
									(wajib)
								</span>
							</label>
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
								aria-describedby={error ? `${id}-email-error` : undefined}
								className={fieldClass}
							/>
							{error ? (
								<p
									id={`${id}-email-error`}
									className="text-destructive mt-1 text-sm"
								>
									{error}
								</p>
							) : null}
						</div>
					);
				}}
			</form.Field>

			<form.Field name="password">
				{(field) => {
					const error = errorText(field.state.meta.errors);
					return (
						<div>
							<label
								htmlFor={`${id}-password`}
								className="text-foreground mb-1.5 block text-[13px] leading-5 font-semibold"
							>
								Kata sandi{" "}
								<span className="text-muted-foreground font-normal">
									(wajib)
								</span>
							</label>
							<div className="relative">
								<Input
									id={`${id}-password`}
									name={field.name}
									type={showPassword ? "text" : "password"}
									autoComplete="current-password"
									required
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(event) => {
										setFormError(null);
										field.handleChange(event.target.value);
									}}
									aria-invalid={error ? true : undefined}
									aria-describedby={error ? `${id}-password-error` : undefined}
									className={cn(fieldClass, "pr-28")}
								/>
								<button
									type="button"
									aria-controls={`${id}-password`}
									aria-pressed={showPassword}
									onClick={() => setShowPassword((shown) => !shown)}
									className="text-foreground hover:bg-muted focus-visible:outline-ring active:bg-border absolute inset-y-0 right-0 inline-flex min-h-11 items-center rounded-md px-3 text-xs font-semibold transition-colors focus-visible:outline-2"
								>
									{showPassword ? "Sembunyikan" : "Tampilkan"}
								</button>
							</div>
							{error ? (
								<p
									id={`${id}-password-error`}
									className="text-destructive mt-1 text-sm"
								>
									{error}
								</p>
							) : null}
						</div>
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
						<button
							type="submit"
							disabled={busy}
							className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-ring active:bg-primary/80 disabled:bg-muted disabled:text-muted-foreground inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-sm leading-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed"
						>
							{busy ? "Memproses…" : "Masuk"}
						</button>
					);
				}}
			</form.Subscribe>
		</form>
	);
}
