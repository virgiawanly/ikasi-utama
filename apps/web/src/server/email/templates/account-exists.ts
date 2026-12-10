import { button, heading, linkFallback, note, paragraph } from "./components";
import { renderEmail } from "./layout";

type AccountExistsInput = {
	name: string;
	/** The login page. */
	url: string;
};

/**
 * Sent instead of a verification email when someone registers with an
 * address that already has a verified account. The registration form answers
 * the same either way, so only the owner of the inbox learns the account
 * exists (AUTH-05).
 */
export function accountExistsTemplate({ name, url }: AccountExistsInput) {
	return renderEmail({
		subject: "Alamat ini sudah punya akun IKASI UTama",
		preview: "Tidak ada akun baru yang dibuat. Masuk dengan akun yang ada.",
		blocks: [
			heading("Anda sudah punya akun"),
			paragraph(`Halo, ${name}.`),
			paragraph(
				"Ada permintaan pendaftaran di IKASI UTama dengan alamat email ini. Alamat ini sudah terdaftar, jadi tidak ada akun baru yang dibuat. Masuk dengan email dan kata sandi akun Anda.",
			),
			button("Masuk", url),
			linkFallback(url),
			note(
				"Jika Anda tidak mendaftar, abaikan email ini. Akun dan kata sandi Anda tidak berubah.",
			),
		],
		reason:
			"Anda menerima email ini karena alamat ini dipakai untuk mendaftar di IKASI UTama.",
	});
}
