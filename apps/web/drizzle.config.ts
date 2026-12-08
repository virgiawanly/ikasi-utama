import { defineConfig } from "drizzle-kit";
import "varlock/auto-load";

export default defineConfig({
	schema: "./src/server/db/schema/index.ts",
	out: "./src/server/db/migrations",
	dialect: "postgresql",
	schemaFilter: ["public"],
	dbCredentials: {
		url: process.env.DATABASE_URL || "",
	},
});
