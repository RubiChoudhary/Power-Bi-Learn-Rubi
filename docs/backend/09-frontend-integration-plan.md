# 09 – Page-by-Page Frontend Integration Plan

**Core Integration Principle:** Preserve Learn Rubi's exact UI, Tailwind v4 styling, Navy/Emerald design language, responsiveness, and layout components (`AppShell`, `ProgressRing`, `VisualDiagram`, `InteractiveActivityBox`, `KnowledgeCheckQuiz`, `InterviewQuestionsSection`), replacing synchronous static/local reads with async API hydration and graceful loading/error/empty states.

---

## Global Shell & State Integration (`AppShell.tsx` & `LearningContext.tsx`)

* **Current Source:** `LearningContext` loads `progressService.load()` from `localStorage` on mount; `AppShell` imports `ALL_LESSONS` and `SUBJECTS` directly for sidebar and search.
* **Future Integration:**
  1. `LearningProvider` checks `GET /api/auth/session` on mount.
     - **If authenticated:** Calls `GET /api/progress` + `GET /api/streaks` + `GET /api/notifications?unreadOnly=true`. If `"datapath_learner_progress_v1"` has unsynced local data, triggers `POST /api/progress/migrate-local` automatically once and shows a confirmation toast.
     - **If guest:** Continues working via `progressService.load()` (`localStorage`) so public browsing remains frictionless (with a gentle banner to sign in and sync progress).
  2. `AppShell` global search switches from client-filtering `ALL_LESSONS` to debounced `GET /api/lessons/search?q=...` (with skeleton items while fetching) and adds user menu / Login link + Notification bell.
  3. Mutations in `LearningContext` (`toggleComplete`, `toggleSaved`, `toggleInterviewPracticed`, `toggleProjectComplete`) perform optimistic state updates with rollback + error toast if the API call fails.

---

## Page-by-Page Plan

### 1. Dashboard (`src/app/page.tsx`)
* **Current Data Source:** `ALL_LESSONS`, `SUBJECTS`, `ACHIEVEMENTS`, `DATA_FACTS` + `progress` from `LearningContext`.
* **Current State Management:** `useLearningProgress()` + `factIdx` (`useState`) + `useMemo` computations (including duplicated achievement unlock logic).
* **Future API Dependency:** `GET /api/subjects?includeProgress=true`, `GET /api/progress`, `GET /api/streaks`, `GET /api/activity`, `GET /api/users/me/achievements`.
* **Loading State:** Skeleton cards for ProgressRing, 4-stage roadmap pills, and subject cards while `!isHydrated` (eliminating the current 0% flash).
* **Error State:** Non-blocking retry banner if progress/streak fetch fails while still rendering static structure.
* **Empty State:** Keep existing onboarding copy (*"Start First Lesson"*, *"You haven't opened a lesson yet"*).
* **Auth Requirement:** Public/Guest readable (shows guest local progress or sign-in CTA); full streak/calendar sync when authenticated.
* **Synchronization:** Revalidates on lesson completion, quiz submission, or project toggle via `LearningContext`.

### 2. Learning Library (`src/app/library/page.tsx`)
* **Current Data Source:** `ALL_LESSONS`, `SUBJECTS`, `progress`.
* **Current State Management:** `query`, `selectedSubject`, `selectedLevel`, `statusFilter` (`useState`).
* **Future API Dependency:** `GET /api/subjects?includeProgress=true` + `GET /api/lessons/search?q=...&subject=...&level=...&status=...`.
* **Loading / Error / Empty States:** Skeleton grid for subject/lesson cards; inline retry button on fetch error; existing *"No lessons match your filters"* + Reset Filters CTA.
* **Auth Requirement:** Publicly browsable; `Completed` and `Saved` status tabs prompt login or use guest `localStorage` when unauthenticated.
* **Synchronization:** Reads live `completedLessons` & `savedLessons` from `LearningContext` (or server-filtered query).

