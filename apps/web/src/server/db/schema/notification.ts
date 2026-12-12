import { sql } from "drizzle-orm";
import {
	boolean,
	index,
	jsonb,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

/**
 * Kinds of notification the member can switch off (NOTIF-03), as the
 * preference page lists them.
 */
export const optionalNotificationCategories = [
	"discussion_replies",
	"community_activity",
	"event_proposals",
	"event_registrations",
	"announcements",
	"mentoring",
] as const;

/** Always delivered: the member cannot switch them off (NOTIF-06). */
export const essentialNotificationCategories = [
	"account_security",
	"moderation",
] as const;

export const notificationCategories = [
	...optionalNotificationCategories,
	...essentialNotificationCategories,
] as const;
export type NotificationCategory = (typeof notificationCategories)[number];

export type NotificationValue = string | number | boolean | null;
/** Short facts a notification is worded from. Never content (NOTIF-04). */
export type NotificationData = Record<string, NotificationValue>;

/**
 * What the notification center lists (NOTIF-01, NOTIF-02). Write through
 * `server/notifications`, which keeps private content out. The row holds the
 * kind and a few facts, not a finished sentence: the wording is built when it
 * is read, and the actor's name is looked up by `actorId`.
 */
export const notification = pgTable(
	"notification",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		// A key of `notificationKinds`.
		kind: text("kind").notNull(),
		category: text("category").$type<NotificationCategory>().notNull(),
		// Who caused it. Null for the system, or once that account is deleted.
		actorId: text("actor_id").references(() => user.id, {
			onDelete: "set null",
		}),
		data: jsonb("data")
			.$type<NotificationData>()
			.default(sql`'{}'::jsonb`)
			.notNull(),
		// A path inside the app, such as `/app/events/…`.
		link: text("link"),
		readAt: timestamp("read_at", { withTimezone: true }),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("notification_user_created_idx").on(
			table.userId,
			table.createdAt.desc(),
		),
		// Serves the unread count behind the badge.
		index("notification_user_unread_idx")
			.on(table.userId)
			.where(sql`${table.readAt} is null`),
	],
);

/**
 * A member's choice per category and channel. A missing row means the
 * defaults: in the app on, email off (NOTIF-06). Rows for the essential
 * categories are ignored.
 */
export const notificationPreference = pgTable(
	"notification_preference",
	{
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		category: text("category").$type<NotificationCategory>().notNull(),
		inApp: boolean("in_app").default(true).notNull(),
		email: boolean("email").default(false).notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [primaryKey({ columns: [table.userId, table.category] })],
);
