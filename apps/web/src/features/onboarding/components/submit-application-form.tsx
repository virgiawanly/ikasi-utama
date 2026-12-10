"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import { client } from "@/lib/orpc";

import { applicationErrorText, isLockedError } from "../application-errors";

/** The declaration that the data is true, then submission (PRD 4.2 step 2). */
export function SubmitApplicationForm() {
	const id = useId();
	const router = useRouter();
	const checkboxRef = useRef<HTMLButtonElement>(null);
	const [declared, setDeclared] = useState(false);
	const [declareError, setDeclareError] = useState<string | null>(null);
	const [formError, setFormError] = useState<string | null>(null);
	const [sending, setSending] = useState(false);

	const onSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		if (!declared) {
			setDeclareError("Centang pernyataan untuk mengirim pengajuan.");
			checkboxRef.current?.focus();
			return;
		}
		setFormError(null);
		setSending(true);
		try {
			await client.onboarding.submit({ declaration: true });
		} catch (error) {
			setFormError(applicationErrorText(error, "send"));
			setSending(false);
			if (isLockedError(error)) router.refresh();
			return;
		}
		// Stays disabled: the status page replaces this one.
		router.push("/onboarding/status");
		router.refresh();
	};

	const errorId = `${id}-declare-error`;

	return (
		<form noValidate className="mt-5 space-y-4" onSubmit={onSubmit}>
			<div>
				<div className="flex items-start gap-3">
					<Checkbox
						ref={checkboxRef}
						id={`${id}-declare`}
						name="declaration"
						className="mt-0.5"
						checked={declared}
						onCheckedChange={(checked) => {
							setDeclared(checked);
							setDeclareError(null);
							setFormError(null);
						}}
						aria-invalid={declareError ? true : undefined}
						aria-describedby={declareError ? errorId : undefined}
					/>
					<label htmlFor={`${id}-declare`} className="text-foreground text-sm">
						Saya menyatakan data di atas benar dan milik saya sendiri.
					</label>
				</div>
				<FieldError id={errorId} className="mt-1 pl-8">
					{declareError}
				</FieldError>
			</div>
			<p
				role="alert"
				className="bg-danger-surface text-destructive rounded-md px-4 py-3 text-sm empty:hidden"
			>
				{formError}
			</p>
			<Button type="submit" disabled={sending} className="w-full">
				{sending ? "Mengirim…" : "Kirim pengajuan"}
			</Button>
		</form>
	);
}
