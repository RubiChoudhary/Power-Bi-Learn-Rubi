# 51 — Admin Quiz & Practice Management

## 1. Quiz Administration (`/api/admin/quizzes/**`)

| Endpoint | Methods | Permitted Roles | Behavior |
| :--- | :--- | :--- | :--- |
| `/api/admin/quizzes` | `GET`, `POST` | `CONTENT_EDITOR` (draft), `ADMIN` | Search, filter by subject/lesson/status, and create quizzes with questions/options/points/passingScorePct/maxAttempts/timeLimitSeconds |
| `/api/admin/quizzes/[id]` | `GET`, `PATCH`, `DELETE` | `GET`/`PATCH`: Editor/Admin; `DELETE`: `ADMIN` | Full CMS view including `isCorrect` flags and explanations (stripped on all learner endpoints) |
| `/api/admin/quizzes/[id]/publish` | `POST` | `ADMIN` only | Rejects publishing quizzes without valid questions/correct options (`PUBLISH_FORBIDDEN` for Editors) |

### Safeguards
- Answer keys (`QuizOption.isCorrect`) and rationales remain strictly hidden on learner APIs prior to attempt submission.
- Historical `QuizAttempt` and `QuizResponse` rows remain preserved even if quiz status changes to `DRAFT` or `ARCHIVED`.

---

## 2. Practice Challenge Administration (`/api/admin/practice/**`)

| Endpoint | Methods | Permitted Roles | Behavior |
| :--- | :--- | :--- | :--- |
| `/api/admin/practice` | `GET`, `POST` | `CONTENT_EDITOR` (draft), `ADMIN` | Filter by track/level/status and create challenges (`EXACT_NORMALIZED`, `MULTIPLE_CHOICE`, or `MANUAL_REVIEW`) |
| `/api/admin/practice/[id]` | `GET`, `PATCH`, `DELETE` | `GET`/`PATCH`: Editor/Admin; `DELETE`: `ADMIN` | Full CMS view including `acceptedAnswers` and `solutionCode` |
| `/api/admin/practice/[id]/publish` | `POST` | `ADMIN` only | Admin-only publishing workflow |

### Safeguards
- No untrusted code is ever executed on the server; verification relies on `normalizeAnswer()` comparison, MCQ option matching, or queued manual review.
- `acceptedAnswers` are never returned to learner endpoints; `solutionCode` is revealed only after solving.
