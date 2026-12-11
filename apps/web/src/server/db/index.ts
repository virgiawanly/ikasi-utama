import { drizzle } from "drizzle-orm/node-postgres";

import { ENV } from "@/env";

import { relations } from "./relations";

export const db = drizzle(ENV.DATABASE_URL, { relations });

export type Database = typeof db;
