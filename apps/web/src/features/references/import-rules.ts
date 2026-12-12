// Limits and wording of a reference import (ADMIN-09), shared by the upload
// form and the server. The server enforces all of them; the form only spares
// the operator a wasted upload.

export const IMPORT_COLUMNS = [
	"nim",
	"nama",
	"program_studi",
	"angkatan",
	"tahun_lulus",
] as const;
export type ImportColumn = (typeof IMPORT_COLUMNS)[number];

export const IMPORT_MAX_BYTES = 1024 * 1024;
export const IMPORT_MAX_ROWS = 1000;

export const TEMPLATE_FILE_NAME = "template-data-referensi.csv";

/**
 * A file to fill in: the header and example rows that pass validation, with
 * program names spelled the way the import expects them. Semicolons and the
 * byte order mark make Excel with Indonesian settings open it correctly.
 */
export function templateCsv(programNames: string[]) {
	const quote = (cell: string) =>
		/[";\r\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell;
	const rows = Array.from(
		{ length: Math.max(2, programNames.length) },
		(_, index) => [
			String(9990000001 + index),
			`Contoh Alumni ${index + 1}`,
			programNames[index % programNames.length] ?? "",
			"2017",
			"2021",
		],
	);
	const lines = [[...IMPORT_COLUMNS], ...rows].map((cells) =>
		cells.map(quote).join(";"),
	);
	return `\uFEFF${lines.join("\r\n")}\r\n`;
}

/** What to do with a row whose NIM the program already has. */
export const EXISTING_MODES = ["skip", "update"] as const;
export type ExistingMode = (typeof EXISTING_MODES)[number];

/** Why a file cannot be read at all, judged by its name and size. */
export function fileProblem(file: { name: string; size: number }) {
	if (!file.name.toLowerCase().endsWith(".csv")) {
		return "Pilih berkas berakhiran .csv.";
	}
	if (file.size > IMPORT_MAX_BYTES) return "Ukuran berkas lebih dari 1 MB.";
	return null;
}

export type ImportOutcome = "new" | "existing" | "error";

/** A row as the preview shows it. Never stored. */
export type PreviewRow = {
	line: number;
	nim: string;
	fullName: string;
	entryYear: string;
	graduationYear: string;
	outcome: ImportOutcome;
	reasons: string[];
};

export type ImportCounts = {
	rowCount: number;
	createdCount: number;
	updatedCount: number;
	skippedCount: number;
	errorCount: number;
};

/** "IMP-003" */
export function importLabel(number: number) {
	return `IMP-${String(number).padStart(3, "0")}`;
}

export function formatCount(count: number) {
	return count.toLocaleString("id-ID");
}

/** "8 data baru, 2 diperbarui, 1 dilewati, 4 bergalat." */
export function countsText(counts: Omit<ImportCounts, "rowCount">) {
	return `${formatCount(counts.createdCount)} data baru, ${formatCount(counts.updatedCount)} diperbarui, ${formatCount(counts.skippedCount)} dilewati, ${formatCount(counts.errorCount)} bergalat.`;
}
