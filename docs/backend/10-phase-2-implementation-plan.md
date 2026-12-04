# 10 – Phase 2 Implementation Plan & Security Readiness Review

---

## Part A: Security & Production Readiness Review

### Existing Frontend Practices & Risks Identified
1. **Client-Side Answer Keys (`HIGH`):** `KnowledgeCheckQuiz.tsx`, `InterviewQuestionsSection.tsx`, `src/app/interviews/page.tsx`, and `src/app/practice/page.tsx` currently receive `correctIndex` and `acceptedAnswers` in client JavaScript bundles and grade submissions in the browser. Any user can inspect DevTools/source to read answers. **Fix:** Move grading and `normalizeAnswer()` validation to server Route Handlers and strip answer keys from public `GET` DTOs.
2. **Client-Trusting Progress Mutations (`HIGH`):** Currently `progressService.ts` trusts whatever is in `localStorage` (`datapath_learner_progress_v1`). **Fix:** On backend migration (`POST /api/progress/migrate-local`), enforce strict Zod schema validation, cap array sizes, verify all IDs exist in DB, and derive `userId` strictly from the verified session cookie.
3. **Quiz Score Overwrite (`LOW`):** `recordQuizScore` in `LearningContext.tsx` overwrites previous scores instead of preserving `Best Saved Score`. **Fix:** Store immutable `QuizAttempt` rows on the server and compute `MAX(score)` cleanly.
4. **No Rate Limiting / Input Sanitization on Future Forms (`MEDIUM`):** Existing search/practice inputs run purely locally; once connected to APIs, they need server-side validation, rate limiting, and XSS-safe rendering (note: React JSX escapes text by default, so never introduce `dangerouslySetInnerHTML` for user-submitted markdown/notes or admin rich text).

### Production Security Requirements
* **Password Hashing:** Use `argon2id` (preferred) or `bcrypt` (cost >= 12) with per-user salts; never log or return `passwordHash`.
* **Secure Session Cookies:** Random 256-bit opaque session token stored as a SHA-256 hash (`Session.tokenHash`) in PostgreSQL; cookie flags: `HttpOnly`, `Secure` (in production), `SameSite=Lax`, `Path=/`, bounded `Max-Age` (e.g., 7–14 days with sliding refresh).
* **Authentication & Authorization:** Server-side `getSessionUser()` helper checking `Session.expiresAt > now()` and `revokedAt IS NULL` and `User.status === 'ACTIVE'`. Every personal route derives `userId` from session; every `/api/admin/*` route enforces `requireRole(...)`.
* **Request Validation:** Zod schemas on all `POST`/`PATCH`/`DELETE` bodies and query params; reject unexpected properties (`.strict()` on sensitive endpoints like profile/auth).
* **Rate Limiting:** Sliding-window rate limits (Redis / Upstash / edge limiter) on `/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/reset-password` (e.g., 5–10 attempts / 15 min per IP+email), and `/api/practice/*/submissions`.
* **CSRF Protection:** `SameSite=Lax` cookies + `Origin`/`Host` header verification on all state-changing (`POST`/`PATCH`/`DELETE`) requests.
* **XSS Protection:** Avoid `dangerouslySetInnerHTML`; validate `https://` scheme on user-submitted `githubUrl`/`liveUrl` (block `javascript:` / `data:` URLs); configure Content-Security-Policy (`CSP`) headers in `next.config.ts` or middleware.
* **SQL Injection Prevention:** Use Prisma parameterized queries exclusively; disallow raw string interpolation (`$queryRawUnsafe`).
* **File Upload Validation:** Presigned direct-to-cloud uploads (S3/R2/Vercel Blob) with strict MIME allowlist (`image/png`, `image/jpeg`, `image/webp`, `application/pdf`, `.pbix` if allowed), max file size (e.g., 5–10 MB), random UUID object keys (never user-controlled paths), and `Content-Disposition: attachment` on downloads.
* **Sensitive Data & Error Handling:** Keep `DATABASE_URL`, session secrets, email API keys, and storage credentials strictly in server `.env` (never `NEXT_PUBLIC_*`). Return generic error messages on auth (`"Invalid email or password"`) and `500` responses without stack traces.
* **Database Backups:** Automated daily PostgreSQL snapshots + Point-in-Time Recovery (PITR) + tested restore drills before launch.
* **Logging & Monitoring:** Structured JSON logs (`pino`) with correlation `requestId` (redacting passwords, tokens, cookies); Sentry for unhandled errors; immutable `AuditLog` table for login failures, password resets, role changes, and admin CMS mutations.
* **User Data Export & Account Deletion:** Implement `GET /api/users/me/export` (full JSON export) and `DELETE /api/users/me` (session revocation + PII anonymization/deletion while protecting against deleting the last `ADMIN`).

---

