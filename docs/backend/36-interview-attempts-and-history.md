# 36 — Interview Attempts, Server Scoring & Unified History

## 1. Schema Enhancements (`prisma/schema.prisma`)

Phase 7 added three fields to `InterviewAttempt` and extended `LearningActivityType`:
- `InterviewAttempt.categoryFilter` (`InterviewCategory?`)
- `InterviewAttempt.questionIds` (`Json?`) — ordered array of selected question IDs preserving exact question order across refresh/resume
- `InterviewAttempt.percentage` (`Int @default(0)`)
- `LearningActivityType`: added `INTERVIEW_PRACTICED`, `INTERVIEW_SUBMITTED`, `PROJECT_COMPLETED`, `PROJECT_SUBMITTED`

Note: `collectQualifyingDatesInTx` (`src/repositories/learner.repository.ts`) and `LearningActivityTypeSchema` (`src/lib/validations/progress.schema.ts`) recognize these new activity types so interview and portfolio milestones count toward daily streaks.

---

## 2. Quick-Check MCQ Attempt Flow

| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/interviews/mcq-attempts` | Required | Lists the learner's quick-check MCQ attempt history (`LESSON_QUICK_CHECK`) |
| `POST /api/interviews/mcq-attempts` | Required (`CSRF`) | Starts a `LESSON_QUICK_CHECK` attempt (`questionIds`, `lessonId`, filters, `count`) and returns `InterviewAttemptStartDto` without answer keys |
| `GET /api/interviews/mcq-attempts/[attemptId]` | Owner only (`403`) | Returns `InterviewAttemptStartDto` if `IN_PROGRESS` (no answer keys), or `InterviewAttemptDetailDto` if `SUBMITTED` |
| `POST /api/interviews/mcq-attempts/[attemptId]/submit` | Owner only (`403`, `CSRF`) | Grades submitted answers server-side and transitions attempt to `SUBMITTED` |

---

## 3. Server-Side Grading & Integrity Guards

Implemented in `evaluateInterviewSubmission` and `createInterviewService.submitAttempt` (`src/services/interview.service.ts`):
1. **Option & Question Ownership Verification:** Each submitted answer is verified against the attempt's `questions` list and each question's own `options`. Submitting a foreign `questionId` or an `optionId` from a different question fails with `400 BadRequestError`.
2. **Saved Response Merging:** When final answers omit a question previously saved incrementally (e.g., during Mock Interviews), the stored response is preserved cleanly; submitted answers always take precedence.
3. **Score & Percentage Calculation:** `score` counts exact `option.isCorrect === true` matches; `percentage = Math.round((score / total) * 100)`.
4. **Idempotent Submission:** Submitting an already-`SUBMITTED` attempt returns `alreadySubmitted: true` with the persisted score/breakdown and does **not** emit duplicate `INTERVIEW_SUBMITTED` activity events.

---

## 4. Unified Interview History

`GET /api/interviews/history` (`InterviewHistoryQuerySchema`):
- Returns paginated `InterviewAttemptDetailDto[]` scoped strictly to the authenticated `userId`.
- Supports filters: `mode` (`LESSON_QUICK_CHECK` | `MOCK_QUIZ`), `category`, `subject`, `from` (ISO datetime), `to` (ISO datetime), `page`, `limit <= 50`.
