import z from "zod";

import { NAME_MAX_LENGTH } from "@/lib/account-rules";

/** Earliest cohort and graduation year offered. */
export const FIRST_YEAR = 1990;
export const NIM_MAX_LENGTH = 20;

/** Years from this year back to `FIRST_YEAR`, newest first. */
export function yearOptions(now = new Date()) {
	const years: number[] = [];
	for (let year = now.getFullYear(); year >= FIRST_YEAR; year--) {
		years.push(year);
	}
	return years;
}

/** Drops the spaces, dots and dashes people type between NIM digits. */
export function normalizeNim(value: string) {
	return value.replace(/[\s.-]/g, "");
}

const fullName = z
	.string()
	.trim()
	.min(1, "Isi nama lengkap Anda.")
	.max(NAME_MAX_LENGTH, `Nama paling banyak ${NAME_MAX_LENGTH} karakter.`);

const nim = z
	.string()
	.transform(normalizeNim)
	.pipe(
		z
			.string()
			.min(1, "Isi NIM Anda.")
			.regex(/^\d+$/, "NIM hanya berisi angka.")
			.min(5, "NIM paling sedikit 5 angka.")
			.max(NIM_MAX_LENGTH, `NIM paling banyak ${NIM_MAX_LENGTH} angka.`),
	);

const studyProgramId = z.uuid("Pilih program studi.");

const year = (message: string) =>
	z.coerce
		.number(message)
		.int(message)
		.min(FIRST_YEAR, message)
		.refine((value) => value <= new Date().getFullYear(), message);

const entryYear = year("Pilih tahun angkatan.");
const graduationYear = year("Pilih tahun lulus.");

const yearsInOrder = <
	T extends { entryYear?: number; graduationYear?: number },
>(
	value: T,
) =>
	value.entryYear === undefined ||
	value.graduationYear === undefined ||
	value.graduationYear >= value.entryYear;

const yearsMessage = {
	path: ["graduationYear"],
	message: "Tahun lulus tidak boleh sebelum tahun angkatan.",
};

/** Every field filled in: what "Lanjut" and submission require. */
export const identitySchema = z
	.object({ fullName, nim, studyProgramId, entryYear, graduationYear })
	.refine(yearsInOrder, yearsMessage);

/** Treats an empty or whitespace-only value as not filled in. */
const optional = <T extends z.ZodType>(schema: T) =>
	z.preprocess(
		(value) =>
			typeof value === "string" && value.trim() === "" ? undefined : value,
		schema.optional(),
	);

/** A draft: any field may be empty, but what is filled in must be valid. */
export const identityDraftSchema = z
	.object({
		fullName: optional(fullName),
		nim: optional(nim),
		studyProgramId: optional(studyProgramId),
		entryYear: optional(entryYear),
		graduationYear: optional(graduationYear),
	})
	.refine(yearsInOrder, yearsMessage);

export type IdentityDraft = z.output<typeof identityDraftSchema>;

/** The form's values: everything is a string until it is parsed. */
export type IdentityFormValues = {
	fullName: string;
	nim: string;
	studyProgramId: string;
	entryYear: string;
	graduationYear: string;
};
