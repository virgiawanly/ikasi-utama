import { AdminNotFound } from "@/components/layout/admin-not-found";

/** Also shown for an application out of scope or still a draft. */
export default function VerificationNotFound() {
	return (
		<AdminNotFound
			title="Pengajuan tidak ditemukan"
			text="Pengajuan ini tidak ada atau berada di luar cakupan Anda."
			backHref="/admin/verifications"
			backLabel="Kembali ke antrean"
		/>
	);
}
