"use client";

import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import type * as React from "react";
import { useId, useRef, useState } from "react";
import type z from "zod";

import { Button } from "@/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label, LabelHint } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { NAME_MAX_LENGTH } from "@/lib/account-rules";
import { errorText } from "@/lib/form-errors";
import { client } from "@/lib/orpc";

import { applicationErrorText, isLockedError } from "../application-errors";
import {
	type IdentityFormValues,
	identityDraftSchema,
	identitySchema,
	NIM_MAX_LENGTH,
} from "../identity-rules";

type Mode = "draft" | "next";

/** The first message per field, in the shape TanStack Form expects. */
function fieldErrors(issues: z.core.$ZodIssue[]) {
	const fields: Partial<Record<keyof IdentityFormValues, string>> = {};
	for (const issue of issues) {
		const name = issue.path[0] as keyof IdentityFormValues;
		fields[name] ??= issue.message;
	}
	return { fields };
}

/**
 * Identity step of the application (PRD 4.2 step 2). "Simpan draf" accepts
 * empty fields, except once the application was returned for correction;
 * "Lanjut" needs every field. Both save to the server, so the
 * draft survives another device or a closed tab.
 */
export function IdentityForm({
	defaultValues,
	programs,
	years,
	requireComplete = false,
}: {
	/** A returned application cannot go back to a partial draft. */
	requireComplete?: boolean;
	defaultValues: IdentityFormValues;
	programs: { id: string; name: string }[];
	years: number[];
}) {
	const id = useId();
	const router = useRouter();
	const formRef = useRef<HTMLFormElement>(null);
	const modeRef = useRef<Mode>("next");
	const [saved, setSaved] = useState(false);
	const [formError, setFormError] = useState<string | null>(null);

	const form = useForm({
		defaultValues,
		validationLogic: revalidateLogic(),
		validators: {
			onDynamic: ({ value }) => {
				const schema =
					modeRef.current === "draft" && !requireComplete
						? identityDraftSchema
						: identitySchema;
				const result = schema.safeParse(value);
				return result.success ? undefined : fieldErrors(result.error.issues);
			},
		},
		onSubmitInvalid: () => {
			requestAnimationFrame(() => {
				formRef.current
					?.querySelector<HTMLElement>('[aria-invalid="true"]')
					?.focus();
			});
		},
		onSubmit: async ({ value }) => {
			setFormError(null);
			setSaved(false);
			try {
				await client.onboarding.saveIdentity(value);
			} catch (error) {
				setFormError(applicationErrorText(error, "save"));
				if (isLockedError(error)) router.refresh();
				return;
			}
			if (modeRef.current === "draft") {
				setSaved(true);
			} else {
				router.push("/onboarding/evidence");
			}
		},
	});

	const submitAs = (mode: Mode) => {
		modeRef.current = mode;
		form.handleSubmit();
	};

	const onEdit = () => {
		setFormError(null);
		setSaved(false);
	};

	return (
		<form
			ref={formRef}
			noValidate
			className="mt-6"
			onSubmit={(event) => {
				event.preventDefault();
				submitAs("next");
			}}
		>
			<FieldGroup>
				<form.Field name="fullName">
					{(field) => (
						<FieldShell
							id={`${id}-name`}
							label="Nama lengkap"
							hint="Tulis sesuai nama pada ijazah."
							error={errorText(field.state.meta.errors)}
						>
							{(aria) => (
								<Input
									{...aria}
									name={field.name}
									autoComplete="name"
									maxLength={NAME_MAX_LENGTH}
									required
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(event) => {
										onEdit();
										field.handleChange(event.target.value);
									}}
								/>
							)}
						</FieldShell>
					)}
				</form.Field>

				<form.Field name="nim">
					{(field) => (
						<FieldShell
							id={`${id}-nim`}
							label="Nomor induk mahasiswa (NIM)"
							hint="Hanya dilihat peninjau yang berwenang, tidak tampil di profil."
							error={errorText(field.state.meta.errors)}
						>
							{(aria) => (
								<Input
									{...aria}
									name={field.name}
									inputMode="numeric"
									autoComplete="off"
									// Room for the spaces or dashes people type between digits.
									maxLength={NIM_MAX_LENGTH + 6}
									required
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(event) => {
										onEdit();
										field.handleChange(event.target.value);
									}}
								/>
							)}
						</FieldShell>
					)}
				</form.Field>

				<form.Field name="studyProgramId">
					{(field) => (
						<FieldShell
							id={`${id}-program`}
							label="Program studi"
							error={errorText(field.state.meta.errors)}
						>
							{(aria) => (
								<NativeSelect
									{...aria}
									name={field.name}
									required
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(event) => {
										onEdit();
										field.handleChange(event.target.value);
									}}
								>
									<option value="">Pilih</option>
									{programs.map((program) => (
										<option key={program.id} value={program.id}>
											{program.name}
										</option>
									))}
								</NativeSelect>
							)}
						</FieldShell>
					)}
				</form.Field>

				<div className="grid gap-4 sm:grid-cols-2">
					{(
						[
							["entryYear", "Angkatan (tahun masuk)"],
							["graduationYear", "Tahun lulus"],
						] as const
					).map(([name, label]) => (
						<form.Field key={name} name={name}>
							{(field) => (
								<FieldShell
									id={`${id}-${name}`}
									label={label}
									error={errorText(field.state.meta.errors)}
								>
									{(aria) => (
										<NativeSelect
											{...aria}
											name={field.name}
											required
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) => {
												onEdit();
												field.handleChange(event.target.value);
											}}
										>
											<option value="">Pilih</option>
											{years.map((year) => (
												<option key={year} value={String(year)}>
													{year}
												</option>
											))}
										</NativeSelect>
									)}
								</FieldShell>
							)}
						</form.Field>
					))}
				</div>

				<p role="status" className="text-success text-sm empty:hidden">
					{saved ? "Draf disimpan. Anda dapat melanjutkannya nanti." : null}
				</p>
				<p
					role="alert"
					className="bg-danger-surface text-destructive rounded-md px-4 py-3 text-sm empty:hidden"
				>
					{formError}
				</p>

				<form.Subscribe selector={(state) => state.isSubmitting}>
					{(submitting) => (
						<div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
							<Button
								type="button"
								variant="outline"
								disabled={submitting}
								onClick={() => submitAs("draft")}
							>
								Simpan draf
							</Button>
							<Button type="submit" disabled={submitting}>
								{submitting ? "Menyimpan…" : "Lanjut ke bukti identitas"}
							</Button>
						</div>
					)}
				</form.Subscribe>
			</FieldGroup>
		</form>
	);
}

/** Label, control, hint and error, wired together for screen readers. */
function FieldShell({
	id,
	label,
	hint,
	error,
	children,
}: {
	id: string;
	label: string;
	hint?: string;
	error: string | undefined;
	children: (aria: {
		id: string;
		"aria-invalid": true | undefined;
		"aria-describedby": string | undefined;
	}) => React.ReactNode;
}) {
	const hintId = hint ? `${id}-hint` : undefined;
	const errorId = error ? `${id}-error` : undefined;
	const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

	return (
		<Field>
			<Label htmlFor={id}>
				{label} <LabelHint>(wajib)</LabelHint>
			</Label>
			{children({
				id,
				"aria-invalid": error ? true : undefined,
				"aria-describedby": describedBy,
			})}
			{hint && <FieldDescription id={hintId}>{hint}</FieldDescription>}
			<FieldError id={errorId}>{error}</FieldError>
		</Field>
	);
}
