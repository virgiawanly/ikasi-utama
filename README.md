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

Never commit this file.

Local supporting services run with Docker Compose from `compose.dev.yaml`. It
holds MailHog, which catches every email the app sends; read them at
<http://localhost:8025>.

```bash
pnpm services:up
```

Create the tables, add the starting organization
(Universitas Widyatama → Fakultas Teknik → Sistem Informasi), then start the app
at <http://localhost:3001>:

```bash
pnpm db:migrate
pnpm db:seed
pnpm dev
```

To try each kind of account locally, run `pnpm db:seed -- --dev-users`. It
refuses to run when `NODE_ENV` is `production`. Every account uses the password
`ikasi-dev-123`:

| Email                          | Account                                   | Opens after sign-in  |
| ------------------------------ | ----------------------------------------- | -------------------- |
| `alumni@example.com`           | Verified alumnus                          | `/app`               |
| `pengurus@example.com`         | Alumnus who is also an officer            | `/app` and `/admin`  |
| `admin@example.com`            | Program admin                             | `/admin`             |
| `pemohon@example.com`          | Applicant waiting for verification        | `/onboarding/status` |
| `belum-verifikasi@example.com` | Email address not verified yet            | `/verify-email`      |
| `nonaktif@example.com`         | Deactivated account                       | Sign-in refused      |

## Commands

| Command                                                     | Purpose                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------- |
| `pnpm dev`                                                  | Start the development server                                  |
| `pnpm build`                                                | Create a production build                                     |
| `pnpm lint`                                                 | Check formatting and lint rules without changing files        |
| `pnpm check`                                                | Apply safe Biome fixes                                        |
| `pnpm check-types`                                          | Type-check the app                                            |
| `pnpm services:up` / `services:down`                        | Start or stop local services (MailHog)                        |
| `pnpm db:generate` / `db:migrate` / `db:push` / `db:studio` | Drizzle tasks (need a database)                               |
| `pnpm db:seed`                                              | Add the starting organization (`-- --dev-users` for test accounts) |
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
