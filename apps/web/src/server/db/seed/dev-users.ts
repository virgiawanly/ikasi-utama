import { hashPassword } from "better-auth/crypto";

import type { Database } from "../index";
import { account, alumniAffiliation, roleAssignment, user } from "../schema";

/** Shared by every development account. Fictional, never used in production. */
export const DEV_PASSWORD = "ikasi-dev-123";

type DevUser = {
	email: string;
	name: string;
	emailVerified?: boolean;
	status?: "active" | "suspended" | "deactivated";
	alumni?: { nim: string; entryYear: number; graduationYear: number };
	role?: "officer" | "program_admin";
};

// One account per state the login redirect distinguishes.
const DEV_USERS: DevUser[] = [
	{
		email: "alumni@example.com",
		name: "Aditya Lazuardi",
		alumni: { nim: "0000000001", entryYear: 2016, graduationYear: 2020 },
	},
	{ email: "pemohon@example.com", name: "Nadia Prameswari" },
	{
		email: "admin@example.com",
		name: "Rina Kusumawardani",
		role: "program_admin",
	},
	{
		email: "pengurus@example.com",
		name: "Hana Wulandini",
		alumni: { nim: "0000000002", entryYear: 2014, graduationYear: 2018 },
		role: "officer",
	},
	{
		email: "belum-verifikasi@example.com",
		name: "Bagas Saputra",
		emailVerified: false,
	},
	{
		email: "nonaktif@example.com",
		name: "Dimas Kertapati",
		status: "deactivated",
		alumni: { nim: "0000000003", entryYear: 2015, graduationYear: 2019 },
	},
];

/**
 * Fictional accounts for trying sign-in locally while sign-up is closed.
 * Skips accounts that already exist.
 */
export async function seedDevUsers(db: Database, studyProgramId: string) {
	const passwordHash = await hashPassword(DEV_PASSWORD);
	const created: string[] = [];

	for (const devUser of DEV_USERS) {
		const existing = await db.query.user.findFirst({
			columns: { id: true },
			where: { email: devUser.email },
		});
		if (existing) continue;

		const id = crypto.randomUUID();
		await db.transaction(async (tx) => {
			await tx.insert(user).values({
				id,
				name: devUser.name,
				email: devUser.email,
				emailVerified: devUser.emailVerified ?? true,
				status: devUser.status ?? "active",
			});
			await tx.insert(account).values({
				id: crypto.randomUUID(),
				accountId: id,
				providerId: "credential",
				userId: id,
				password: passwordHash,
			});
			if (devUser.alumni) {
				await tx
					.insert(alumniAffiliation)
					.values({ userId: id, studyProgramId, ...devUser.alumni });
			}
			if (devUser.role) {
				await tx.insert(roleAssignment).values({
					userId: id,
					role: devUser.role,
					studyProgramId,
					permissions:
						devUser.role === "officer"
							? ["events", "content", "moderation"]
							: [],
					reason: "Akun pengembangan",
				});
			}
		});
		created.push(devUser.email);
	}

	return { created, all: DEV_USERS.map((devUser) => devUser.email) };
}
