import "server-only";

import { and, asc, desc, eq, inArray, or, sql } from "drizzle-orm";

import type { MatchResult } from "@/features/verifications/review-rules";
import { db } from "@/server/db";
import {
	alumniReferenceRecord,
	comparableName,
	verificationApplication,
} from "@/server/db/schema";

const sameNim = sql<boolean>`${alumniReferenceRecord.nim} = ${verificationApplication.nim}`;
const sameName = sql<boolean>`${comparableName(alumniReferenceRecord.fullName)} = ${comparableName(verificationApplication.fullName)}`;
const sameEntryYear = sql<boolean>`${alumniReferenceRecord.entryYear} = ${verificationApplication.entryYear}`;
const sameGraduationYear = sql<boolean>`${alumniReferenceRecord.graduationYear} = ${verificationApplication.graduationYear}`;

/**
 * Reference records of the same program with the NIM or the name of an
 * application (PRD 4.2 step 3), the one with its NIM first. Read on every
 * view rather than stored, since either side may change.
 */
async function findCandidates(applicationIds: string[]) {
	return db
		.select({
			applicationId: verificationApplication.id,
			id: alumniReferenceRecord.id,
			nim: alumniReferenceRecord.nim,
			fullName: alumniReferenceRecord.fullName,
			entryYear: alumniReferenceRecord.entryYear,
			graduationYear: alumniReferenceRecord.graduationYear,
			same: {
				nim: sameNim,
				fullName: sameName,
				entryYear: sameEntryYear,
				graduationYear: sameGraduationYear,
			},
		})
		.from(verificationApplication)
		.innerJoin(
			alumniReferenceRecord,
			and(
				eq(
					alumniReferenceRecord.studyProgramId,
					verificationApplication.studyProgramId,
				),
				or(sameNim, sameName),
			),
		)
		.where(inArray(verificationApplication.id, applicationIds))
		.orderBy(
			desc(sameNim),
			desc(sameGraduationYear),
			desc(sameEntryYear),
			asc(alumniReferenceRecord.nim),
		);
}

export type Candidate = Omit<
	Awaited<ReturnType<typeof findCandidates>>[number],
	"applicationId"
>;

export type ReferenceMatch = { result: MatchResult; candidates: Candidate[] };

const isExact = ({ same }: Candidate) => Object.values(same).every(Boolean);

/** Compares applications with reference data, by application ID. */
export async function matchReferences(applicationIds: string[]) {
	const matches = new Map<string, ReferenceMatch>(
		applicationIds.map((id) => [id, { result: "none", candidates: [] }]),
	);
	if (applicationIds.length === 0) return matches;

	for (const { applicationId, ...candidate } of await findCandidates(
		applicationIds,
	)) {
		const match = matches.get(applicationId);
		// People who share the name say nothing once a record agrees entirely.
		if (!match || match.result === "exact") continue;
		match.candidates.push(candidate);
		match.result = isExact(candidate) ? "exact" : "partial";
	}
	return matches;
}
