# 30 — Quiz Attempts, Timing, Limits & Server-Side Scoring

## 1. Schema Extensions (`prisma/schema.prisma`)

Reused existing tables: `Quiz`, `QuizQuestion`, `QuizOption`, `QuizAttempt`, `QuizResponse`.

Non-destructive Phase 6 additions:
- Extended `AttemptStatus`: `IN_PROGRESS`, `SUBMITTED`, `EXPIRED`, `ABANDONED`.
- `Quiz`: optional nullable columns `description`, `instructions`, `maxAttempts`, `timeLimitSeconds`.
- `QuizQuestion`: `points Int @default(1)`.
- `QuizAttempt`: `attemptNumber Int @default(1)`, `maxScore Int @default(0)`, `percentage Int @default(0)`, `expiresAt DateTime?`.
- `LearningActivityType`: added `QUIZ_SUBMITTED` & `PRACTICE_SUBMITTED`.

---

## 2. Attempt Lifecycle & Anti-Duplication

1. **Starting/Resuming (`startAttempt`):**
   - Verifies quiz `status = PUBLISHED` under published non-deleted `Lesson` and published `Subject`.
   - Checks for an existing `IN_PROGRESS` attempt for `(userId, quizId)`. If found and not expired (unless `forceNew: true` is passed for retry), returns the active attempt (`reusedActiveAttempt: true`) so browser refreshes or double-clicks do not create duplicate attempts.
   - If the active attempt passed `expiresAt`, marks it `EXPIRED`.
   - Enforces `quiz.maxAttempts` if configured (`409 MAX_ATTEMPTS_REACHED`).
   - Computes server-side deadline `expiresAt = startedAt + timeLimitSeconds * 1000` when `timeLimitSeconds` is set.

2. **Server-Side Scoring (`evaluateQuizSubmission` in [`src/services/quiz.service.ts`](../../src/services/quiz.service.ts)):**
   - Rejects duplicate `questionId` entries or `questionId`s belonging to another quiz (`400`).
   - Rejects any `selectedOptionId` that does not belong to that exact `questionId` (`400`).
   - Computes earned points (`q.points` if `selectedOption.isCorrect`, else `0`), `maxScore`, `percentage = Math.round((score / maxScore) * 100)`, and `passed = percentage >= passingScorePct`.
   - Inside `submitAttemptTx`, uses atomic `updateMany({ where: { id, userId, status: "IN_PROGRESS" } })` inside `prisma.$transaction`:
     - Simultaneous or duplicate submit requests return the already-submitted result with `alreadySubmitted: true` without double-counting `LearningActivity.quizzesSubmitted` or logging duplicate `QUIZ_SUBMITTED` events.
   - Rejects submissions after `expiresAt` with `409 QUIZ_ATTEMPT_EXPIRED`.

3. **Progress Isolation Rule:**
   - Quiz submission updates `LearningActivity.quizzesSubmitted` and `LearningActivityEvent(QUIZ_SUBMITTED)`, while leaving `LessonProgress.status` untouched so lessons are never marked complete merely by taking a quiz.
