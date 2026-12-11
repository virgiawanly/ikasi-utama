import { hashPassword } from "better-auth/crypto";

import type { Database } from "../index";
import {
	account,
	alumniAffiliation,
	roleAssignment,
	user,
	verificationApplication,
	verificationEvent,
} from "../schema";

/** Shared by every development account. Fictional, never used in production. */
export const DEV_PASSWORD = "ikasi-dev-123";

type DevUser = {
	email: string;
	name: string;
	emailVerified?: boolean;
	status?: "active" | "suspended" | "deactivated";
	alumni?: { nim: string; entryYear: number; graduationYear: number };
	role?: "officer" | "program_admin";
	application?: DevApplication;
};

type DevApplication = {
	status: "draft" | "submitted" | "needs_correction" | "rejected";
	nim: string;
	entryYear?: number;
	graduationYear?: number;
	nimConflict?: boolean;
	/** Shown to the applicant when a correction is requested. */
	note?: string;
	internalReason?: string;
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
	// Applicants, one per verification state the status page shows.
	{
		email: "draf@example.com",
		name: "Sari Anggraini",
		application: { status: "draft", nim: "0000000011" },
	},
	{
		email: "diajukan@example.com",
		name: "Fajar Nugroho",
		// Same NIM as alumni@example.com, so reviewers see the conflict flag.
		application: {
			status: "submitted",
			nim: "0000000001",
			entryYear: 2016,
			graduationYear: 2020,
			nimConflict: true,
		},
	},
	{
		email: "perbaikan@example.com",
		name: "Laras Pertiwi",
		application: {
			status: "needs_correction",
			nim: "0000000013",
			entryYear: 2017,
			graduationYear: 2021,
			note: "Periksa kembali tahun lulus Anda, lalu kirim ulang pengajuan.",
		},
	},
	{
		email: "ditolak@example.com",
		name: "Yoga Pratama",
		application: {
			status: "rejected",
			nim: "0000000014",
			entryYear: 2018,
			graduationYear: 2022,
			internalReason:
				"Tidak ada di data referensi; tidak menanggapi permintaan bukti.",
		},
	},
	{
		email: "nonaktif@example.com",
		name: "Dimas Kertapati",
		status: "deactivated",
		alumni: { nim: "0000000003", entryYear: 2015, graduationYear: 2019 },
	},
];

/**
 * Fictional accounts for trying sign-in and onboarding locally.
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
		if (devUser.application) {
			await seedApplication(db, id, studyProgramId, devUser);
		}
		created.push(devUser.email);
	}

	return { created, all: DEV_USERS.map((devUser) => devUser.email) };
}

const HOUR = 60 * 60 * 1000;

/** An application in its state, with the timeline that led there. */
async function seedApplication(
	db: Database,
	userId: string,
	studyProgramId: string,
	devUser: DevUser,
) {
	const app = devUser.application;
	if (!app) return;
	const submitted = app.status !== "draft";
	const submittedAt = new Date(Date.now() - 48 * HOUR);

	await db.transaction(async (tx) => {
		const [row] = await tx
			.insert(verificationApplication)
			.values({
				userId,
				status: app.status,
				fullName: devUser.name,
				nim: app.nim,
				studyProgramId,
				entryYear: app.entryYear,
				graduationYear: app.graduationYear,
				nimConflict: app.nimConflict ?? false,
				declaredAt: submitted ? submittedAt : null,
				submittedAt: submitted ? submittedAt : null,
			})
			.returning({ id: verificationApplication.id });
		if (!row || !submitted) return;

		const events: (typeof verificationEvent.$inferInsert)[] = [
			{
				applicationId: row.id,
				status: "submitted",
				actorId: userId,
				createdAt: submittedAt,
			},
		];
		if (app.status !== "submitted") {
			events.push(
				{
					applicationId: row.id,
					status: "under_review",
					createdAt: new Date(submittedAt.getTime() + 20 * HOUR),
				},
				{
					applicationId: row.id,
					status: app.status,
					note: app.note,
					internalReason: app.internalReason,
					createdAt: new Date(submittedAt.getTime() + 26 * HOUR),
				},
			);
		}
		await tx.insert(verificationEvent).values(events);
	});
}
