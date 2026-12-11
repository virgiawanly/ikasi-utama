import "server-only";

import { maskNim } from "@/lib/mask-nim";
import { db, type Transaction } from "@/server/db";
import {
	type AuditChange,
	type AuditValue,
	auditLog,
	type roleEnum,
} from "@/server/db/schema";

import { type AuditAction, type AuditField, auditActions } from "./actions";

export type AuditActor = {
	id: string;
	name: string;
	/** The role the action relied on. Null when the account holds none. */
	role: (typeof roleEnum.enumValues)[number] | null;
};

/** The organizational unit the resource belongs to. */
export type AuditScope =
	| { universityId: string }
	| { facultyId: string }
	| { studyProgramId: string };

type AuditAttempt<A extends AuditAction> = {
	action: A;
	/** Null when the system acted on its own. */
	actor: AuditActor | null;
	scope?: AuditScope;
	/** `id` is stored as is: pass the record's ID, never an NIM or email. */
	resource: { id?: string; label: string };
	/** The reason the operator stated. */
	reason?: string;
	/** An explanation added by the system, such as why it was denied. */
	note?: string;
};

type AuditEntry<A extends AuditAction> = AuditAttempt<A> & {
	changes?: Partial<
		Record<AuditField<A>, { before: AuditValue; after: AuditValue }>
	>;
};

/** Operators may type an NIM (5 to 20 digits) into a reason or a label. */
function maskText(text: string) {
	return text.replace(/\d{5,}/g, maskNim);
}

function toStoredValue(kind: "plain" | "nim", value: AuditValue) {
	if (value === null) return null;
	if (kind === "nim") return maskNim(String(value));
	return typeof value === "string" ? maskText(value) : value;
}

/**
 * Keeps the fields the action allows and drops the rest, so spreading a whole
 * row into `changes` cannot leak a column.
 */
function toStoredChanges<A extends AuditAction>(
	action: A,
	changes: AuditEntry<A>["changes"] = {},
): AuditChange[] {
	const given = new Map<string, { before: AuditValue; after: AuditValue }>(
		Object.entries(changes),
	);
	return Object.entries(auditActions[action].fields).flatMap(
		([field, kind]) => {
			const change = given.get(field);
			if (!change) return [];
			return {
				field,
				before: toStoredValue(kind, change.before),
				after: toStoredValue(kind, change.after),
			};
		},
	);
}

function toRow<A extends AuditAction>(
	entry: AuditEntry<A>,
	outcome: (typeof auditLog.$inferInsert)["outcome"],
): typeof auditLog.$inferInsert {
	return {
		action: entry.action,
		category: auditActions[entry.action].category,
		outcome,
		actorId: entry.actor?.id,
		actorName: entry.actor?.name,
		actorRole: entry.actor?.role,
		...entry.scope,
		resourceId: entry.resource.id,
		resourceLabel: maskText(entry.resource.label),
		reason: entry.reason && maskText(entry.reason),
		note: entry.note && maskText(entry.note),
		changes: toStoredChanges(entry.action, entry.changes),
	};
}

/**
 * Records a privileged action that succeeded (ADMIN-05). Takes the transaction
 * that makes the change, so neither is saved without the other.
 */
export async function recordAudit<A extends AuditAction>(
	tx: Transaction,
	entry: AuditEntry<A>,
) {
	await tx.insert(auditLog).values(toRow(entry, "success"));
}

/**
 * Records a privileged action that was refused (ADMIN-12). Writes outside any
 * transaction, so the entry stays when the refused action rolls back. Await it
 * before throwing the error.
 */
export async function recordDeniedAudit<A extends AuditAction>(
	attempt: AuditAttempt<A>,
) {
	await db.insert(auditLog).values(toRow(attempt, "denied"));
}
