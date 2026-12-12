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
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

import {
	DECISIONS,
	type Decision,
	REVIEW_TEXT_MAX_LENGTH,
} from "../review-rules";

export type DecisionInput = { decision: Decision; text: string };

type Copy = {
	option: string;
	consequence: (membership: string) => string;
	label: string;
	help: string;
	/** Missing when the text may stay empty. */
	required?: string;
	submit: string;
};

const COPY: Record<Decision, Copy> = {
	approve: {
		option: "Setujui pengajuan",
		consequence: (membership) =>
			`Akun pemohon langsung menjadi alumni terverifikasi (${membership}) dan ruang anggota terbuka. Keputusan ini tidak dapat diubah.`,
		label: "Catatan internal",
		help: "Opsional. Hanya terlihat oleh pengelola.",
		submit: "Setujui pengajuan",
	},
	requestCorrection: {
		option: "Minta perbaikan",
		consequence: () => "Pemohon dapat mengubah datanya, lalu mengirim ulang.",
		label: "Catatan untuk pemohon",
		help: "Terlihat oleh pemohon. Sebutkan data yang perlu diperbaiki.",
		required: "Tulis data yang perlu diperbaiki pemohon.",
		submit: "Minta perbaikan",
	},
	reject: {
		option: "Tolak pengajuan",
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
	const selectRef = useRef<HTMLSelectElement>(null);
	const textRef = useRef<HTMLTextAreaElement>(null);
	const [decision, setDecision] = useState<Decision | "">("");
	// Kept per decision: a reason meant for reviewers must not end up in the
	// note to the applicant when the choice changes.
	const [texts, setTexts] = useState<Partial<Record<Decision, string>>>({});
	const [decisionError, setDecisionError] = useState<string>();
	const [textError, setTextError] = useState<string>();

	const copy = decision ? COPY[decision] : null;
	const text = decision ? (texts[decision] ?? "") : "";

	const onSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (!decision || !copy) {
			setDecisionError("Pilih keputusan.");
			selectRef.current?.focus();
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
				<FieldLabel htmlFor={`${id}-decision`}>Keputusan</FieldLabel>
				<NativeSelect
					ref={selectRef}
					id={`${id}-decision`}
					required
					disabled={sending}
					value={decision}
					onChange={(event) => {
						setDecision(event.target.value as Decision | "");
						setDecisionError(undefined);
						setTextError(undefined);
					}}
					aria-invalid={decisionError ? true : undefined}
					aria-describedby={`${id}-consequence ${id}-decision-error`}
				>
					<option value="">Pilih keputusan</option>
					{DECISIONS.map((value) => (
						<option
							key={value}
							value={value}
							disabled={value === "approve" && nimTaken}
						>
							{COPY[value].option}
						</option>
					))}
				</NativeSelect>
				<FieldError id={`${id}-decision-error`}>{decisionError}</FieldError>
				<FieldDescription id={`${id}-consequence`} className="empty:hidden">
					{copy?.consequence(membership) ??
						(nimTaken
							? "Tidak dapat disetujui karena NIM ini sudah dipakai alumni terverifikasi."
							: null)}
				</FieldDescription>
			</Field>
			{copy ? (
				<Field>
					<FieldLabel htmlFor={`${id}-text`}>{copy.label}</FieldLabel>
					<Textarea
						ref={textRef}
						id={`${id}-text`}
						rows={3}
						maxLength={REVIEW_TEXT_MAX_LENGTH}
						required={copy.required !== undefined}
						disabled={sending}
						value={text}
						onChange={(event) => {
							setTexts({ ...texts, [decision]: event.target.value });
							setTextError(undefined);
						}}
						aria-invalid={textError ? true : undefined}
						aria-describedby={`${id}-help ${id}-text-error`}
					/>
					<FieldError id={`${id}-text-error`}>{textError}</FieldError>
					<FieldDescription id={`${id}-help`}>
						{copy.help} Maksimal {REVIEW_TEXT_MAX_LENGTH} karakter.
					</FieldDescription>
				</Field>
			) : null}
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
