import type { AuditCategory } from "@/server/db/schema";

/**
 * How a field is stored in `changes`: `plain` as is, `nim` masked. Never list
 * passwords, tokens, contact details or evidence content here (ADMIN-12).
 */
type AuditFieldKind = "plain" | "nim";

type AuditActionDefinition = {
	category: AuditCategory;
	fields: Record<string, AuditFieldKind>;
};

/**
 * Every action the audit log accepts, with the only fields whose values it
 * keeps. Add the action here together with the feature that records it.
 */
export const auditActions = {
	"reference.import": {
		category: "alumni_data",
		fields: { createdCount: "plain", updatedCount: "plain" },
	},
	"verification.start_review": {
		category: "verification",
		fields: { status: "plain" },
	},
	"verification.approve": {
		category: "verification",
		fields: {
			status: "plain",
			nim: "nim",
			entryYear: "plain",
			graduationYear: "plain",
		},
	},
	"verification.request_correction": {
		category: "verification",
		fields: { status: "plain" },
	},
	"verification.reject": {
		category: "verification",
		fields: { status: "plain" },
	},
} as const satisfies Record<string, AuditActionDefinition>;

export type AuditAction = keyof typeof auditActions;
export type AuditField<A extends AuditAction> =
	keyof (typeof auditActions)[A]["fields"];
