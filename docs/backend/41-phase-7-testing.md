# 41 — Phase 7 Testing & Verification Report

## 1. Automated Verification Summary

| Check | Command | Outcome | Notes |
| :--- | :--- | :--- | :--- |
| Phase 7 Career & Project Tests | `npm run test:career` | Passed (`9/9` tests, `0` failures) | Validates strict Zod schemas, hidden MCQ ground truth pre-submission, `"Mark Practised"` tracking, mock attempt start/save/grade/idempotency, history scoping, checklist-computed project percentage & transitions, cross-project/cross-user guards, submission review lock, and Admin/Editor RBAC |
| Phase 6 Regression Tests | `npm run test:assessment` | Passed (`3/3` tests, `0` failures) | Confirms quizzes, weighted scoring, practice challenges, and RBAC remain green |
| Phase 5 Regression Tests | `npm run test:learner` | Passed (`7/7` tests, `0` failures) | Confirms learner profile, progress, bookmarks, streaks, dashboard, and migration remain green |
| Phase 4 Regression Tests | `npm run test:curriculum` | Passed (`3/3` tests, `0` failures) | Confirms curriculum endpoints and updated `LessonInterviewQuestionDto` contract remain green |
| Phase 3 Regression Tests | `npm run test:auth` | Passed (`6/6` tests, `0` failures) | Confirms registration, verification, password reset, session revocation, RBAC, CSRF, and rate limiting remain green |
| Prisma Validate & Generate | `npx prisma validate` / `npx prisma generate` | Passed (`0` errors) | Validated with temporary in-memory `DATABASE_URL`; `@prisma/client` regenerated with Phase 7 enums & fields |
| TypeScript Check | `npx tsc --noEmit` | Passed (`0` errors) | Full project TypeScript check after final Phase 7 changes |
| ESLint Check | `npx eslint ...` (all Phase 7 files & `tests/career.test.ts`) | Passed (`0` errors, `0` warnings) | Clean lint pass across backend, API routes, frontend pages, context, and tests |
| Production Next.js Build | `npm run build` | Passed (`0` errors, `59` static worker pages generated) | All Phase 7 API routes, `/interviews`, `/projects`, and `/projects/[slug]` compiled cleanly |
| Live PostgreSQL Migrations & DB HTTP E2E | `prisma migrate dev` / live HTTP calls | **Blocked** | `.env` with `DATABASE_URL` is not configured in this environment |

---

## 2. Key Scenarios Verified (`tests/career.test.ts`)

1. **Validation & Abuse Prevention**
   - `UpdateProjectProgressSchema` rejects `completionPct` overrides and empty bodies.
   - `CreateProjectSubmissionSchema` rejects `javascript:` / `ftp:` URLs and empty submissions.
   - `CreateAdminInterviewSchema` enforces valid slug format and required pedagogical fields.
2. **Interview Security & Practice Flow**
   - Public `/api/interviews/questions` and `GET /api/interviews/questions/[id]` keep reference answers (`sampleAnswer`, `whatInterviewerLooksFor`) readable while stripping `isCorrect`, `correctIndex`, and `quickCheckExplanation`.
   - `togglePracticed` logs `LearningActivityType.INTERVIEW_PRACTICED` and filters `"practiced"` vs `"unpracticed"`.
   - `startAttempt` / `getAttemptDetail` hide answer keys while `IN_PROGRESS`.
   - `saveMockResponses` enforces attempt ownership (`403`), blocks post-submit edits (`409`), and rejects foreign question/option IDs (`400`).
   - `submitAttempt` computes authoritative scores/percentages, reveals `correctOptionId` + explanation only after submission, enforces idempotency (`alreadySubmitted: true` without duplicate activity events), and scopes `listHistory` strictly to the owner.
3. **Portfolio Projects, Checklists & Submissions**
   - `listPublicProjects` excludes `DRAFT` projects (`404` on direct detail).
   - `startOrResumeProject` updates `lastAccessedAt` and never downgrades `COMPLETED` back to `IN_PROGRESS`.
   - `toggleChecklistItem` calculates `completionPct` (`25% -> 100% -> 75%`), automatically toggles `COMPLETED`/`IN_PROGRESS`, logs `PROJECT_COMPLETED` once, and rejects cross-project `checklistItemId` (`404`).
   - `createSubmission`, `getSubmissionById`, and `updateSubmission` enforce owner checks (`403`) and lock modifications once status becomes `REVIEWED` (`409`).
4. **Admin & Content Editor RBAC**
   - `CONTENT_EDITOR` can create draft questions and update project/question content; `ADMIN` only can publish (`POST /publish`) or delete (`DELETE`) questions/projects.

---

## 3. Environment Setup Notes

- Set `DATABASE_URL` in `.env`, run `npx prisma migrate dev --name phase_7_career_prep` (or `npx prisma migrate deploy`), and run `npm run db:seed` to persist all 367 interview questions and 8 portfolio projects into PostgreSQL.
