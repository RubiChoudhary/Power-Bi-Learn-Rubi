# 33 — Quiz & Practice Security Architecture

## 1. Pre-Submission Answer-Key Protection

- **Lesson API Hardening:** Updated [`src/types/curriculum.ts`](../../src/types/curriculum.ts) and [`src/repositories/lesson.repository.ts`](../../src/repositories/lesson.repository.ts) so `GET /api/lessons/[slug]` returns a stripped `LessonQuizPublicDto` (`id`, `prompt`, `points`, and `{ id, label }` options only — zero `correctIndex`, zero `isCorrect`, and zero `explanation`).
- **Quiz Endpoints:** `GET /api/quizzes`, `GET /api/quizzes/[id]`, and `POST /api/quizzes/[id]/attempts` project public DTOs via `mapQuizPublicQuestions()`, stripping all answer keys and explanations.
- **Expired & Active Attempt Protection:** `GET /api/quiz-attempts/[attemptId]` reveals `correctOptionId`, `isCorrect`, and `explanation` **only** when `attempt.status === "SUBMITTED"`. Active (`IN_PROGRESS`) and `EXPIRED` attempts return `responses: []`.
- **Practice Endpoints:** `acceptedAnswers` never appears in any learner DTO; `solutionCode` and `explanation` stay omitted in `GET /api/practice` until the learner solves the challenge (`solvedByCurrentUser === true`).

---

## 2. Authentication, Ownership, Timing & Server Authority

- All attempt starts, quiz submissions, quiz history, practice submissions, and practice history routes call `requireAuth()` and bind every database query to `user.id` from the HTTP-only session cookie (`learn_rubi_session`).
- All state-changing endpoints (`POST`, `PATCH`, `DELETE`) enforce `assertSameOrigin(request)` CSRF origin verification.
- Client requests cannot supply `score`, `passed`, `isCorrect`, `userId`, or custom deadlines (`SubmitQuizAttemptSchema` & `SubmitPracticeSchema` use `.strict()`).
- Server validates every submitted `questionId` belongs to the attempt's `Quiz` and every non-null `selectedOptionId` belongs to that `questionId`.
- Server persists `expiresAt = startedAt + timeLimitSeconds * 1000` at attempt creation and rejects late submissions with `409 QUIZ_ATTEMPT_EXPIRED`.
- Cross-user access on `submitAttempt`, `getAttemptReview`, and `getSubmissionById` is rejected with `403 Forbidden`.
- Content Editors (`CONTENT_EDITOR`) can author/update `DRAFT`/`IN_REVIEW` quizzes and challenges, while publishing, archiving, and deleting remain strictly restricted to `ADMIN` (`403 PUBLISH_FORBIDDEN` / `403`).
