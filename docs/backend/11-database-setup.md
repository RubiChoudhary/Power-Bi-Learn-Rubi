# 11 – Database Setup Guide (PostgreSQL + Prisma 6)

This guide covers setting up PostgreSQL (Cloud Neon/Supabase or local Windows) and running Prisma 6 migrations, Client generation, curriculum seeding, and Prisma Studio for **Learn Rubi**.

---

## 1. Prerequisites & Installed Versions

* **Node.js:** `v22.18.0` | **npm:** `11.6.0`
* **Next.js:** `16.4.6` | **TypeScript:** `^5`
* **Prisma CLI & Client:** `^6.19.3` (classic `schema.prisma` `url = env("DATABASE_URL")`)
* **Seed Runner:** `tsx` (`^4.23.15`)

---

## 2. Option A: Cloud PostgreSQL Setup (Neon / Supabase — Selected)

1. Create a PostgreSQL project (`learn_rubi_dev` for development, `learn_rubi_prod` for production) on **Neon** or **Supabase**.
2. Copy the **direct** (non-pooled) PostgreSQL connection string (`?sslmode=require`).
   * *Note for Neon/Supabase:* Use the direct connection string for `prisma migrate dev` / `prisma migrate deploy` so DDL advisory locks succeed cleanly.
3. In the project root, copy `.env.example` to `.env` (already gitignored by `.gitignore`):
   ```powershell
   Copy-Item .env.example .env
   ```
4. Replace the `DATABASE_URL` placeholder in `.env` with your real connection string:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@YOUR-HOST.neon.tech/learn_rubi_dev?sslmode=require"
   ```
   > **Security Rule:** Never commit `.env`, never prefix secrets with `NEXT_PUBLIC_`, and never print full connection strings in logs.

---

## 3. Option B: Local Windows PostgreSQL Setup (Alternative)

If running locally instead of cloud PostgreSQL:

1. **Install PostgreSQL (Windows):**
   * Official installer (`https://www.postgresql.org/download/windows/`) or via WinGet:
     ```powershell
     winget install PostgreSQL.PostgreSQL.17
     ```
2. **Verify installation & service:**
   ```powershell
   psql --version
   Get-Service -Name "*postgres*"
   Get-NetTCPConnection -LocalPort 5432
   ```
3. **Create dedicated user & development database (`learn_rubi_dev`):**
   ```sql
   psql -U postgres
   CREATE USER learn_rubi_user WITH PASSWORD 'STRONG_LOCAL_PASSWORD';
   CREATE DATABASE learn_rubi_dev OWNER learn_rubi_user;
   GRANT ALL PRIVILEGES ON DATABASE learn_rubi_dev TO learn_rubi_user;
   \c learn_rubi_dev
   GRANT ALL ON SCHEMA public TO learn_rubi_user;
   \q
   ```
4. **Update `.env`:**
   ```env
   DATABASE_URL="postgresql://learn_rubi_user:STRONG_LOCAL_PASSWORD@localhost:5432/learn_rubi_dev?schema=public"
   ```
5. **Production Strategy:** Always use a separate `learn_rubi_prod` database with TLS (`?sslmode=require`), automated daily snapshots + PITR, and least-privilege credentials stored in your host's secret manager.

---

## 4. Prisma Configuration & Commands

* **Schema:** `prisma/schema.prisma`
* **Singleton Client:** `src/lib/prisma.ts` (prevents duplicate connections during Next.js hot reload)
* **Types:** `src/types/database.ts`

### Available npm Scripts (`package.json`)
| Script | Command | Purpose |
| :--- | :--- | :--- |
| `npm run db:validate` | `prisma validate` | Validate `prisma/schema.prisma` syntax & relations |
| `npm run db:generate` | `prisma generate` | Generate `@prisma/client` TypeScript types |
| `npm run db:migrate` | `prisma migrate dev` | Create & apply development migration (run `-- --name init` first time) |
| `npm run db:deploy` | `prisma migrate deploy` | Apply committed migrations in production/CI |
| `npm run db:seed` | `tsx prisma/seed.ts` | Idempotently seed all subjects, lessons, quizzes, challenges, interviews, projects, achievements |
| `npm run db:studio` | `prisma studio` | Open visual database browser at `http://localhost:5555` |

### First-Time Initialization Sequence (Once `.env` Is Configured)
```powershell
npm run db:validate
npm run db:generate
npx prisma migrate dev --name init
npm run db:seed
```

### Verify Connection & Seed Idempotency
```powershell
# Re-running db:seed should succeed with identical table counts and zero duplicates:
npm run db:seed
npm run db:studio
```

---

## 5. Common Errors & Troubleshooting

| Error | Cause | Fix |
| :--- | :--- | :--- |
| `P1012: Environment variable not found: DATABASE_URL` | Missing `.env` file or `DATABASE_URL` not exported | Create `.env` from `.env.example` and verify `DATABASE_URL` is set. |
| `P1001: Can't reach database server` | Firewall, stopped local service, or missing `?sslmode=require` on cloud DB | Start `postgresql` service (local) or add `?sslmode=require` (Neon/Supabase) and check IP allowlist. |
| `P3006` / advisory lock timeout during `prisma migrate dev` | Using a PgBouncer pooled URL (`-pooler`) for migrations | Use the **direct** (non-pooled) connection URL in `DATABASE_URL` when running `prisma migrate`. |
| `EPERM` or locked query engine on `prisma generate` (Windows) | Next.js dev server holding `query_engine.dll.node` open | Stop `npm run dev`, re-run `npm run db:generate`, then restart dev server. |
