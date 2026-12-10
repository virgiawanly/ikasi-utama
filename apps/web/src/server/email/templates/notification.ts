import {
	type Block,
	button,
	heading,
	linkFallback,
	paragraph,
} from "./components";
import { renderEmail } from "./layout";

type NotificationInput = {
	subject: string;
	title: string;
	/** Paragraphs of plain text. Never include content the recipient may not see (NOTIF-04). */
	paragraphs: [string, ...string[]];
	action?: { label: string; url: string };
	/** Why this person received it, e.g. the notification setting that sent it. */
	reason: string;
};

/** A general notice: a title, a few paragraphs and an optional action. */
export function notificationTemplate({
	subject,
	title,
	paragraphs,
	action,
	reason,
}: NotificationInput) {
	const blocks: Block[] = [heading(title), ...paragraphs.map(paragraph)];
	if (action) {
		blocks.push(button(action.label, action.url), linkFallback(action.url));
	}

	return renderEmail({ subject, preview: paragraphs[0], blocks, reason });
}
