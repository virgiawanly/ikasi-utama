import { button, heading, linkFallback, paragraph } from "./components";
import { renderEmail } from "./layout";

type Result = "approved" | "needs_correction" | "rejected";

type VerificationResultInput = {
	name: string;
	result: Result;
	/** Study program the applicant asked to be verified for. */
	programName: string;
	/** The member area when approved, the verification status otherwise. */
	url: string;
};

const CONTENT: Record<
	Result,
	{
		subject: string;
		preview: string;
		title: string;
		outcome: (programName: string) => string;
		next: string;
		action: string;
	}
> = {
	approved: {
		subject: "Pengajuan verifikasi Anda disetujui",
		preview: "Ruang anggota IKASI UTama sudah terbuka untuk akun Anda.",
		title: "Anda terverifikasi sebagai alumni",
		outcome: (programName) =>
			`Pengajuan verifikasi alumni Anda untuk Program Studi ${programName} sudah disetujui.`,
		next: "Ruang anggota sudah terbuka. Masuk dengan akun Anda untuk mulai memakainya.",
		action: "Buka ruang anggota",
	},
	needs_correction: {
		subject: "Pengajuan verifikasi Anda perlu diperbaiki",
		preview: "Baca catatan peninjau, perbaiki data, lalu kirim ulang.",
		title: "Ada data yang perlu Anda perbaiki",
		outcome: (programName) =>
			`Pengajuan verifikasi alumni Anda untuk Program Studi ${programName} sudah ditinjau, dan ada data yang perlu diperbaiki.`,
		next: "Catatan peninjau ada di halaman status verifikasi. Perbaiki data Anda, lalu kirim ulang pengajuan.",
		action: "Lihat catatan peninjau",
	},
	rejected: {
		subject: "Pengajuan verifikasi Anda tidak disetujui",
		preview: "Akses anggota tidak dibuka untuk akun Anda.",
		title: "Pengajuan tidak dapat disetujui",
		outcome: (programName) =>
			`Pengajuan verifikasi alumni Anda untuk Program Studi ${programName} sudah ditinjau dan tidak dapat disetujui. Akses anggota tidak dibuka.`,
		next: "Jika menurut Anda ada kekeliruan, hubungi pengelola melalui halaman status verifikasi.",
		action: "Lihat status verifikasi",
	},
};

/**
 * The outcome of a verification review (PRD 4.2 step 5). Leaves out the
 * reviewer's note, which may quote an NIM: the status page shows it after
 * sign-in. The internal reason is never passed in.
 */
export function verificationResultTemplate({
	name,
	result,
	programName,
	url,
}: VerificationResultInput) {
	const content = CONTENT[result];
	return renderEmail({
		subject: content.subject,
		preview: content.preview,
		blocks: [
			heading(content.title),
			paragraph(`Halo, ${name}.`),
			paragraph(content.outcome(programName)),
			paragraph(content.next),
			button(content.action, url),
			linkFallback(url),
		],
		reason:
			"Anda menerima email ini karena Anda mengajukan verifikasi alumni di IKASI UTama.",
	});
}
