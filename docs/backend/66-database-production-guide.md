# Phase 11: PostgreSQL & Prisma Production Database Guide

## 1. Schema & Migration Status

- **Prisma Version:** `prisma` / `@prisma/client` `6.19.3`
- **Provider:** PostgreSQL (`prisma/schema.prisma`)
- **Committed Migration Baseline:** `prisma/migrations/0001_init/migration.sql` (`migration_lock.toml` -> `postgresql`)
- **Safety Verification:** Baseline DDL contains strictly additive `CREATE TYPE`, `CREATE TABLE`, `CREATE UNIQUE INDEX`, `CREATE INDEX`, and `ADD CONSTRAINT` statements (`0` destructive `DROP` or `TRUNCATE` operations).

## 2. Database Separation Architecture

| Environment | Database Instance | Seed / Bootstrap Allowed? | Migration Command |
|---|---|---|---|
| **Local Development** | Local PostgreSQL (`learn_rubi_dev`) or dedicated Neon dev branch | Yes (`npm run db:seed`, `auth:bootstrap-admin`) | `npx prisma migrate dev` or `npm run db:deploy` |
| **Vercel Preview** | Dedicated Preview DB (`learn_rubi_preview`, e.g., Neon branch without real learner data) | Curriculum seed allowed for QA only | `npm run db:deploy` manually against Preview URL |
| **Production** | Managed Production PostgreSQL (`learn_rubi_prod` with SSL + daily backups + PITR) | **Only** initial curriculum seed & first admin bootstrap on initial empty DB (with explicit approval); **NEVER** re-run destructive resets | Backup first -> `npm run db:deploy` (`prisma migrate deploy`) |

## 3. Safe Production Migration Procedure

1. Take an on-demand snapshot/backup of the Production database in your provider dashboard (`Neon` / `Supabase` / `RDS`).
2. Inspect pending migration files under `prisma/migrations/` and verify zero destructive column drops or data truncation.
3. Run migration strictly using non-destructive deploy mode (never `prisma migrate reset` or `prisma db push --accept-data-loss`):
   ```bash
   npx prisma migrate deploy
   ```
4. **If an existing database was previously initialized via `prisma db push` (without `_prisma_migrations` history):**
   Baseline cleanly without re-running DDL or losing data:
   ```bash
   npx prisma migrate resolve --applied 0001_init
   npx prisma migrate deploy
   ```
5. Verify row counts & schema status:
   ```bash
   npx prisma migrate status
   ```

## 4. Connection Pooling & Performance Notes

- On Vercel serverless functions, use the database provider's **pooled connection URL** (`pgbouncer=true` / Neon `-pooler` endpoint) for runtime `DATABASE_URL` to prevent exhausting Postgres `max_connections` during traffic spikes.
- In production, `src/lib/prisma.ts` defaults Prisma's per-instance `connection_limit` to `1` when the URL does not specify one. This reduces connections per serverless instance; a provider-managed pooler is still recommended for concurrent traffic.
- Run `prisma migrate deploy` using the **direct (non-pooled)** connection string if required by PgBouncer transaction pooling.
- `src/lib/prisma.ts` reuses a single global `PrismaClient` instance cleanly across warm serverless/dev invocations and limits runtime query logs to `["error"]` in production.
