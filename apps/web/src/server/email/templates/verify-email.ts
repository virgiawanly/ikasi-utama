import { button, heading, linkFallback, note, paragraph } from "./components";
import { formatDuration } from "./format";
import { renderEmail } from "./layout";

type VerifyEmailInput = {
	name: string;
	url: string;
	expiresInSeconds: number;
};

export function verifyEmailTemplate({
	name,
	url,
	expiresInSeconds,
}: VerifyEmailInput) {
	return renderEmail({
		subject: "Verifikasi alamat email Anda",
		preview: "Konfirmasi alamat email ini untuk melanjutkan pendaftaran.",
		blocks: [
			heading("Verifikasi alamat email Anda"),
			paragraph(`Halo, ${name}.`),
			paragraph(
				"Pastikan alamat email ini milik Anda untuk melanjutkan pendaftaran di IKASI UTama.",
			),
			button("Verifikasi email", url),
			linkFallback(url),
			note(
				`Tautan ini berlaku selama ${formatDuration(expiresInSeconds)}. Jika Anda tidak merasa mendaftar, abaikan email ini. Akun tidak dapat dipakai tanpa verifikasi.`,
			),
		],
		reason:
			"Anda menerima email ini karena alamat ini didaftarkan di IKASI UTama.",
	});
}
