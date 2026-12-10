"use client";

import { revalidateLogic, useForm } from "@tanstack/react-form";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import z from "zod";

import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label, LabelHint } from "@/components/ui/label";
import { Panel } from "@/components/ui/panel";
import { PasswordInput } from "@/components/ui/password-input";
import {
	NAME_MAX_LENGTH,
	PASSWORD_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
} from "@/lib/account-rules";
import { authClient } from "@/lib/auth-client";
import { errorText } from "@/lib/form-errors";

import { retryAfterSeconds, waitText } from "../form-errors";
import { RegistrationSteps } from "./registration-steps";
import { ResendVerification } from "./resend-verification";

const registerSchema = z
	.object({
		name: z
			.string()
			.trim()
			.min(1, "Isi nama lengkap Anda.")
			.max(NAME_MAX_LENGTH, `Nama paling banyak ${NAME_MAX_LENGTH} karakter.`),
		email: z
			.string()
			.trim()
			.min(1, "Masukkan alamat email.")
			.pipe(
				z.email("Masukkan alamat email yang valid, misalnya nama@email.com."),
			),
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
		confirmPassword: z.string().min(1, "Ulangi kata sandi Anda."),
		acceptTerms: z
			.boolean()
			.refine(Boolean, "Centang persetujuan untuk membuat akun."),
	})
	.refine((value) => value.confirmPassword === value.password, {
		path: ["confirmPassword"],
		message: "Ulangi kata sandi yang sama persis.",
	});

const FAILED =
	"Permintaan belum dapat diproses. Periksa koneksi Anda, lalu coba lagi.";
// The form already checks every field, so a 400 means the rules drifted
// apart. Nothing in it depends on whether the address is registered.
const REJECTED =
	"Data belum dapat diproses. Periksa isian Anda, lalu coba lagi.";

function signUpErrorMessage(status: number, retryAfter: number | null) {
	if (status === 429) {
		return `Terlalu banyak percobaan. Coba lagi dalam ${waitText(retryAfter)}.`;
	}
	if (status === 400 || status === 422) return REJECTED;
	return FAILED;
}

const defaultValues = {
	name: "",
	email: "",
	password: "",
	confirmPassword: "",
	acceptTerms: false,
};

/**
 * Registration (AUTH-01). Better Auth answers a registered address exactly
 * like a new one and does not sign in, so the confirmation below never says
 * whether an account was created (AUTH-05).
 */
export function RegisterForm() {
	const [sentTo, setSentTo] = useState<string | null>(null);

	return (
		<>
			<RegistrationSteps current={sentTo ? 2 : 1} />
			<Panel accent className="px-5 py-6 md:px-8 md:py-8">
				{sentTo ? (
					<CheckEmail email={sentTo} onRestart={() => setSentTo(null)} />
				) : (
					<SignUpForm onSent={setSentTo} />
				)}
			</Panel>
		</>
	);
}

