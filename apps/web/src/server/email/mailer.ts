// No `server-only` import: Better Auth loads this through its config, which
// the Better Auth CLI cannot read with it. Nodemailer is Node-only anyway.
import { createTransport, type Transporter } from "nodemailer";

import { ENV } from "@/env";

import type { EmailMessage } from "./templates/types";

let transporter: Transporter | undefined;

function getTransporter() {
	if (transporter) return transporter;

	const { SMTP_USER, SMTP_PASSWORD } = ENV;
	if (Boolean(SMTP_USER) !== Boolean(SMTP_PASSWORD)) {
		throw new Error("Set both SMTP_USER and SMTP_PASSWORD, or neither.");
	}

	transporter = createTransport({
		host: ENV.SMTP_HOST,
		port: ENV.SMTP_PORT,
		secure: ENV.SMTP_SECURE,
		// MailHog has no TLS. Anywhere else, refuse to send credentials and
		// tokens over a plain connection.
		requireTLS: ENV.NODE_ENV === "production" && !ENV.SMTP_SECURE,
		auth:
			SMTP_USER && SMTP_PASSWORD
				? { user: SMTP_USER, pass: SMTP_PASSWORD }
				: undefined,
		// Fail fast instead of holding a request open on a dead server.
		connectionTimeout: 10_000,
		greetingTimeout: 10_000,
		socketTimeout: 20_000,
	});
	return transporter;
}

/**
 * Sends one email. Throws when the SMTP server refuses it; the caller decides
 * whether that should fail the request.
 *
 * The thrown error carries only Nodemailer's error code and the SMTP response
 * code. The original message can quote the recipient address, and the body
 * may hold a sign-in token, so neither reaches the logs.
 */
export async function sendEmail(to: string, message: EmailMessage) {
	try {
		await getTransporter().sendMail({
			from: ENV.EMAIL_FROM,
			to,
			subject: message.subject,
			html: message.html,
			text: message.text,
		});
	} catch (error) {
		const { code, responseCode } = (error ?? {}) as {
			code?: string;
			responseCode?: number;
		};
		throw new Error(
			`Email "${message.subject}" was not sent (code ${code ?? "unknown"}, SMTP ${responseCode ?? "none"}).`,
		);
	}
}
