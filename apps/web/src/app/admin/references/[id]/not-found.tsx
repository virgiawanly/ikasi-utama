import { AdminNotFound } from "@/components/layout/admin-not-found";

/** Also shown for a record outside the operator's scope, without saying so. */
export default function ReferenceNotFound() {
	return (
		<AdminNotFound
			title="Data tidak ditemukan"
			text="Data ini tidak ada atau berada di luar cakupan Anda."
			backHref="/admin/references"
			backLabel="Kembali ke daftar"
		/>
	);
}