## Part B: Step-by-Step Phase 2 Implementation Plan

### Step 1 – Dependencies, Environment & Database Foundation (**P0**)
1. Install core backend packages: `prisma`, `@prisma/client`, `zod`, `bcryptjs` (or `@node-rs/argon2`), and email/storage SDKs (e.g., `resend`).
2. Configure `.env` and `.env.example` (`DATABASE_URL`, `AUTH_SECRET`, `EMAIL_API_KEY`, `STORAGE_*`, `APP_URL`) and ensure `.env` is ignored in `.gitignore`.
3. Create `prisma/schema.prisma` implementing the models from `06-database-design.md`, run initial migration (`prisma migrate dev`), and create a singleton Prisma client in `src/server/db/prisma.ts`.

### Step 2 – Deterministic Seed Script from Existing `src/data/*` (**P0**)
1. Write `prisma/seed.ts` importing `SUBJECTS`, `ALL_LESSONS`, `PRACTICE_CHALLENGES`, `ALL_INTERVIEW_ENTRIES`, `PORTFOLIO_PROJECTS`, `ACHIEVEMENTS`, and `DATA_FACTS` directly from `src/data/` (zero content loss!).
2. Seed all 10 subjects, 144 lessons + quizzes, 11 practice challenges, 367 interview questions + 274 quick checks, 8 projects + checklist items, 9 achievements, and default `SystemSetting` entries idempotently (`upsert`).
3. Verify seed counts match Phase 1 audit totals (10 subjects, 144 lessons, 367 interview questions, 274 quick checks, 11 challenges, 8 projects, 9 achievements).

### Step 3 – Auth, Sessions, RBAC & Validation Infrastructure (**P0**)
1. Build `src/server/validators/*` (Zod schemas) and `src/server/errors/AppError.ts` + standard JSON error responder.
2. Build `src/server/auth/` (`password.ts`, `session.ts`, `tokens.ts`, `guards.ts` with `requireAuth`, `requireRole`, CSRF origin check, and rate-limiter).
3. Implement `/api/auth/*` Route Handlers (`register`, `login`, `logout`, `forgot-password`, `reset-password`, `verify-email`, `session`) + Email integration.

### Step 4 – Core Learner APIs & `localStorage` Migration (**P0 / P1**)
1. Build Services & Repositories (`src/server/services/`, `src/server/repositories/`):
   - `CurriculumService` (stripping quiz/interview answer keys and `acceptedAnswers` on learner DTOs).
   - `ProgressService` (lesson progress, reading %, bookmarks, daily `LearningActivity`, `LearningStreak`, and idempotent `migrateLocalProgress`).
   - `QuizService` (attempt creation, server-side scoring, history).
   - `PracticeService` (server-side `normalizeAnswer()` validation, submission history).
   - `InterviewService` (practiced toggle, randomized mock quiz creation, server-side grading, history).
   - `ProjectService` (checklist progress, completion %, portfolio submission links).
   - `AchievementService` (centralized rule evaluator replacing duplicated UI memos + `Notification` creation).
2. Implement all Learner Route Handlers under `src/app/api/*` as specified in `07-api-specification.md`.

### Step 5 – Frontend Integration & Auth/Profile Pages (**P1**)
1. Update `LearningContext.tsx` and `progressService.ts` to hydrate from `/api/auth/session` + `/api/progress` when logged in, trigger `/api/progress/migrate-local` once on login, and preserve guest `localStorage` fallback when logged out.
2. Update `KnowledgeCheckQuiz.tsx`, `InterviewQuestionsSection.tsx`, `src/app/interviews/page.tsx`, `src/app/practice/page.tsx`, and `src/app/projects/[slug]/page.tsx` to call server submission/progress APIs and add Retry-Incorrect / Practice History / Reading Progress Bar / Activity Calendar & Streak UI cleanly without breaking existing styling.
3. Build `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/profile`, `/settings`, and `/help` pages matching the existing Learn Rubi design system.

### Step 6 – Admin Interface & Content CMS (**P2**)
1. Implement `/api/admin/*` endpoints with `ADMIN` / `CONTENT_EDITOR` RBAC and `AuditLog` persistence.
2. Build `/admin` layout + pages for Dashboard, Users, Subjects, Lessons, Quizzes, Practice Challenges, Interview Questions, Projects, Achievements, Analytics, and Settings.

### Step 7 – Automated Testing & Production Hardening (**P1 / P2**)
1. Add integration tests for auth/RBAC boundaries (IDOR checks, privilege escalation, answer-key stripping, server quiz scoring, `localStorage` migration idempotency).
2. Configure security headers (`CSP`, `X-Frame-Options`, `Referrer-Policy`), Sentry logging, database backup schedule, and run full `tsc --noEmit`, `eslint`, and `next build` checks before deployment.