### 3. Subject Page (`src/app/library/[subject]/page.tsx`)
* **Current Data Source:** `getSubjectById(subjectId)`, `getLessonsBySubject(subjectId)`, `progress`.
* **Current State Management:** `levelFilter` (`useState`), `<Suspense>` around `useParams()`.
* **Future API Dependency:** `GET /api/subjects/[slug]` + `GET /api/subjects/[slug]/lessons?level=...`.
* **Loading / Error / Empty States:** Skeleton hero + lesson list inside `<Suspense>`; `404` -> existing *"Subject Not Found"* card; retry banner on network error; empty state if level filter returns 0 lessons.
* **Auth Requirement:** Publicly browsable; progress bar & quiz score badges hydrate when signed in.
* **Synchronization:** Reflects updated completion/quiz scores immediately on back-navigation via `LearningContext`.

### 4. Lesson Page (`src/app/library/[subject]/[topic]/page.tsx`)
* **Current Data Source:** `getLessonBySlug`, `getSubjectById`, `getAdjacentLessons`, `getInterviewQuestionsForLesson` + `KnowledgeCheckQuiz` + `InterviewQuestionsSection`.
* **Current State Management:** `showHint`, `showSolution`, `copiedCode` (`useState`), `markVisited` in `useEffect`.
* **Future API Dependency:**
  - `GET /api/lessons/[slug]?subjectSlug=[subject]` (returns lesson + quiz without `correctIndex` + interview questions without quickCheck `correctIndex`).
  - `POST /api/progress/lessons/[lessonId]` (on visit + throttled reading-progress % updates).
  - `PATCH /api/progress/lessons/[lessonId]` (`Mark Complete`).
  - `POST /api/bookmarks` / `DELETE /api/bookmarks/[id]` (`Save`).
  - `POST /api/quizzes/[id]/attempts` -> `POST /api/quiz-attempts/[attemptId]/submit` inside `KnowledgeCheckQuiz.tsx`.
  - `POST /api/interviews/questions/[id]/practice` + `POST /api/interviews/attempts` / `submit` inside `InterviewQuestionsSection.tsx`.
* **Loading / Error / Empty States:** Skeleton lesson sections while loading; `404` -> existing *"Lesson Not Found"*; disable quiz/bookmark buttons with spinner while mutation is in flight and surface error toast on failure.
* **Auth Requirement:** Reading lesson content can remain public/guest; saving server progress, submitting server-graded quizzes, and bookmarking prompt sign-in (or fall back to guest local mode if allowed).
* **Synchronization:** Server response returns updated `newlyUnlockedAchievements`, triggering `LearningContext` refresh + toast notification.

### 5. Practice Zone (`src/app/practice/page.tsx`)
* **Current Data Source:** `PRACTICE_CHALLENGES`, `normalizeAnswer()`.
* **Current State Management:** `activeTrack`, `inputs`, `feedback` (`useState`) + `markChallengeSolved`.
* **Future API Dependency:** `GET /api/practice?track=...`, `POST /api/practice/[id]/submissions`, `GET /api/practice/[id]?revealSolution=true`, `GET /api/practice/submissions`.
* **Loading / Error / Empty States:** Skeleton challenge cards; per-button submitting spinner on **Check Answer**; inline error message if submission fails; empty state per track.
* **Auth Requirement:** Browsing challenges public; **Check Answer** server submission requires session (or guest local fallback).
* **Synchronization:** Updates `solvedChallenges` count and `Practice History` drawer/list immediately upon `isCorrect: true`.

### 6. Interview Preparation (`src/app/interviews/page.tsx`)
* **Current Data Source:** `ALL_INTERVIEW_ENTRIES`, `SUBJECTS`, `ALL_LESSONS`.
* **Current State Management:** Filters, `visibleCount`, `openIntent`, `openAnswer`, `inlineMcqPick`, `quizSeed`, `quizAnswers`, `quizSubmitted` (`useState`) + `toggleInterviewPracticed`.
* **Future API Dependency:** `GET /api/interviews`, `GET /api/interviews/questions?...`, `POST /api/interviews/questions/[id]/practice`, `POST /api/interviews/attempts`, `POST /api/interviews/attempts/[id]/submit`, `GET /api/interviews/history`.
* **Loading / Error / Empty States:** Paginated loading skeleton on filter/page change; existing empty filter reset card; inline spinner on **Submit Mock Interview**.
* **Auth Requirement:** Q&A Bank browsable publicly; `"Mark Practised"` sync and server-scored Mock Interview Quiz history require authenticated session.
* **Synchronization:** Syncs `practicedCount` across `/interviews`, lesson pages, and `/achievements`.

