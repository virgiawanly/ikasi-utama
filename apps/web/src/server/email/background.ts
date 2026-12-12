import { after } from "next/server";

import { sendEmail } from "./mailer";
import type { EmailMessage } from "./templates/types";

/**
 * Sends after the response, so a slow or failing SMTP server neither delays
 * nor fails the request. The logged error carries no address or content (see
 * `sendEmail`). `after` is best-effort; move sending to a job queue if lost
 * emails become a problem.
 */
export function sendEmailInBackground(to: string, message: EmailMessage) {
	after(() =>
		sendEmail(to, message).catch((error: unknown) => {
			console.error(error instanceof Error ? error.message : error);
		}),
	);
}
