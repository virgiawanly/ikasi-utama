import "server-only";

/**
 * Reads CSV text with a comma or semicolon separator, quoted cells, doubled
 * quotes and line breaks inside quotes. The first line decides the separator.
 * `unclosed` means a quote never ends, so the last row cannot be trusted.
 */
export function parseCsv(text: string) {
	const firstLine = text.split(/\r\n|\r|\n/, 1)[0] ?? "";
	const separator =
		firstLine.split(";").length > firstLine.split(",").length ? ";" : ",";

	const rows: string[][] = [];
	let row: string[] = [];
	let cell = "";
	let quoted = false;

	const endCell = () => {
		row.push(cell);
		cell = "";
	};
	const endRow = () => {
		endCell();
		rows.push(row);
		row = [];
	};

	for (let i = 0; i < text.length; i++) {
		const char = text[i] as string;
		if (quoted) {
			if (char !== '"') cell += char;
			else if (text[i + 1] === '"') {
				cell += '"';
				i++;
			} else quoted = false;
		} else if (char === '"' && cell === "") quoted = true;
		else if (char === separator) endCell();
		else if (char === "\n" || char === "\r") {
			if (char === "\r" && text[i + 1] === "\n") i++;
			endRow();
		} else cell += char;
	}
	if (cell !== "" || row.length > 0) endRow();

	return { rows, unclosed: quoted };
}
