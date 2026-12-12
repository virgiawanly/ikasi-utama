import "server-only";

import {
	identitySchema,
	normalizeNim,
} from "@/features/onboarding/identity-rules";
import {
	fileProblem,
	IMPORT_COLUMNS,
	IMPORT_MAX_ROWS,
	type ImportColumn,
} from "@/features/references/import-rules";
import type { ScopedProgram } from "@/server/organization/scope";

import { parseCsv } from "./csv";

/** The whole file is refused. `reason` is shown to the operator and stored. */
export class ImportRejectedError extends Error {
	constructor(readonly reason: string) {
		super("Reference import rejected.");
	}
}

type Cells = Record<ImportColumn, string>;
type FileRow = { line: number; cells: Cells; extraCells: boolean };

/** Reads the file into rows, or rejects it as a whole (ADMIN-09). */
export async function readImportFile(file: File): Promise<FileRow[]> {
	const problem = fileProblem(file);
	if (problem) throw new ImportRejectedError(problem);

	let text: string;
	try {
		// Drops a byte order mark and throws on anything that is not UTF-8.
		text = new TextDecoder("utf-8", { fatal: true }).decode(
			await file.arrayBuffer(),
		);
	} catch {
		throw new ImportRejectedError(
			"Berkas tidak bisa dibaca. Simpan sebagai CSV UTF-8.",
		);
	}

	const { rows, unclosed } = parseCsv(text);
	if (unclosed) {
		throw new ImportRejectedError("Ada tanda kutip yang tidak ditutup.");
	}

	const header = (rows[0] ?? []).map((cell) => cell.trim().toLowerCase());
	const missing = IMPORT_COLUMNS.filter((column) => !header.includes(column));
	if (missing.length > 0) {
		throw new ImportRejectedError(
			`Kolom tidak ditemukan: ${missing.join(", ")}.`,
		);
	}
	const repeated = IMPORT_COLUMNS.filter(
		(column) => header.indexOf(column) !== header.lastIndexOf(column),
	);
	if (repeated.length > 0) {
		throw new ImportRejectedError(`Kolom berulang: ${repeated.join(", ")}.`);
	}

	const filled = rows
		// Line numbers as a spreadsheet shows them, header and empty rows included.
		.map((cells, index) => ({ cells, line: index + 1 }))
		.slice(1)
		.filter(({ cells }) => cells.some((cell) => cell.trim() !== ""));
	if (filled.length === 0) {
		throw new ImportRejectedError("Berkas tidak berisi data.");
	}
	if (filled.length > IMPORT_MAX_ROWS) {
		throw new ImportRejectedError(
			"Berkas berisi lebih dari 1.000 baris. Bagi menjadi beberapa berkas.",
		);
	}

	return filled.map(({ cells, line }) => ({
		line,
		cells: Object.fromEntries(
			IMPORT_COLUMNS.map((column) => [
				column,
				cells[header.indexOf(column)] ?? "",
			]),
		) as Cells,
		// An unquoted separator inside a value shifts every cell after it.
		extraCells: cells.slice(header.length).some((cell) => cell.trim() !== ""),
	}));
}

/** A row that passed every check, ready to store. */
export type ImportRecord = {
	studyProgramId: string;
	nim: string;
	fullName: string;
	entryYear: number;
	graduationYear: number;
};

export type CheckedRow = {
	line: number;
	cells: Cells;
	/** Fixed texts without the row's contents: they are kept in the history. */
	reasons: string[];
	/** Null when there is any reason. */
	record: ImportRecord | null;
};

/**
 * Characters that make a spreadsheet run a cell as a formula, with their
 * full-width forms. Checked before and after trimming, since the trimmed value
 * is what would be stored and exported again.
 */
const FORMULA_START = /^[=+\-@\t\r\uFF1D\uFF0B\uFF0D\uFF20]/;
/** Control and invisible characters; PostgreSQL also refuses NUL in text. */
const INVISIBLE = /[\p{Cc}\p{Cf}]/u;
/** A number a spreadsheet exported as "10115042.0": the dot is no separator. */
const DECIMAL_NIM = /^\d+\.0$/;

