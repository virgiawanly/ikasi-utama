# IKASI UTama

Alumni platform for the Information Systems program at Universitas Widyatama.
Product and design references live in [`docs/`](docs/); standalone HTML mockups
live in [`mockups/`](mockups/).

## Stack

Next.js (App Router), TypeScript, oRPC, Better Auth, PostgreSQL, Drizzle ORM,
Tailwind CSS, shadcn/ui, Biome, Turborepo and pnpm. The project was scaffolded
with [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack).

## Getting started

Requires Node.js 24 and pnpm 12.

```bash
pnpm install
```

Create `apps/web/.env`. The variables are described in
[`apps/web/.env.schema`](apps/web/.env.schema), which Varlock validates on start.

```dotenv
BETTER_AUTH_SECRET=   # at least 32 characters: openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3001
DATABASE_URL=         # postgresql://USER:PASSWORD@HOST:5432/DATABASE
```

Never commit this file. Then start the app at <http://localhost:3001>:

```bash
pnpm dev
```

## Commands

| Command                                                     | Purpose                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| `pnpm dev`                                                  | Start the development server                                  |
| `pnpm build`                                                | Create a production build                                     |
| `pnpm lint`                                                 | Check formatting and lint rules without changing files        |
| `pnpm check`                                                | Apply safe Biome fixes                                        |
| `pnpm check-types`                                          | Type-check the app                                            |
| `pnpm db:generate` / `db:migrate` / `db:push` / `db:studio` | Drizzle tasks (need a database)                               |
| `pnpm env:generate`                                         | Regenerate `src/env.ts` after editing `.env.schema`           |
| `pnpm auth:generate`                                        | Regenerate the Better Auth schema after changing auth options |

## Layout

The product is a single deployable Next.js app (PRD sections 11.1 and 11.2).
Add a workspace package only when code is genuinely shared or deployed separately.

```text
apps/web/src/
├── app/              Routes, layouts and API route handlers
├── components/       Shared React components; ui/ holds shadcn primitives
├── lib/              Client helpers (oRPC and auth clients)
└── server/
    ├── api/          oRPC procedures, routers and request context
    ├── auth/         Better Auth setup
    └── db/           Drizzle client, schema and migrations
```

Feature code goes in `src/features/` and domain services in
`src/server/modules/` once the first feature needs them.

Add shadcn components from the app directory:

```bash
cd apps/web && pnpm dlx shadcn@latest add dialog
```
