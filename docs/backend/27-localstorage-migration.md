# 27 — Cross-Device Sync & `localStorage` Progress Migration

## 1. Authoritative Client Storage Audit Confirmation

As verified in [`src/services/progressService.ts`](../../src/services/progressService.ts), Learn Rubi uses the browser `localStorage` key `"datapath_learner_progress_v1"` containing:
- `completedLessons: string[]` (`"${subjectId}/${slug}"`)
- `inProgressLessons: string[]`
- `savedLessons: string[]`
- `recentLessons: { key: string; visitedAt: string }[]`
- `lastVisitedKey: string | null`
- Future-phase local fields (`quizScores`, `solvedChallenges`, `completedProjects`, `practicedInterviews`) preserved untouched locally during Phase 5.

---

## 2. Non-Destructive Migration Flow (`LearningContext.tsx` + `POST /api/progress/migrate-local`)

1. **Detect Local Data:** After authentication resolves in [`src/context/LearningContext.tsx`](../../src/context/LearningContext.tsx), check `progressService.hasMeaningfulLocalProgress(local)` and verify `!progressService.hasCompletedMigration(user.id)`.
2. **Backup Before Sync:** Save a non-destructive backup snapshot under `"datapath_learner_progress_backup_v1"` via `progressService.backupLocalProgress(local)`. Existing `"datapath_learner_progress_v1"` data is **never deleted**.
3. **Submit Validated Migration Payload:** Send Phase 5 keys (`completedLessons`, `inProgressLessons`, `savedLessons`, `recentLessons`, `lastVisitedKey`) to `POST /api/progress/migrate-local`, validated by `MigrateLocalProgressSchema.strict()`.
4. **Server Validation & Deterministic Merge:**
   - Resolves `"${subjectSlug}/${slug}"` strings strictly against `PUBLISHED`, non-deleted lessons inside `PUBLISHED` subjects. Unrecognized or draft keys are skipped and returned in `skippedInvalidKeys`.
   - `COMPLETED` takes precedence over `IN_PROGRESS` (never downgrades completed server progress to in-progress).
   - Preserves earliest `startedAt`, latest `lastVisitedAt`, and existing server `completedAt`.
   - Inserts missing `Bookmark` rows idempotently (`skippedAlreadySynced` incremented for duplicates).
5. **Post-Migration Verification:** Client calls `GET /api/progress` to fetch authoritative PostgreSQL state; **only after** `GET /api/progress` succeeds does it record `"datapath_learner_progress_migrated_v1:<userId>"`.
6. **Cross-Device Sync:** Signing in on another device fetches `GET /api/progress` directly as the source of truth; lesson visits, scroll progress, active time heartbeats, completion toggles, and bookmark toggles persist to PostgreSQL with optimistic updates + rollback on failure.