const collapse = (value: string) => value.trim().replace(/\s+/g, " ");
const lower = (value: string) => value.toLocaleLowerCase("id");

/** Programs by name. Null marks a name that more than one program uses. */
function programsByName(programs: ScopedProgram[]) {
	const byName = new Map<string, ScopedProgram | null>();
	for (const program of programs) {
		const name = lower(collapse(program.name));
		byName.set(name, byName.has(name) ? null : program);
	}
	return byName;
}

const IDENTITY_REASONS: Record<string, string> = {
	fullName: "Nama terlalu panjang",
	nim: "NIM tidak valid",
	entryYear: "Angkatan tidak valid",
	graduationYear: "Tahun lulus tidak valid",
};

/**
 * Validates every row with the rules applicants follow, so a stored NIM has
 * the same form as the one they type. `programs` are those the operator may
 * import into.
 */
export function checkRows(
	rows: FileRow[],
	programs: ScopedProgram[],
): CheckedRow[] {
	const byName = programsByName(programs);
	const seen = new Set<string>();

	return rows.map(({ line, cells: raw, extraCells }) => {
		const reasons: string[] = [];
		const cells = Object.fromEntries(
			IMPORT_COLUMNS.map((column) => [column, collapse(raw[column])]),
		) as Cells;

		if (extraCells) reasons.push("Jumlah kolom melebihi judul kolom");
		if (
			IMPORT_COLUMNS.some(
				(column) =>
					FORMULA_START.test(raw[column]) || FORMULA_START.test(cells[column]),
			)
		) {
			reasons.push("Isi diawali karakter yang tidak diizinkan");
		}
		if (IMPORT_COLUMNS.some((column) => INVISIBLE.test(cells[column]))) {
			reasons.push("Berisi karakter tak terlihat");
		}

		const program = byName.get(lower(cells.program_studi));
		if (cells.program_studi === "") reasons.push("Program studi kosong");
		else if (program === null) {
			reasons.push("Nama program studi dipakai lebih dari satu program");
		} else if (!program) reasons.push("Program studi di luar cakupan");

		const nim = normalizeNim(cells.nim);
		if (nim === "") reasons.push("NIM kosong");
		else if (program) {
			const key = `${program.id}:${nim}`;
			if (seen.has(key)) reasons.push("NIM berulang di berkas");
			seen.add(key);
		}
		if (cells.nama === "") reasons.push("Nama kosong");

		const year = (value: string) => (/^\d{4}$/.test(value) ? value : "");
		const parsed = identitySchema.safeParse({
			fullName: cells.nama,
			nim: DECIMAL_NIM.test(cells.nim) ? "?" : cells.nim,
			// The program is judged above; any UUID lets the other rules run.
			studyProgramId: program?.id ?? "00000000-0000-4000-8000-000000000000",
			entryYear: year(cells.angkatan),
			graduationYear: year(cells.tahun_lulus),
		});
		for (const issue of parsed.error?.issues ?? []) {
			const field = String(issue.path[0]);
			if (field === "nim" && nim === "") continue;
			if (field === "fullName" && cells.nama === "") continue;
			const reason =
				issue.code === "custom" && yearsAreReversed(cells)
					? "Lulus sebelum angkatan"
					: IDENTITY_REASONS[field];
			if (reason && !reasons.includes(reason)) reasons.push(reason);
		}

		return {
			line,
			cells,
			reasons,
			record: reasons.length === 0 && parsed.success ? parsed.data : null,
		};
	});
}

/** Both years are numbers, but in the wrong order. */
function yearsAreReversed(cells: Cells) {
	return (
		/^\d{4}$/.test(cells.angkatan) &&
		/^\d{4}$/.test(cells.tahun_lulus) &&
		Number(cells.tahun_lulus) < Number(cells.angkatan)
	);
}
