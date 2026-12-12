import { ORPCError } from "@orpc/client";

/** Indonesian text for a failed onboarding request. */
export function applicationErrorText(error: unknown, action: "save" | "send") {
	if (error instanceof ORPCError) {
		if (error.code === "CONFLICT") {
			return "Pengajuan Anda sudah dikirim, jadi data tidak dapat diubah selama ditinjau.";
		}
		if (error.code === "UNAUTHORIZED") {
			return "Sesi Anda sudah berakhir. Masuk lagi untuk melanjutkan.";
		}
		if (error.code === "BAD_REQUEST") {
			return action === "send"
				? "Data identitas belum lengkap. Periksa kembali, lalu kirim lagi."
				: "Data belum dapat disimpan. Lengkapi semua isian, lalu coba lagi.";
		}
	}
	return action === "send"
		? "Pengajuan belum terkirim. Periksa koneksi Anda, lalu coba lagi."
		: "Data belum tersimpan. Periksa koneksi Anda, lalu coba lagi.";
}

/** The data became locked elsewhere: the page should show the status. */
export function isLockedError(error: unknown) {
	return error instanceof ORPCError && error.code === "CONFLICT";
}
