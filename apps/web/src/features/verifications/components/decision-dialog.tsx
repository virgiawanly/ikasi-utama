"use client";

import { useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import {
	DECISIONS,
	type Decision,
	REVIEW_TEXT_MAX_LENGTH,
} from "../review-rules";

export type DecisionInput = { decision: Decision; text: string };

type Copy = {
	option: string;
	/** One line under the name on the choice card. */
	summary: string;
	consequence: (membership: string) => string;
	label: string;
	help: string;
	/** Missing when the text may stay empty. */
	required?: string;
	submit: string;
};

const COPY: Record<Decision, Copy> = {
	approve: {
		option: "Setujui",
		summary: "Jadikan pemohon alumni terverifikasi.",
		consequence: (membership) =>
			`Akun pemohon langsung menjadi alumni terverifikasi (${membership}) dan ruang anggota terbuka. Keputusan ini tidak dapat diubah.`,
		label: "Catatan internal",
		help: "Opsional. Hanya terlihat oleh pengelola.",
		submit: "Setujui pengajuan",
	},
	requestCorrection: {
		option: "Minta perbaikan",
		summary: "Pemohon memperbaiki data, lalu mengirim ulang.",
		consequence: () => "Pemohon dapat mengubah datanya, lalu mengirim ulang.",
		label: "Catatan untuk pemohon",
		help: "Terlihat oleh pemohon. Sebutkan data yang perlu diperbaiki.",
		required: "Tulis data yang perlu diperbaiki pemohon.",
		submit: "Minta perbaikan",
	},
	reject: {
		option: "Tolak",
		summary: "Tutup pengajuan tanpa membuka akses anggota.",
		consequence: () =>
			"Pengajuan ditutup dan pemohon tidak dapat mengirim ulang. Keputusan ini tidak dapat diubah.",
		label: "Alasan penolakan",
		help: "Hanya terlihat oleh pengelola. Pemohon diberi tahu hasilnya tanpa alasan ini.",
		required: "Tulis alasan penolakan.",
		submit: "Tolak pengajuan",
	},
};

type DecisionDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	sending: boolean;
	error: string | null;
	nimTaken: boolean;
	membership: string;
	onDecide: (input: DecisionInput) => void;
	finalFocus: () => HTMLElement | null | true;
};

export function DecisionDialog({
	open,
	onOpenChange,
	finalFocus,
	...form
}: DecisionDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-115" finalFocus={finalFocus}>
				<DialogHeader>
					<DialogTitle>Keputusan verifikasi</DialogTitle>
					<DialogDescription>
						Pemohon diberi tahu hasilnya lewat email.
					</DialogDescription>
				</DialogHeader>
				{/* Mounted with each opening, so it always starts empty. */}
				<DecisionForm {...form} />
			</DialogContent>
		</Dialog>
	);
}

function DecisionForm({
	sending,
	error,
	nimTaken,
	membership,
	onDecide,
}: Omit<DecisionDialogProps, "open" | "onOpenChange" | "finalFocus">) {
	const id = useId();
	const firstChoiceRef = useRef<HTMLInputElement>(null);
	const textRef = useRef<HTMLTextAreaElement>(null);
	const [decision, setDecision] = useState<Decision | "">("");
	// Kept per decision: a reason meant for reviewers must not end up in the
	// note to the applicant when the choice changes.
	const [texts, setTexts] = useState<Partial<Record<Decision, string>>>({});
	const [decisionError, setDecisionError] = useState<string>();
	const [textError, setTextError] = useState<string>();

	// Approval is unavailable when the NIM is taken, and a disabled radio cannot
	// take focus.
	const firstEnabled = DECISIONS.find(
		(value) => !(value === "approve" && nimTaken),
	);
	const copy = decision ? COPY[decision] : null;
	const text = decision ? (texts[decision] ?? "") : "";

	const onSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (!decision || !copy) {
			setDecisionError("Pilih keputusan.");
			firstChoiceRef.current?.focus();
			return;
		}
		if (copy.required && !text.trim()) {
			setTextError(copy.required);
			textRef.current?.focus();
			return;
		}
		onDecide({ decision, text: text.trim() });
	};

	return (
		<form noValidate className="space-y-4" onSubmit={onSubmit}>
			<Field>
				<fieldset
					aria-describedby={`${id}-consequence ${id}-decision-error`}
					className="grid gap-2"
				>
					<legend className="mb-2 text-sm font-semibold">Keputusan</legend>
					{DECISIONS.map((value) => {
						const choice = COPY[value];
						const blocked = value === "approve" && nimTaken;
						return (
							<label
								key={value}
								className={cn(
									"border-input bg-card flex min-h-11 cursor-pointer items-start gap-3 rounded-md border px-4 py-3",
									"hover:bg-muted has-checked:border-primary has-checked:bg-secondary",
									"has-focus-visible:outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
									"has-disabled:hover:bg-card has-disabled:cursor-not-allowed has-disabled:opacity-50",
									decisionError && "border-destructive",
								)}
							>
								<input
									ref={value === firstEnabled ? firstChoiceRef : undefined}
									type="radio"
									name={`${id}-decision`}
									value={value}
									className="accent-primary mt-0.5 size-5 shrink-0"
									disabled={sending || blocked}
									checked={decision === value}
									onChange={() => {
										setDecision(value);
										setDecisionError(undefined);
										setTextError(undefined);
									}}
								/>
								<span className="grid gap-0.5">
									<span className="text-sm font-semibold">{choice.option}</span>
									<span className="text-muted-foreground text-[13px] leading-5">
										{blocked
											? "NIM ini sudah dipakai alumni terverifikasi."
											: choice.summary}
									</span>
								</span>
							</label>
						);
					})}
				</fieldset>
				<FieldError id={`${id}-decision-error`}>{decisionError}</FieldError>
				<FieldDescription id={`${id}-consequence`} className="empty:hidden">
					{copy?.consequence(membership)}
				</FieldDescription>
			</Field>
			<Field>
				<FieldLabel htmlFor={`${id}-text`}>
					{copy?.label ?? "Catatan atau alasan"}
				</FieldLabel>
				<Textarea
					ref={textRef}
					id={`${id}-text`}
					rows={3}
					maxLength={REVIEW_TEXT_MAX_LENGTH}
					required={copy?.required !== undefined}
					// Who reads the text depends on the decision, so it waits for one.
					disabled={sending || !decision}
					value={text}
					onChange={(event) => {
						if (!decision) return;
						setTexts({ ...texts, [decision]: event.target.value });
						setTextError(undefined);
					}}
					aria-invalid={textError ? true : undefined}
					aria-describedby={`${id}-help ${id}-text-error`}
				/>
				<FieldError id={`${id}-text-error`}>{textError}</FieldError>
				<FieldDescription id={`${id}-help`}>
					{copy
						? `${copy.help} Maksimal ${REVIEW_TEXT_MAX_LENGTH} karakter.`
						: "Pilih keputusan dulu. Siapa yang membaca teks ini bergantung pada keputusannya."}
				</FieldDescription>
			</Field>
			<p
				role="alert"
				className="bg-danger-surface text-destructive rounded-md px-4 py-3 text-sm empty:hidden"
			>
				{error}
			</p>
			<DialogFooter>
				<DialogClose render={<Button variant="outline" disabled={sending} />}>
					Batal
				</DialogClose>
				<Button
					type="submit"
					variant={decision === "reject" ? "destructive" : "default"}
					disabled={sending}
				>
					{sending ? "Menyimpan…" : (copy?.submit ?? "Terapkan keputusan")}
				</Button>
			</DialogFooter>
		</form>
	);
}
