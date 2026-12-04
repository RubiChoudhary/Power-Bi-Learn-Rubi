# 31 — Practice Zone API Specification

## 1. Learner & Public Endpoints

Source data audit confirmed 11 seed challenges in [`src/data/practiceChallenges.ts`](../../src/data/practiceChallenges.ts) spanning `EXCEL`, `SQL`, `PYTHON`, `STATISTICS`, `POWER_BI`, and `DAX`, persisted in PostgreSQL `PracticeChallenge` & `PracticeSubmission`.

| Method | Path | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/practice` | Optional | List `PUBLISHED` practice challenges (`?search=`, `?track=`, `?level=`, `?page=`, `?limit=`, `?sort=`, `?order=`). Hides `acceptedAnswers` and leaves `solutionCode`/`explanation` hidden unless solved by current user |
| `GET` | `/api/practice/[id]` | Optional | Fetch challenge by ID or slug. `?revealSolution=true` reveals `solutionCode`/`explanation` only to authenticated learners |
| `POST` | `/api/practice/[id]/submissions` | Required | Evaluate submitted answer server-side, store `PracticeSubmission`, update `PracticeSubmitted` activity when appropriate, return result & feedback |
| `GET` | `/api/practice/submissions` | Required | Paginated submission history for current learner (`?challengeId=`, `?track=`, `?isCorrect=`, `?page=`, `?limit=`) |
| `GET` | `/api/practice/submissions/[submissionId]` | Required | Fetch single submission detail (strictly owner-verified; `403` on cross-user access) |

### Admin & Content Editor Endpoints
- `GET` / `POST` `/api/admin/practice` (`CONTENT_EDITOR` draft/in-review, `ADMIN` full access)
- `PATCH` / `DELETE` `/api/admin/practice/[id]` (`CONTENT_EDITOR` PATCH only, `ADMIN` full access & DELETE)
- `POST` `/api/admin/practice/[id]/publish` (`ADMIN` only)

---

## 2. Example Request & Response (`POST /api/practice/[id]/submissions`)

**Request:**

```json
{
  "answer": "SELECT order_id, amount FROM orders WHERE status = 'Completed' AND amount > 100;",
  "usedHint": false
}
```

**Response (`201 Created`):**

```json
{
  "success": true,
  "message": "Correct answer! Challenge solved.",
  "data": {
    "id": "sub_1",
    "challengeId": "ch_sql",
    "challengeSlug": "prac-sql-1",
    "challengeTitle": "Filter Completed High-Value Orders",
    "track": "SQL",
    "trackLabel": "SQL",
    "level": "Beginner",
    "attemptNumber": 1,
    "submittedAnswer": "SELECT order_id, amount FROM orders WHERE status = 'Completed' AND amount > 100;",
    "isCorrect": true,
    "evaluationStatus": "EVALUATED",
    "score": 100,
    "feedback": "Only order_id = 101 satisfies both conditions.",
    "usedHint": false,
    "submittedAt": "2026-12-04T15:00:00.000Z",
    "solutionCode": "SELECT order_id, amount\nFROM orders\nWHERE status = 'Completed' AND amount > 100;",
    "explanation": "Only order_id = 101 satisfies both conditions."
  }
}
```
