# Phase 11: Backup, Restore & Data Protection Guide

## 1. Backup Policy (Production PostgreSQL)

| Parameter | Recommended Production Target |
|---|---|
| **Automated Backups** | Managed daily automated snapshots + continuous Point-in-Time Recovery (PITR) WAL archiving |
| **Retention** | 7–30 days automated snapshots (depending on provider tier) + pre-migration manual snapshots retained for >= 30 days |
| **Backup Storage** | Encrypted cloud backup storage managed by your PostgreSQL provider (`Neon` / `Supabase` / `AWS RDS`), geographically isolated from application deployments |
| **Local / Pre-Migration Safety** | Never run `prisma migrate reset` or `TRUNCATE` in production; export pre-change backups via `pg_dump` before any schema change |

## 2. Verification & Restore Procedure

**Current Workspace Verification Status:**
- **Not Executed / Blocked:** Automated live `pg_dump` / `pg_restore` drill could not run in this environment because no live PostgreSQL instance (`DATABASE_URL`) is provisioned yet.
- **Required Pre-Launch Action:** Before announcing production GA, run one restore verification against your Preview/Staging PostgreSQL instance:
  ```bash
  # 1. Create logical backup from source environment
  pg_dump "$SOURCE_DATABASE_URL" --format=custom --no-owner --no-acl -f backup_pre_launch.dump

  # 2. Restore into an isolated Staging/Verification database (NEVER Production directly)
  pg_restore --dbname="$STAGING_VERIFY_DATABASE_URL" --clean --if-exists --no-owner --no-acl backup_pre_launch.dump

  # 3. Verify row counts and schema state
  npx prisma migrate status
  ```

## 3. Learner Data Protection & Account Lifecycle

- **Account Soft-Delete / Suspension (`Phase 9`):** User deletion/suspension controls maintain referential audit history while revoking active `Session` records immediately.
- **Client Progress Safety (`Phase 10`):** Guest progress is backed up in `datapath_learner_progress_backup_v1` prior to `POST /api/progress/migrate-local` and retained locally if cloud sync fails.
- **Incident Recovery Steps:**
  1. Revoke compromised credentials (`RESEND_API_KEY`, DB password) and force-expire sessions if needed.
  2. Identify incident timestamp from `AuditLog` and server error logs.
  3. Restore to a PITR branch/new instance first, validate data integrity (`User`, `LessonProgress`, `QuizAttempt`, `ProjectProgress`), and promote or selectively replay clean records.
