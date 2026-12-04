# Phase 10 Frontend & Backend Integration Audit

**Audit Date:** 2026-12-05  
**Scope:** Full inspection of existing frontend (`src/app`, `src/components`, `src/context`, `src/hooks`, `src/services`, `src/proxy.ts`) against Phases 3–9 backend APIs.

---

## 1. Executive Summary

Phases 4–9 progressively wired most pages to backend API routes using direct `fetch(...)` calls while keeping `@/data/*` and `localStorage` active for guest learners. However, the audit identified several cross-cutting synchronization, isolation, consistency, and maintainability gaps that Phase 10 resolves:

| Area | Current State | Gaps Found | Phase 10 Action |
|---|---|---|---|
| API Transport Layer | Ad-hoc `fetch(...)` in 20+ files | Duplicated JSON parsing, inconsistent `401` handling, no centralized timeout/abort or uniform `ApiClientError` | Create `src/lib/apiClient.ts` (`apiClient.get/post/put/patch/delete`) and adopt it across client auth, contexts, and pages |
| Authentication & Session (`AuthContext`, auth pages) | Cookie-based `HttpOnly` session via `/api/auth/*` | `SessionUser.preference` misses Phase 8 notification fields; auth pages duplicate `fetch` error parsing; logout relies passively on effect re-runs | Standardize `AuthContext` + all auth forms on `apiClient`, add complete types, broadcast/reset user-scoped memory on logout & account switch |
| Role-Based Navigation & Routes | `src/proxy.ts` gates `/profile`, `/admin`, `/editor`; `AppShell` renders role links | Clear UX audit needed for `/unauthorized`, `/editor`, `/admin` and session-expired redirect feedback | Verify & document route guards; add clean session-expired feedback and consistent unauthorized states |
| Progress Sync & `localStorage` Migration | `LearningContext` + `progressService` | **Critical:** `applyServerOverview` spreads `...localStored` into signed-in `LearnerProgress`, risking guest or previous-user quiz/project/interview data leaking into another user's session; migration skips `fetchAssessmentExtras()` & `bumpEngagementRefresh()`; migration failure lacks explicit retry/recovery state | Start signed-in state strictly from `DEFAULT_PROGRESS` + DB payloads; load assessment extras & refresh engagement post-migration; retain non-destructive backup on failure and surface `migrationFailed` + `retryMigration()` |
| Cross-User / Logout Isolation | Logout resets `user` in `AuthContext` | `achievementToasts`, `syncNotice`, `inFlight*Refs`, and `shownAchievementToastIdsRef` can persist briefly or across user switches in the same SPA session | Reset all transient sync, toast, and in-flight refs whenever `user?.id` changes or logs out |
| Dashboard (`src/app/page.tsx`) | Mixed `/api/dashboard/stats` + `@/data/*` guest fallback | Signed-in view computes `unlockedAchievements` from local `progress` heuristics instead of `dbAchievements` | Use `dbAchievements` as authoritative milestone source for signed-in users while keeping `@/data/*` strictly for guest mode |
| Achievements (`src/app/achievements/page.tsx`) | Mixed `/api/achievements/my-achievements` + guest fallback | Initial `loading` defaults to `false` for signed-in users; error retry and loading skeletons can be tightened | Start loading cleanly when `user` is present, show consistent loading/error/retry banner via `apiClient` |
| Learning Library, Practice, Interviews, Projects, Notifications, Admin | Wired to Phases 4–9 endpoints | Scattered raw `fetch`, minor loading/error/retry inconsistencies | Standardize client hooks/context & auth/notification/profile callers on `apiClient`; preserve exact Tailwind styling, layout, and guest mode |
| Testing & Environment | 37 service unit tests; Playwright absent; `.env` / PostgreSQL not configured | No dedicated Phase 10 integration test suite (`apiClient`, migration idempotency/retry, cross-user isolation) | Add `tests/phase10-integration.test.ts` (`npm run test:phase10`), run full validation, document DB/Playwright status honestly |

---

## 2. File-by-File Feature Mapping

