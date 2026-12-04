# 24 — Lesson Progress & Bookmarks API

## 1. Database Changes (`prisma/schema.prisma`)

Existing models reused:
- `LessonProgress` (`@@unique([userId, lessonId])`, `LessonProgressStatus` = `IN_PROGRESS` | `COMPLETED`)
- `Bookmark` (`@@unique([userId, lessonId])`)

Additive non-destructive columns added to `LessonProgress`:
- `lastSectionKey String?` — Last active section key (`intro`, `why`, `scenario`, `visual`, `steps`, `example`, `mistakes`, `activity`, `practice`, `quiz`, `interview`, `takeaways`)
- `lastActivePingAt DateTime?` — Server timestamp anchor for bounded active-reading time calculation
- `source DataSource @default(WEB)` — Tracks whether the record originated from web study (`WEB`) or `localStorage` import (`LOCAL_MIGRATION`)

*(Schema validated via `npx prisma validate` and client regenerated via `npx prisma generate`. Live `prisma migrate dev` remains blocked until `DATABASE_URL` is configured in `.env`.)*

---

## 2. Lesson Progress Endpoints

All progress routes require an authenticated session (`requireAuth()`), enforce CSRF origin checks on mutations (`assertSameOrigin`), and verify the target `Lesson` exists, `deletedAt IS NULL`, `status = 'PUBLISHED'`, and its parent `Subject.status = 'PUBLISHED'`.

| Method | Path | Behavior |
| :--- | :--- | :--- |
| `GET` | `/api/progress` | Returns learner's complete synced state (`records`, `completedLessons`, `inProgressLessons`, `savedLessons`, `recentLessons`, `lastVisitedKey`, `bookmarks`, `streak`, `summary`) |
| `GET` | `/api/progress/[lessonId]` | Returns learner's progress record for a published lesson (or synthetic `NOT_STARTED` DTO if never opened) |
| `POST` | `/api/progress/[lessonId]` | Starts or resumes a lesson (`IN_PROGRESS` if new; never downgrades `COMPLETED`; logs `LESSON_STARTED` or cooldown-gated `LESSON_RESUMED`; reconciles streak inside `$transaction`) |
| `PATCH` | `/api/progress/[lessonId]` | Updates `completed`, monotonic `readingProgressPct` (0–100), `lastSectionKey` (respecting `clientUpdatedAt` conflict check), and optional server-measured `activeHeartbeat` |

### Reading Progress & Server-Measured Active Time Rules
- **Monotonic Reading Progress:** Unless explicitly toggling `completed: false`, `readingProgressPct` updates via `Math.max(existingPct, incomingPct)` so stale tabs or slow retries never erase higher saved progress.
- **Idempotent Completion:** Sending `completed: true` when already `COMPLETED` preserves original `completedAt`, adds no duplicate `LESSON_COMPLETED` event, and returns `{ record, alreadyCompleted: true }`.
- **Tamper-Proof Time Tracking:** The client cannot submit `timeSpentSeconds` or `addSeconds` (`UpdateLessonProgressSchema` is `.strict()`). Instead, `activeHeartbeat: true` measures `elapsedMs = serverNow - (lastActivePingAt ?? lastVisitedAt)`:
  - `< 15s`: adds `0s` (prevents duplicate retry accumulation)
  - `> 120s`: adds `0s` (ignores idle/background tabs and resets anchor)
  - `15s .. 120s`: adds `Math.round(elapsedMs / 1000)` seconds

---

## 3. Bookmark Endpoints

| Method | Path | Behavior |
| :--- | :--- | :--- |
| `GET` | `/api/bookmarks` | Returns authenticated learner's bookmarked published lessons ordered by newest first |
| `POST` | `/api/bookmarks` | Body: `{ lessonId }`. Validates published lesson, blocks duplicates with `409 BOOKMARK_EXISTS`, creates row + `BOOKMARK_ADDED` event in `$transaction` |
| `DELETE` | `/api/bookmarks/[id]` | Verifies `bookmark.userId === user.id` (`403` on cross-user access, `404` if missing), deletes bookmark + logs `BOOKMARK_REMOVED` event in `$transaction` |
