# 34 — Phase 6 Testing & Verification Report

## 1. Automated Verification Summary

| Check | Command | Outcome | Notes |
| :--- | :--- | :--- | :--- |
| Phase 6 Quiz & Practice Tests | `npm run test:assessment` | Passed (`3/3` tests, `0` failures) | Validates strict Zod schemas, pre-submit answer stripping, weighted server scoring, limit/timeout enforcement, idempotent final submit, practice normalization & manual review, and Admin/Editor RBAC |
| Phase 5 Learner Regression Tests | `npm run test:learner` | Passed (`7/7` tests, `0` failures) | Confirms profile, progress, bookmarks, streaks, dashboard, and migration remain green |
| Phase 4 Curriculum Regression Tests | `npm run test:curriculum` | Passed (`3/3` tests, `0` failures) | Confirms updated `LessonDetailDto.quiz` contract and curriculum services remain green |
| Phase 3 Auth & RBAC Regression Tests | `npm run test:auth` | Passed (`6/6` tests, `0` failures) | Confirms auth, hashing, CSRF, and rate limiting remain green |
| Prisma Validate & Generate | `npx prisma validate` / `npx prisma generate` | Passed (`0` errors) | Validated with temporary in-memory `DATABASE_URL`; `@prisma/client` regenerated with Phase 6 enums & fields |
| TypeScript Check | `npx tsc --noEmit` | Passed (`0` errors) | Full codebase type check |
| ESLint Check | `npx eslint ...` (all Phase 6 files) | Passed (`0` errors, `0` warnings) | Clean lint pass across backend & frontend files |
| Production Next.js Build | `npm run build` | Passed (`0` errors, `50` routes generated) | Built outside sandbox for Windows Turbopack junction support; all Phase 6 public, learner, and admin routes compiled |
| Live PostgreSQL Migrations & DB HTTP E2E | `prisma migrate dev` / live HTTP calls | **Blocked** | `.env` with `DATABASE_URL` has not been configured yet on this environment |

---

## 2. Key Test Scenarios Verified (`tests/assessment.test.ts`)

1. **Answer-Key & Solution Stripping**
   - Serialized `GET /api/quizzes/[id]` payload contains zero occurrences of `isCorrect` or question explanations.
   - Serialized `GET /api/practice` payload contains zero `acceptedAnswers` and hides `solutionCode` for unsolved challenges.
   - Draft quizzes and draft practice challenges return `404` publicly.
2. **Quiz Attempts, Validation, Scoring, Limits & Timing**
   - Reuses active non-expired `IN_PROGRESS` attempt on restart (prevents duplicates on browser refresh).
   - Rejects foreign `questionId` (`400`) and mismatched `selectedOptionId` belonging to another question (`400`).
   - Computes weighted scores (`2 + 0 = 2 / 3 = 67%`), marks `passed = true` vs `passingScorePct = 60`, and logs `QUIZ_SUBMITTED`.
   - Returns `alreadySubmitted: true` idempotently on duplicate submission without duplicate activity entries.
   - Marks timed attempts `EXPIRED` when `now > expiresAt`, returns `409 QUIZ_ATTEMPT_EXPIRED`, never reveals answers on expired review, and enforces `maxAttempts` (`409 MAX_ATTEMPTS_REACHED`).
   - Blocks cross-user submit/review (`403`).
3. **Practice Evaluation, Manual Review, Retries & RBAC**
   - Validates normalized SQL (`status = "Completed"` with extra whitespace/semicolon -> `isCorrect: true`, `score: 100`, reveals `solutionCode`).
   - Marks `MANUAL_REVIEW` challenges `PENDING_REVIEW` (`score: 0`, `isCorrect: false`).
   - Enforces `maxAttempts` retries (`409 MAX_ATTEMPTS_REACHED`) and blocks cross-user submission inspection (`403`).
   - Enforces `CONTENT_EDITOR` draft-only restriction (`PUBLISH_FORBIDDEN`) and `ADMIN`-only publishing.

---

## 3. Environment Requirements & Known Limitations

- Configure `.env` with a valid PostgreSQL `DATABASE_URL`, then run `npx prisma migrate dev` and `npm run db:seed` to create and populate the updated tables (`Quiz`, `QuizQuestion`, `QuizOption`, `QuizAttempt`, `PracticeChallenge`, `PracticeSubmission`).
- Interview Practice, Portfolio Projects, Achievements unlocking, and Notifications remain scoped to future phases cleanly without affecting existing guest mode.