### Already Connected to Backend APIs (Keep & Standardize)
- **Authentication:** `src/context/AuthContext.tsx`, `src/app/login/page.tsx`, `src/app/register/page.tsx`, `src/app/forgot-password/page.tsx`, `src/app/reset-password/page.tsx`, `src/app/verify-email/page.tsx`, `src/components/auth/ProfileClient.tsx` -> `/api/auth/*`, `/api/profile`, `/api/notification-preferences`
- **Role Guards:** `src/proxy.ts` (`learn_rubi_session` check for `/profile`, `/admin`, `/editor`), `src/app/admin/page.tsx`, `src/app/editor/page.tsx`, `src/app/unauthorized/page.tsx`
- **Curriculum & Navigation:** `src/components/layout/AppShell.tsx`, `src/app/library/page.tsx`, `src/app/library/[subject]/page.tsx`, `src/app/library/[subject]/[topic]/page.tsx` -> `/api/subjects`, `/api/lessons`
- **Learner Progress & Streaks:** `src/context/LearningContext.tsx`, `src/services/progressService.ts` -> `/api/progress`, `/api/progress/[lessonId]`, `/api/progress/migrate-local`, `/api/bookmarks`, `/api/streak`
- **Quiz & Practice:** `src/components/sections/KnowledgeCheckQuiz.tsx`, `src/app/practice/page.tsx` -> `/api/quizzes/[id]`, `/api/quizzes/[id]/attempts`, `/api/quiz-attempts`, `/api/practice`, `/api/practice/submissions`
- **Interviews & Portfolio Projects:** `src/app/interviews/page.tsx`, `src/components/sections/InterviewQuestionsSection.tsx`, `src/app/projects/page.tsx`, `src/app/projects/[slug]/page.tsx`, `/api/my-projects`
- **Achievements & Notifications:** `src/app/achievements/page.tsx`, `src/components/layout/NotificationBell.tsx` -> `/api/achievements/my-achievements`, `/api/notifications`, `/api/notifications/unread-count`, `/api/notifications/read-all`, `/api/notification-preferences`
- **Admin Console:** `src/components/admin/AdminDashboardClient.tsx`, `AdminUsersTab.tsx`, `AdminContentTab.tsx`, `AdminAnalyticsTab.tsx`, `AdminAuditSettingsTab.tsx` -> `/api/admin/*`

### Remaining `@/data/*` & `localStorage` Usages
- `src/app/page.tsx`: Imports `ALL_LESSONS`, `SUBJECTS`, `ACHIEVEMENTS`, `DATA_FACTS` strictly for guest mode fallback (when `!user`) and static rotating learning tips (`DATA_FACTS`).
- `src/app/achievements/page.tsx`: Imports `ALL_LESSONS`, `ACHIEVEMENTS` strictly for guest mode fallback (when `!user`).
- `src/services/progressService.ts`: Manages `localStorage` keys:
  - `datapath_learner_progress_v1` (guest progress cache)
  - `datapath_learner_progress_backup_v1` (pre-migration safety snapshot)
  - `datapath_learner_progress_migrated_v1:<userId>` (per-user verified migration flag)
- No `sessionStorage` usage anywhere in `src/`. Zero secrets, passwords, or auth tokens stored in `localStorage`.

---

## 3. Concrete Phase 10 Integration Plan

1. **Centralized API Client (`src/lib/apiClient.ts`):** Typed wrapper handling `credentials: "include"`, `cache: "no-store"`, timeouts/abort signals, envelope parsing (`{ success, data, error, meta }` + flat auth JSON shapes), structured `ApiClientError`, and unauthorized session callbacks.
2. **Auth & Navigation Hardening:** Update `AuthContext` & auth pages (`login`, `register`, `forgot-password`, `reset-password`, `verify-email`, `ProfileClient`) to use `apiClient`, complete `SessionUser.preference` types, and handle session expiration cleanly.
3. **Migration & Cross-User Isolation:** Fix `LearningContext` (`applyServerOverview` starts from `DEFAULT_PROGRESS` for signed-in users, never raw `localStored`), load assessment extras + trigger engagement refresh immediately after `migrate-local`, expose `migrationFailed` + `retryMigration()` UI in `AppShell` without destroying `BACKUP_STORAGE_KEY`, and wipe transient memory/toasts/refs on user change or logout.
4. **Page & Component Consistency:** Fix signed-in `DashboardPage` milestone calculation to prefer `dbAchievements`, tighten `AchievementsPage` loading/error/retry states, and adopt `apiClient` across shell/notifications/quiz/practice/interviews/projects without touching layout or CSS theme.
5. **Verification & Documentation:** Write `tests/phase10-integration.test.ts`, run all test suites + TypeScript + ESLint + Next.js production build, and document E2E coverage & environment boundaries honestly in docs `59`–`63`.
