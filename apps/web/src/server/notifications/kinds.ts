import type { NotificationCategory } from "@/server/db/schema";

type NotificationKindDefinition = {
	category: NotificationCategory;
	/**
	 * The only facts stored with the notification. Short labels and codes, never
	 * content a reader might not be allowed to see: no post, comment or message
	 * text, no NIM, no reviewer note (NOTIF-04).
	 */
	fields: readonly string[];
};

/**
 * Every notification the app creates. Add the kind here together with the
 * feature that sends it. The notification center builds the wording from the
 * kind and its facts, so a kind also needs a line there.
 */
export const notificationKinds = {
	"verification.result": {
		category: "account_security",
		fields: ["result", "programName"],
	},
} as const satisfies Record<string, NotificationKindDefinition>;

export type NotificationKind = keyof typeof notificationKinds;
export type NotificationField<K extends NotificationKind> =
	(typeof notificationKinds)[K]["fields"][number];
