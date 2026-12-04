# Phase 10: LocalStorage Migration, Cross-Device Sync & User Isolation

## 1. LocalStorage Key Inventory

Managed exclusively inside `src/services/progressService.ts`:

| Key | Purpose | Cleared / Preserved Behavior |
|---|---|---|
| `datapath_learner_progress_v1` | Guest-mode offline learning progress cache | Persisted for guests; cleared ONLY after server migration succeeds and is verified via `GET /api/progress` |
| `datapath_learner_progress_backup_v1` | Pre-migration safety snapshot (`{ backedUpAt, progress }`) | Created before uploading guest progress; preserved across migration failures so retry recovers non-destructively |
| `datapath_learner_progress_migrated_v1:<userId>` | Per-user verified migration timestamp | Written ONLY after `POST /api/progress/migrate-local` AND subsequent `GET /api/progress` readback succeed |

**Security guarantee:** Zero passwords, session tokens, secrets, or sensitive user credentials are stored in `localStorage` or `sessionStorage`.

---

## 2. Hardened Migration Lifecycle (`LearningContext.tsx`)

When an authenticated session is detected (`user.id`):

1. **Pre-Migration Detection & Backup:** Checks `progressService.load()` (falling back to `progressService.loadBackup()?.progress` if retrying). If meaningful local progress exists and `hasCompletedMigration(user.id)` is false, writes a non-destructive backup to `datapath_learner_progress_backup_v1`.
2. **Backend Migration (`POST /api/progress/migrate-local`):** Sends validated `{ completedLessons, inProgressLessons, savedLessons, recentLessons, lastVisitedKey }`.
3. **Backend Readback Verification:** Calls `GET /api/progress` + assessment enrichment (`fetchAssessmentExtras`) to confirm persisted database state before finalizing.
4. **Cleanup & Notification:** Marks `datapath_learner_progress_migrated_v1:<userId>`, resets the guest cache `datapath_learner_progress_v1` (preventing subsequent accounts on the same browser from inheriting User A's guest lessons), refreshes engagement counters (`bumpEngagementRefresh()`), and displays a sync notice banner.
5. **Failure Recovery (`migrationFailed` + `retryMigration()`):** If migration or verification fails, local data & backup remain intact, no migration marker is written, and `AppShell` displays a **Retry Sync** action button cleanly in the alert banner.

---

## 3. Cross-User Isolation & Logout Cleanup

- **Strict Server Base (`mergeServerOverviewState`):** Signed-in progress always builds from `DEFAULT_PROGRESS`, never spreading guest `localStored` fields over server data.
- **In-Memory Signed-In Updates:** Calling `recordQuizScore` or `markChallengeSolved` while signed in updates React state in memory without writing back to guest `localStorage`.
- **User Change & Sign-Out Reset (`clearTransientUserState`):** Whenever `user?.id` changes or becomes `null`, `LearningContext` immediately clears `streak`, `progressRecordsByKey`, `bookmarkIdByKey`, `achievementToasts`, `syncNotice`, `syncError`, `migrationFailed`, shown toast IDs, and in-flight deduplication sets.
- **Dashboard & Notification Isolation:** `DashboardPage`, `AchievementsPage`, and `NotificationBell` clear cached server DTOs when `user` becomes `null`.
