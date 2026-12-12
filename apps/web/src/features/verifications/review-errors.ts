import { ORPCError } from "@orpc/client";

import type { ReviewRefusal } from "./review-rules";

const REFUSAL_TEXTS: Record<ReviewRefusal, string> = {
	not_found: "Pengajuan ini tidak ada atau berada di luar cakupan Anda.",
	outdated:
		"Pengajuan ini sudah berubah sejak Anda membukanya. Periksa data dan statusnya lagi.",
	own_application:
		"Anda tidak dapat memutuskan pengajuan Anda sendiri. Minta peninjau lain.",
	already_affiliated:
		"NIM atau akun ini sudah terhubung ke alumni terverifikasi, jadi pengajuan tidak dapat disetujui.",
};

/** Why the server refused the review, or null when it failed otherwise. */
export function reviewRefusal(error: unknown): ReviewRefusal | null {
	if (!(error instanceof ORPCError)) return null;
	const { data } = error;
	if (!data || typeof data !== "object" || !("refusal" in data)) return null;
	const refusal = String(data.refusal);
	return refusal in REFUSAL_TEXTS ? (refusal as ReviewRefusal) : null;
}

/** Indonesian text for a failed review. */
export function reviewErrorText(error: unknown) {
	const refusal = reviewRefusal(error);
	if (refusal) return REFUSAL_TEXTS[refusal];
	if (error instanceof ORPCError) {
		if (error.code === "UNAUTHORIZED") {
			return "Sesi Anda sudah berakhir. Masuk lagi untuk melanjutkan.";
		}
		if (error.code === "FORBIDDEN") {
			return "Akun Anda tidak memiliki izin untuk meninjau pengajuan.";
		}
	}
	return "Perubahan belum dapat dipastikan tersimpan. Muat ulang halaman sebelum mencoba lagi.";
}
