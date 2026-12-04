# 28 — Phase 5 Testing & Verification Report

## 1. Automated Verification Summary

| Check | Command | Outcome | Notes |
| :--- | :--- | :--- | :--- |
| Phase 5 Learner Suite | `npm run test:learner` | Passed (`7/7` tests, `0` failures) | Validates strict Zod schemas, profile updates/preservation, lesson progress idempotency & bounded active time, bookmarks ownership & duplicate guards, timezone/missed-day streaks, dashboard stats, and idempotent `localStorage` migration |
| Curriculum Regression Suite | `npm run test:curriculum` | Passed (`3/3` tests, `0` failures) | Verifies Phase 4 curriculum APIs & services remain green |
| Auth & RBAC Regression Suite | `npm run test:auth` | Passed (`6/6` tests, `0` failures) | Verifies Phase 3 auth, hashing, RBAC, CSRF, and rate limiting remain green |
| Prisma Schema Validation & Client Generation | `npx prisma validate` / `npx prisma generate` | Passed (`0` errors) | Run with temporary in-memory `DATABASE_URL` syntax value so `@prisma/client` regenerated with Phase 5 `LearningActivityEvent` & `LessonProgress` fields |
| TypeScript Check | `npx tsc --noEmit` | Passed (`0` errors) | Full project type checking |
| ESLint Check | `npx eslint ...` (all Phase 5 files) | Passed (`0` errors, `3` warnings) | 3 pre-existing `@next/next/no-img-element` warnings on static `<img>` elements in `src/app/page.tsx` and `src/components/layout/AppShell.tsx` |
| Production Build | `npm run build` | Passed (`0` errors, `44` routes built) | Built outside Windows sandbox for Turbopack junction creation; all Phase 5 API routes (`/api/profile`, `/api/progress*`, `/api/bookmarks*`, `/api/activity`, `/api/streak`, `/api/dashboard/stats`) compiled |
| Live PostgreSQL Migration & End-to-End DB Requests | `prisma migrate dev` / live HTTP calls | **Blocked** | `.env` with `DATABASE_URL` is not configured on this environment yet; live DB migrations and runtime SQL execution cannot run yet |

---

## 2. Test Coverage Details (`tests/learner.test.ts`)

1. **Zod Validation & Mass-Assignment Security**
   - Rejects `role` injection, unsafe `avatarUrl` (`javascript:`), invalid IANA timezones, and empty PATCH payloads on `UpdateProfileSchema`.
   - Rejects client-submitted `timeSpentSeconds` and out-of-range percentages (`120`) on `UpdateLessonProgressSchema`.
   - Rejects `userId` injection on `CreateBookmarkSchema` and `MigrateLocalProgressSchema`.
2. **Profile Service**
   - Reads authenticated learner profile, updates permitted fields while preserving omitted fields (`targetRole`, `dailyGoalMinutes`), and throws `404` for unknown IDs.
3. **Lesson Progress, Bounded Active Time & Idempotency**
   - Blocks draft/unpublished lessons (`404`), creates `IN_PROGRESS` + `LESSON_STARTED` on first open, suppresses duplicate `LESSON_RESUMED` events on rapid page refreshes, prevents monotonic `readingProgressPct` downgrade, rejects idle heartbeat gaps (`> 120s`) while counting `15s..120s` active windows, completes idempotently (`alreadyCompleted: true`, single `LESSON_COMPLETED` event), preserves `COMPLETED` on reopen, and isolates users.
4. **Bookmarks**
   - Creates bookmarks, blocks duplicates (`409 BOOKMARK_EXISTS`), prevents cross-user deletion (`403 Forbidden`), and deletes owned bookmarks cleanly.
5. **Streaks & Timezones**
   - Converts `2026-12-01T20:00:00Z` to `2026-12-02` in `Asia/Kolkata`, deduplicates same-day events, tracks historical `longestStreak` vs `currentStreak`, preserves yesterday's active streak prior to midnight, and resets `currentStreak` to `0` when a day is missed.
6. **Dashboard Statistics**
   - Excludes draft lessons from total published counts, calculates overall and subject-wise completion percentages accurately, and isolates metrics per user.
7. **LocalStorage Migration**
   - Imports valid completed/in-progress/bookmark entries, reports unknown/draft keys in `skippedInvalidKeys`, preserves existing server `COMPLETED` rows over stale local `IN_PROGRESS`, and guarantees `0` duplicate imports when retried.

---

## 3. Environment Requirements & Known Limitations

- Add a PostgreSQL connection string (`DATABASE_URL`) to `.env`, then run `npx prisma migrate dev --name phase5_learner_progress` and `npm run db:seed` to create/populate the tables on PostgreSQL.
- Quiz attempt scoring (`quizScores`), Practice Zone submissions (`solvedChallenges`), Interview practice history (`practicedInterviews`), and Project progress (`completedProjects`) intentionally remain local until later phases per Phase 5 scope boundaries.
