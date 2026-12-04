# 29 — Quiz API Specification

## 1. Learner & Public Quiz Endpoints

All endpoints use [`learnerSuccess` / `learnerError`](../../src/server/http/learnerResponse.ts), derive identity strictly from server-side session cookies, and never return `isCorrect`, `correctOptionId`, or `explanation` prior to submission.

| Method | Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/quizzes` | Optional | List `PUBLISHED` quizzes under published lessons & subjects (`?search=`, `?subject=`, `?lessonId=`, `?page=`, `?limit=`, `?sort=`, `?order=`) |
| `GET` | `/api/quizzes/[id]` | Optional | Fetch quiz detail, instructions, passing threshold, limits, and stripped questions/options (`id`, `label`, `sortOrder` only) |
| `POST` | `/api/quizzes/[id]/attempts` | Required | Start a new quiz attempt or resume existing non-expired `IN_PROGRESS` attempt (`{ forceNew?: boolean }`) |
| `GET` | `/api/quiz-attempts` | Required | Fetch authenticated learner's submitted/expired attempt history (`?quizId=`, `?subject=`, `?passed=`, `?page=`, `?limit=`) |
| `GET` | `/api/quiz-attempts/[attemptId]` | Required | Fetch owner-only detailed review of an attempt (answers/explanations revealed ONLY when `status === "SUBMITTED"`) |
| `POST` | `/api/quiz-attempts/[attemptId]/submit` | Required | Submit answers (`{ answers: [{ questionId, selectedOptionId }] }`), score on server, persist responses, return review & feedback |

### Admin & Content Editor Quiz Endpoints

| Method | Path | Allowed Roles | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/quizzes` | `CONTENT_EDITOR`, `ADMIN` | List quizzes across statuses |
| `POST` | `/api/admin/quizzes` | `CONTENT_EDITOR`, `ADMIN` | Create quiz (`CONTENT_EDITOR` restricted to `DRAFT` / `IN_REVIEW`) |
| `GET` | `/api/admin/quizzes/[id]` | `CONTENT_EDITOR`, `ADMIN` | Inspect full quiz with answer keys & explanations |
| `PATCH` | `/api/admin/quizzes/[id]` | `CONTENT_EDITOR`, `ADMIN` | Update quiz fields/questions (`PUBLISH_FORBIDDEN` if editor attempts publish/archive) |
| `DELETE` | `/api/admin/quizzes/[id]` | `ADMIN` only | Delete quiz |
| `POST` | `/api/admin/quizzes/[id]/publish` | `ADMIN` only | Publish quiz and invalidate curriculum cache |

### Example Request & Response (`POST /api/quiz-attempts/[attemptId]/submit`)

**Request:**

```json
{
  "answers": [
    { "questionId": "q_1", "selectedOptionId": "opt_1a" },
    { "questionId": "q_2", "selectedOptionId": "opt_2b" }
  ]
}
```

**Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Quiz submitted successfully",
  "data": {
    "id": "att_1",
    "quizId": "quiz_1",
    "quizTitle": "Analytics Basics Check",
    "attemptNumber": 1,
    "status": "SUBMITTED",
    "score": 2,
    "maxScore": 3,
    "totalQuestions": 2,
    "correctCount": 1,
    "incorrectCount": 1,
    "unansweredCount": 0,
    "percentage": 67,
    "passed": true,
    "passingScorePct": 60,
    "responses": [
      {
        "questionId": "q_1",
        "prompt": "What is the first step in analysis?",
        "points": 2,
        "earnedPoints": 2,
        "selectedOptionId": "opt_1a",
        "correctOptionId": "opt_1a",
        "isCorrect": true,
        "explanation": "Start with a clear business question."
      }
    ]
  }
}
```
