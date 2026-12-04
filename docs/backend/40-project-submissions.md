# 40 — Portfolio Project Submissions

## 1. Endpoints

| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/projects/[slug]/submissions` | Required | Lists all submissions made by the authenticated learner for the given project (`ProjectSubmissionDto[]`, newest first). |
| `POST /api/projects/[slug]/submissions` | Required (`CSRF`) | Creates a `SUBMITTED` portfolio submission (`githubUrl`, `liveUrl`, `notes`) and logs `LearningActivityType.PROJECT_SUBMITTED`. |
| `GET /api/projects/submissions/[submissionId]` | Owner only (`403`) | Fetches a specific submission belonging to the authenticated user. |
| `PATCH /api/projects/submissions/[submissionId]` | Owner only (`403`, `CSRF`) | Updates `githubUrl`, `liveUrl`, or `notes` while status is `SUBMITTED`. |

---

## 2. Validation, Security & Workflow Rules

1. **URL Safety (`SafeExternalUrlSchema`):** Both `githubUrl` and `liveUrl` allow `null`/omitted or strictly valid `http:` / `https:` URLs up to 500 characters, blocking `javascript:`, `data:`, `file:`, and `ftp:` schemes.
2. **Non-Empty Submission (`CreateProjectSubmissionSchema`):** Requires at least one of `githubUrl`, `liveUrl`, or non-empty `notes`.
3. **Owner Isolation:** Attempting to read or update another learner's submission returns `403 ForbiddenError`.
4. **Post-Review Immutability:** Updating a submission whose `status` is `REVIEWED` or `ARCHIVED` is blocked with `409 ConflictError` (`SUBMISSION_LOCKED`) to preserve review integrity.
5. **Scope Boundary:** No binary file upload storage pipeline was added in Phase 7; portfolio artifacts use validated external repository/dashboard links (`githubUrl`, `liveUrl`) and notes cleanly.
