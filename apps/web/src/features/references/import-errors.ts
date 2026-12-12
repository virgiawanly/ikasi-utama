import { ORPCError } from "@orpc/client";

/** Indonesian text for a failed check or import. */
export function importErrorText(error: unknown, action: "check" | "run") {
	if (error instanceof ORPCError) {
		if (error.code === "UNPROCESSABLE_CONTENT") {
			const { data } = error;
			if (data && typeof data === "object" && "reason" in data) {
				return String(data.reason);
			}
		}
		if (error.code === "PAYLOAD_TOO_LARGE") {
			return "Ukuran berkas lebih dari 1 MB.";
		}
		if (error.code === "UNAUTHORIZED") {
			return "Sesi Anda sudah berakhir. Masuk lagi untuk melanjutkan.";
		}
		if (error.code === "FORBIDDEN") {
			return "Akun Anda tidak memiliki izin untuk mengimpor data referensi.";
		}
	}
	return action === "check"
		? "Berkas belum dapat diperiksa. Periksa koneksi Anda, lalu coba lagi."
		: "Hasil impor belum diketahui. Buka riwayat impor sebelum mencoba lagi.";
}
