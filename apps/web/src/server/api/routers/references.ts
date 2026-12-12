import { ORPCError } from "@orpc/server";
import z from "zod";

import { EXISTING_MODES } from "@/features/references/import-rules";
import { previewImport, runImport } from "@/server/references/import";
import { ImportRejectedError } from "@/server/references/import-file";

import { adminProcedure, auditActor } from "../procedures";

/** A refused file is the operator's to fix, so its reason reaches the form. */
function toOrpcError(error: unknown): never {
	if (error instanceof ImportRejectedError) {
		throw new ORPCError("UNPROCESSABLE_CONTENT", {
			message: "The file was rejected.",
			data: { reason: error.reason },
		});
	}
	throw error;
}

// Importing is never delegated to officers, who can only read (ADMIN-09).
const importProcedure = adminProcedure("program_admin", {
	action: "reference.import",
	label: "Data referensi",
	note: "Akun tidak memiliki izin untuk mengimpor. Tidak ada data yang diubah.",
});

export const referencesRouter = {
	/** Reports what an import would do. Stores nothing. */
	previewImport: importProcedure
		.input(z.object({ file: z.file() }))
		.handler(({ context, input }) =>
			previewImport(context.roles, input.file).catch(toOrpcError),
		),

	/** Checks the file again, then stores its valid rows. */
	runImport: importProcedure
		.input(z.object({ file: z.file(), onExisting: z.enum(EXISTING_MODES) }))
		.handler(({ context, input }) =>
			runImport({
				actor: auditActor(context.session.user, context.roles[0]),
				roles: context.roles,
				...input,
			}).catch(toOrpcError),
		),
};
