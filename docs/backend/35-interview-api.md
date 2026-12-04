# 35 — Phase 7 Interview Preparation APIs

## 1. Overview

Phase 7 moves Interview Preparation from static lesson/array reads to PostgreSQL-backed REST APIs under `/api/interviews/**` and `/api/admin/interviews/**`, while keeping guest exploration seamless via localStorage fallback.

### Security Model: Reference Answers vs MCQ Answer Keys
- **Readable Self-Study Guidance:** `whatInterviewerLooksFor`, `sampleAnswer`, `keyPoints`, and `followUpTip` remain readable in both `/api/interviews/questions` and `LessonDetailDto.interviewQuestions` so learners can self-study Q&A banks immediately.
- **Hidden MCQ Ground Truth Prior to Submission:** For questions that include a quick-check MCQ (`quickCheck`), `isCorrect`, `correctIndex`, and `quickCheckExplanation` are **strictly stripped** in:
  - `mapQuestionToPublicDto` (`src/repositories/interview.repository.ts`)
  - `mapQuestionToAttemptItem` (`src/repositories/interview.repository.ts`)
  - `LessonDetailDto.interviewQuestions` (`src/repositories/lesson.repository.ts` & `src/types/curriculum.ts`)
- Ground truth (`correctOptionId`, `explanation`, and per-option `isCorrect`) is returned **only** after an MCQ or Mock Interview attempt reaches `SUBMITTED`.

---

## 2. Public & Learner Interview Endpoints

| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/interviews` | Optional | Hub overview (`totalQuestions`, `totalQuickChecks`, optional per-user `practicedCount`, category counts, subject counts) |
| `GET /api/interviews/categories` | Optional | Category taxonomy with total and quick-check counts |
| `GET /api/interviews/questions` | Optional | Searchable, filterable, paginated Q&A bank (`search`, `subject`, `difficulty`, `category`, `status=all\|practiced\|unpracticed`, `hasQuickCheck=true\|false`, `page`, `limit <= 50`) |
| `GET /api/interviews/questions/[id]` | Optional | Single question detail by CUID `id` or `slug` (returns `404` if draft or parent lesson/subject unpublished) |
| `POST /api/interviews/questions/[id]/practice` | Required (`CSRF`) | Marks or unmarks a question as practised via `ToggleInterviewPracticedSchema` (`{ practiced: boolean }`) and records `INTERVIEW_PRACTICED` activity for streaks |

---

## 3. Admin & Content Editor Endpoints

| Endpoint | Auth & Role | Purpose |
| :--- | :--- | :--- |
| `POST /api/admin/interviews` | `ADMIN` or `CONTENT_EDITOR` | Creates an interview question with optional quick-check MCQ options (`CONTENT_EDITOR` restricted to `DRAFT`) |
| `PATCH /api/admin/interviews/[id]` | `ADMIN` or `CONTENT_EDITOR` | Updates question copy, difficulty, category, or options (`CONTENT_EDITOR` blocked from `PUBLISHED`/`ARCHIVED` transitions with `403 PUBLISH_FORBIDDEN`) |
| `POST /api/admin/interviews/[id]/publish` | `ADMIN` only | Publishes a question and logs `INTERVIEW_PUBLISHED` audit entry |
| `DELETE /api/admin/interviews/[id]` | `ADMIN` only | Deletes an interview question and logs `INTERVIEW_DELETE` audit entry |
