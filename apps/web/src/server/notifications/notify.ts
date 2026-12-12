import "server-only";

import { and, eq } from "drizzle-orm";

import { maskNimsIn } from "@/lib/mask-nim";
import type { Transaction } from "@/server/db";
import {
	type NotificationData,
	type NotificationValue,
	notification,
	notificationPreference,
	user,
} from "@/server/db/schema";
import { sendEmailInBackground } from "@/server/email/background";
import type { EmailMessage } from "@/server/email/templates";

import { channelsFor } from "./channels";
import {
	type NotificationField,
	type NotificationKind,
	notificationKinds,
} from "./kinds";

const MAX_TEXT_LENGTH = 200;

type Notification<K extends NotificationKind> = {
	recipientId: string;
	kind: K;
	/** Who caused it, so the notification can name them. Null for the system. */
	actorId?: string | null;
	/** Only the facts the kind lists; the rest is dropped. */
	data?: Partial<Record<NotificationField<K>, NotificationValue>>;
	/** A path inside the app that the notification opens, such as `/app`. */
	link?: string;
	/**
	 * The email to send when the recipient's settings allow it. Build it from
	 * the same facts as `data`: it holds no content the recipient may not see
	 * (NOTIF-04).
	 */
	email?: EmailMessage;
};

/** What to do once the change that caused the notification is committed. */
export type Dispatch = {
	/** Sends the email, if any. Call it after the transaction commits. */
	sendEmail: () => void;
};

const NOTHING: Dispatch = { sendEmail: () => {} };

function toStoredData(
	kind: NotificationKind,
	data: Partial<Record<string, NotificationValue>> = {},
): NotificationData {
	const allowed: readonly string[] = notificationKinds[kind].fields;
	const stored: NotificationData = {};
	for (const [field, value] of Object.entries(data)) {
		if (value === undefined || !allowed.includes(field)) continue;
		stored[field] =
			typeof value === "string"
				? maskNimsIn(value).slice(0, MAX_TEXT_LENGTH)
				: value;
	}
	return stored;
}

function assertAppPath(link: string) {
	// `//host` and `/\host` are read by browsers as another site.
	if (!/^\/(?![/\\])/.test(link)) {
		throw new Error("A notification link must be a path inside the app.");
	}
}

/**
 * Tells one account about something that happened. Call it inside the
 * transaction that makes the change, so the notification is stored with it or
 * not at all, then call `sendEmail` on the result after the commit:
 *
 * ```ts
 * const dispatch = await db.transaction(async (tx) => {
 *   // ... the change
 *   return notify(tx, { recipientId, kind: "verification.result", ... });
 * });
 * dispatch.sendEmail();
 * ```
 *
 * The recipient's status and preferences decide whether it is stored in the
 * app and emailed (see `channelsFor`). A recipient who gets neither is not an
 * error. Nothing here throws for a missing account.
 */
export async function notify<K extends NotificationKind>(
	tx: Transaction,
	input: Notification<K>,
): Promise<Dispatch> {
	const { category } = notificationKinds[input.kind];
	if (input.link !== undefined) assertAppPath(input.link);

	const [recipient] = await tx
		.select({
			status: user.status,
			email: user.email,
			emailVerified: user.emailVerified,
		})
		.from(user)
		.where(eq(user.id, input.recipientId));
	if (!recipient) return NOTHING;

	const [preference] = await tx
		.select({
			inApp: notificationPreference.inApp,
			email: notificationPreference.email,
		})
		.from(notificationPreference)
		.where(
			and(
				eq(notificationPreference.userId, input.recipientId),
				eq(notificationPreference.category, category),
			),
		);

	const channels = channelsFor(category, recipient, preference);

	if (channels.inApp) {
		await tx.insert(notification).values({
			userId: input.recipientId,
			kind: input.kind,
			category,
			actorId: input.actorId,
			data: toStoredData(input.kind, input.data),
			link: input.link,
		});
	}

	const { email } = input;
	if (!channels.email || !email) return NOTHING;
	return { sendEmail: () => sendEmailInBackground(recipient.email, email) };
}
