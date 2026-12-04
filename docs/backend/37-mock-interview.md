# 37 — Mock Interview Engine & Frontend Integration

## 1. Mock Interview Endpoints

| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/interviews/mock-attempts` | Required | Lists recent `MOCK_QUIZ` attempts for the signed-in learner |
| `POST /api/interviews/mock-attempts` | Required (`CSRF`) | Samples up to `count` (`1..25`) published quick-check questions matching `subjectSlug`, `difficulty`, and `category` using `crypto.randomInt` Fisher-Yates shuffling (`shuffleWithCrypto`) |
| `GET /api/interviews/mock-attempts/[attemptId]` | Owner only (`403`) | Resumes an `IN_PROGRESS` session (including `savedResponses`) or shows the post-submit review |
| `POST /api/interviews/mock-attempts/[attemptId]/responses` | Owner only (`403`, `CSRF`) | Persists incremental selections (`SaveMockResponsesSchema`) while status is `IN_PROGRESS` (`409 ALREADY_SUBMITTED` afterward) |
| `POST /api/interviews/mock-attempts/[attemptId]/submit` | Owner only (`403`, `CSRF`) | Finalizes mock quiz, computes score/percentage, logs `INTERVIEW_SUBMITTED`, and returns full per-question feedback & lesson review links (`lessonUrl`) |

---

## 2. Frontend Integration

1. **`src/components/sections/InterviewQuestionsSection.tsx`**
   - Uses `LessonInterviewQuestionDto` (options contain `{ id, label }`, zero client-side answer keys).
   - Clicking an option while signed in starts a single-question `POST /api/interviews/mcq-attempts` and grades via `POST /api/interviews/mcq-attempts/[attemptId]/submit`, displaying the server-returned explanation and correctness badge.
   - Preserves clean guest fallback prompt when unauthenticated.
2. **`src/app/interviews/page.tsx`**
   - **Q&A Bank Tab:** Reads `/api/interviews` summary and `/api/interviews/questions` with debounced search, subject, category, difficulty, and practice-status filtering, plus server-backed inline Quick-Check MCQ grading and `Mark Practised` synchronization.
   - **Mock Interview Tab:** Configures subject/difficulty/category/question-count via `/api/interviews/mock-attempts`, saves answers incrementally via `/responses`, grades via `/submit`, renders per-question breakdown + lesson links, and lists previous attempts from `/api/interviews/history`.
3. **`src/context/LearningContext.tsx`**
   - Hydrates `progress.practicedInterviews` from `/api/interviews/questions?status=practiced&limit=50` when signed in and persists `toggleInterviewPracticed` to `POST /api/interviews/questions/[id]/practice` with optimistic UI updates and rollback on errors.