function SignUpForm({ onSent }: { onSent: (email: string) => void }) {
	const id = useId();
	const formRef = useRef<HTMLFormElement>(null);
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [formError, setFormError] = useState<string | null>(null);

	const form = useForm({
		defaultValues,
		validationLogic: revalidateLogic(),
		validators: { onDynamic: registerSchema },
		onSubmitInvalid: () => {
			requestAnimationFrame(() => {
				formRef.current
					?.querySelector<HTMLElement>('[aria-invalid="true"]')
					?.focus();
			});
		},
		onSubmit: async ({ value }) => {
			setFormError(null);
			const email = value.email.trim();
			let retryAfter: number | null = null;

			let error: { status: number } | null;
			try {
				({ error } = await authClient.signUp.email(
					{
						name: value.name.trim(),
						email,
						password: value.password,
					},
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
				setFormError(signUpErrorMessage(error.status, retryAfter));
				return;
			}
			onSent(email);
		},
	});

	const clearFormError = () => setFormError(null);

	return (
		<>
			<h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]">
				Daftar sebagai alumni
			</h1>
			<p className="text-muted-foreground mt-1 text-sm">
				Untuk lulusan Sistem Informasi Universitas Widyatama. Mahasiswa aktif
				belum dapat mendaftar.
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
					<form.Field name="name">
						{(field) => {
							const error = errorText(field.state.meta.errors);
							const hintId = `${id}-name-hint`;
							const errorId = `${id}-name-error`;
							return (
								<Field>
									<Label htmlFor={`${id}-name`}>
										Nama lengkap <LabelHint>(wajib)</LabelHint>
									</Label>
									<Input
										id={`${id}-name`}
										name={field.name}
										autoComplete="name"
										maxLength={NAME_MAX_LENGTH}
										required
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
										Tulis sesuai nama pada ijazah.
									</FieldDescription>
									<FieldError id={errorId}>{error}</FieldError>
								</Field>
							);
						}}
					</form.Field>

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

					<form.Field name="password">
						{(field) => {
							const error = errorText(field.state.meta.errors);
							const hintId = `${id}-password-hint`;
							const errorId = `${id}-password-error`;
							return (
								<Field>
									<Label htmlFor={`${id}-password`}>
										Kata sandi <LabelHint>(wajib)</LabelHint>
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
										Ulangi kata sandi <LabelHint>(wajib)</LabelHint>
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

					<form.Field name="acceptTerms">
						{(field) => {
							const error = errorText(field.state.meta.errors);
							const errorId = `${id}-terms-error`;
							return (
								<div>
									<div className="flex items-start gap-3">
										<Checkbox
											id={`${id}-terms`}
											name={field.name}
											className="mt-0.5"
											checked={field.state.value}
											onCheckedChange={(checked) => {
												clearFormError();
												field.handleChange(checked);
											}}
											onBlur={field.handleBlur}
											aria-invalid={error ? true : undefined}
											aria-describedby={error ? errorId : undefined}
										/>
										<label
											htmlFor={`${id}-terms`}
											className="text-foreground text-sm"
										>
											Saya sudah membaca Ketentuan Penggunaan dan Kebijakan
											Privasi, dan menyetujuinya.
										</label>
									</div>
									{/* Plain anchors: these pages ship with #32. */}
									<p className="flex flex-wrap gap-x-5 pl-8 text-sm">
										<a
											className={buttonVariants({ variant: "link" })}
											href="/terms"
											target="_blank"
											rel="noopener"
										>
											Ketentuan (tab baru)
										</a>
										<a
											className={buttonVariants({ variant: "link" })}
											href="/privacy"
											target="_blank"
											rel="noopener"
										>
											Privasi (tab baru)
										</a>
									</p>
									<FieldError id={errorId}>{error}</FieldError>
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
						{(submitting) => (
							<Button type="submit" disabled={submitting} className="w-full">
								{submitting ? "Memproses…" : "Buat akun"}
							</Button>
						)}
					</form.Subscribe>
				</FieldGroup>
			</form>

			<p className="border-border mt-5 border-t pt-3 text-center text-sm">
				Sudah punya akun?{" "}
				<Link href="/login" className={buttonVariants({ variant: "link" })}>
					Masuk
				</Link>
			</p>
		</>
	);
}

function CheckEmail({
	email,
	onRestart,
}: {
	email: string;
	onRestart: () => void;
}) {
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
				className="text-[22px] leading-[30px] font-bold tracking-[-0.02em] focus:outline-none md:text-[26px] md:leading-[34px]"
			>
				Periksa email Anda
			</h1>
			<p className="mt-2">
				Jika alamat <strong className="break-words">{email}</strong> dapat
				didaftarkan, kami mengirim tautan verifikasi ke sana. Buka tautan itu
				untuk melanjutkan pendaftaran.
			</p>
			<p className="text-muted-foreground mt-2 text-sm">
				Belum ada? Periksa folder spam, atau kirim ulang. Tautan hanya berlaku
				untuk waktu terbatas.
			</p>

			<ResendVerification
				email={email}
				label="Kirim ulang email"
				className="mt-5"
			/>

			<p className="border-border mt-5 border-t pt-3 text-center text-sm">
				Alamat salah?{" "}
				<Button variant="link" onClick={onRestart}>
					Daftar ulang
				</Button>
			</p>
		</>
	);
}
