// Run with `pnpm email:preview`. Sends one sample of every template to the
// SMTP server in `.env`, which is MailHog in development. Refused in
// production so samples never reach real inboxes.
import { sendEmail } from "./mailer";
import {
	accountExistsTemplate,
	notificationTemplate,
	resetPasswordTemplate,
	verificationResultTemplate,
	verifyEmailTemplate,
} from "./templates";

if (process.env.NODE_ENV === "production") {
	console.error("Refusing to send sample emails in production.");
	process.exit(1);
}

const to = "preview@ikasi.test";
const base = "http://localhost:3001";

const samples = [
	verifyEmailTemplate({
		name: "Rina Kartika",
		url: `${base}/api/auth/verify-email?token=contoh-token`,
		expiresInSeconds: 3600,
	}),
	accountExistsTemplate({
		name: "Rina Kartika",
		url: `${base}/login`,
	}),
	resetPasswordTemplate({
		name: "Rina Kartika",
		url: `${base}/api/auth/reset-password/contoh-token`,
		expiresInSeconds: 3600,
	}),
	...(["approved", "needs_correction", "rejected"] as const).map((result) =>
		verificationResultTemplate({
			name: "Rina Kartika",
			result,
			programName: "Sistem Informasi",
			url: `${base}${result === "approved" ? "/app" : "/onboarding/status"}`,
		}),
	),
	notificationTemplate({
		subject: "Pengajuan kegiatan Anda disetujui",
		title: "Pengajuan kegiatan disetujui",
		paragraphs: [
			'Kegiatan "Temu Alumni Angkatan 2015" telah disetujui oleh admin program studi.',
			"Kegiatan belum terlihat oleh anggota sampai Anda menerbitkannya.",
		],
		action: { label: "Buka kegiatan", url: `${base}/app` },
		reason:
			"Anda menerima email ini karena Anda mengajukan kegiatan di IKASI UTama.",
	}),
];

for (const message of samples) {
	await sendEmail(to, message);
	console.log(`Sent: ${message.subject}`);
}