### 7. Portfolio Projects (`src/app/projects/page.tsx` & `[slug]/page.tsx`)
* **Current Data Source:** `PORTFOLIO_PROJECTS`, `getProjectBySlug`, `downloadCsv`.
* **Current State Management:** `progress.completedProjects` via `toggleProjectComplete`.
* **Future API Dependency:** `GET /api/projects`, `GET /api/projects/[slug]`, `GET /api/projects/[slug]/dataset`, `PATCH /api/projects/[slug]/progress` (including per-checklist items), `POST /api/projects/[slug]/submissions`.
* **Loading / Error / Empty States:** Skeleton cards/detail view; upload progress indicator for optional project attachments; `404` -> existing *"Project Not Found"*.
* **Auth Requirement:** Publicly browsable; checklist persistence, completion sync, and portfolio submissions require authentication.
* **Synchronization:** Updates `/projects` completion badge and `/achievements` `Portfolio Builder` milestone.

### 8. Achievements (`src/app/achievements/page.tsx`)
* **Current Data Source:** `ACHIEVEMENTS`, `ALL_LESSONS`, `progress` + duplicated `unlockedIds` memo.
* **Current State Management:** `useLearningProgress()` + `window.confirm` reset.
* **Future API Dependency:** `GET /api/users/me/achievements`, `GET /api/bookmarks`, `GET /api/activity`, `GET /api/streaks`, `GET /api/quiz-attempts`.
* **Loading / Error / Empty States:** Skeleton stat cards + badge grid; error banner with retry; existing empty Saved Lessons prompt.
* **Auth Requirement:** Requires authenticated session (or displays guest local badges with sign-in prompt).
* **Synchronization:** Removes duplicated client unlock rules by reading authoritative server `UserAchievement` rows.

### 9. User Profile, Settings & Preferences *(New Pages: `/profile`, `/settings`)*
* **Current State:** Does not exist.
* **Future API Dependency:** `GET /api/users/me`, `PATCH /api/users/me`, `GET /api/profile`, `PATCH /api/profile`, `GET /api/notification-preferences`, `PATCH /api/notification-preferences`, `GET /api/users/me/export`, `DELETE /api/users/me`.
* **UI Requirements:** Reuse `.card-surface` + `#0B1F3A` / `#10B981` palette; loading skeletons, form validation messages, save confirmation toasts, and typed confirmation modal for account deletion.
* **Auth Requirement:** Strictly authenticated (`401` redirects to `/login?next=/profile`).

### 10. Authentication Pages *(New Pages: `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`)*
* **Current State:** Does not exist.
* **Future API Dependency:** `/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/verify-email`.
* **UX & Sync:** Centered `.card-surface` auth layout matching `hero-grid-bg` branding; client-side validation + server field error display; post-login triggers `POST /api/progress/migrate-local` if local guest progress exists, then redirects to `next` URL or `/`.

### 11. Admin Dashboard & CMS *(New Route Group: `/admin/*`)*
* **Current State:** Does not exist.
* **Future API Dependency:** All `/api/admin/**` endpoints (`users`, `analytics`, `subjects`, `lessons`, `quizzes`, `practice`, `interviews`, `projects`, `achievements`, `audit-logs`, `settings`).
* **UI Requirements:** Separate admin sidebar layout, server/middleware role guard (`ADMIN` / `CONTENT_EDITOR`), paginated tables with search/filter, draft/publish status badges, live preview reusing `VisualDiagram` / `KnowledgeCheckQuiz`, and loading/error/empty states per table.
* **Auth Requirement:** Strictly `ADMIN` or `CONTENT_EDITOR`; unauthorized users redirected or shown `403`.
