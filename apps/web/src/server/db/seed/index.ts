// Run with `pnpm db:seed`. Pass `--dev-users` to also create fictional
// accounts for local sign-in; refused when NODE_ENV is production.
import { db } from "../index";
import { DEV_PASSWORD, seedDevUsers } from "./dev-users";
import { seedOrganization } from "./organization";

const withDevUsers = process.argv.includes("--dev-users");

if (withDevUsers && process.env.NODE_ENV === "production") {
	console.error("Refusing to create development accounts in production.");
	process.exit(1);
}

const organization = await seedOrganization(db);
console.log(
	`Organization: ${organization.university.name} / ${organization.faculty.name} / ${organization.studyProgram.name}`,
);

if (withDevUsers) {
	const { created, all } = await seedDevUsers(db, organization.studyProgram.id);
	console.log(
		`Development accounts (password "${DEV_PASSWORD}"): ${all.join(", ")}`,
	);
	console.log(`Created ${created.length} new account(s).`);
}

await db.$client.end();
