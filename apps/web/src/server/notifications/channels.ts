import {
	type NotificationCategory,
	optionalNotificationCategories,
} from "@/server/db/schema";

export type Channels = { inApp: boolean; email: boolean };

type Recipient = {
	status: "active" | "suspended" | "deactivated";
	emailVerified: boolean;
};

type Preference = { inApp: boolean; email: boolean };

const NONE: Channels = { inApp: false, email: false };

function isOptional(category: NotificationCategory) {
	return (optionalNotificationCategories as readonly string[]).includes(
		category,
	);
}

/**
 * Where a notification goes (NOTIF-03, NOTIF-05, NOTIF-06).
 *
 * - A deactivated account gets nothing. A suspended one gets only the
 *   essential categories, so a member cannot be reached by activity from
 *   others while suspended.
 * - Account and security and moderation notices ignore preferences.
 * - The others follow the preference. Without one, the app is on and email is
 *   off.
 * - Email goes only to a verified address.
 */
export function channelsFor(
	category: NotificationCategory,
	recipient: Recipient,
	preference: Preference | undefined,
): Channels {
	if (recipient.status === "deactivated") return NONE;

	const optional = isOptional(category);
	if (optional && recipient.status === "suspended") return NONE;

	const wanted = optional
		? {
				inApp: preference?.inApp ?? true,
				email: preference?.email ?? false,
			}
		: { inApp: true, email: true };

	return {
		inApp: wanted.inApp,
		email: wanted.email && recipient.emailVerified,
	};
}
