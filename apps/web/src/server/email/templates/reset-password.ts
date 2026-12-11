import { button, heading, linkFallback, note, paragraph } from "./components";
import { formatDuration } from "./format";
import { renderEmail } from "./layout";

type ResetPasswordInput = {
	name: string;
	url: string;
	expiresInSeconds: number;
};

export function resetPasswordTemplate({
	name,
	url,
	expiresInSeconds,
}: ResetPasswordInput) {
	return renderEmail({
		subject: "Atur ulang kata sandi IKASI UTama",
		preview: "Buat kata sandi baru untuk akun IKASI UTama Anda.",
		blocks: [
			heading("Atur ulang kata sandi"),
			paragraph(`Halo, ${name}.`),
			paragraph(
				"Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda. Gunakan tombol di bawah untuk membuat kata sandi baru.",
			),
			button("Atur ulang kata sandi", url),
			linkFallback(url),
			note(
				`Tautan ini berlaku selama ${formatDuration(expiresInSeconds)} dan hanya dapat dipakai sekali. Jika Anda tidak meminta ini, abaikan email ini. Kata sandi Anda tidak berubah.`,
			),
		],
		reason:
			"Anda menerima email ini karena ada permintaan atur ulang kata sandi untuk akun IKASI UTama dengan alamat ini.",
	});
}
