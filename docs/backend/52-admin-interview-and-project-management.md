# 52 — Admin Interview & Portfolio Project Management

## 1. Interview Question Administration

| Endpoint | Methods | Permitted Roles | Behavior |
| :--- | :--- | :--- | :--- |
| `/api/admin/interviews` & `/api/admin/interviews/questions` | `GET`, `POST` | `CONTENT_EDITOR` (draft), `ADMIN` | Paginated search/filtering across all interview statuses + creation with category, difficulty, reference answer, and optional quick-check MCQ options |
| `/api/admin/interviews/[id]` & `/api/admin/interviews/questions/[id]` | `GET`, `PATCH`, `DELETE` | `GET`/`PATCH`: Editor/Admin; `DELETE`: `ADMIN` | View, edit, or archive interview questions; MCQ ground truth visible only in CMS |
| `/api/admin/interviews/[id]/publish` | `POST` | `ADMIN` only | Publishes interview questions and writes `INTERVIEW_PUBLISHED` audit log |

---

## 2. Portfolio Project Administration

| Endpoint | Methods | Permitted Roles | Behavior |
| :--- | :--- | :--- | :--- |
| `/api/admin/projects` | `GET`, `POST` | `CONTENT_EDITOR` (draft), `ADMIN` | Lists all projects (`search`, `level`, `status`, pagination) and creates new projects with checklist items |
| `/api/admin/projects/[id]` | `GET`, `PATCH`, `DELETE` | `GET`/`PATCH`: Editor/Admin; `DELETE`: `ADMIN` | Inspects/updates brief, dataset CSV, checklist steps, or archival status |

### Historical Learner Record Protection (`src/services/project.service.ts`)
- Deleting a portfolio project (`DELETE /api/admin/projects/[id]`) checks `countProjectLearnerRecords(id)` (`ProjectProgress` + `ProjectSubmission` counts).
- If any learner progress or submissions exist, deletion is rejected with `409 Conflict` (`PROJECT_HAS_LEARNER_RECORDS`), requiring archival (`status: "ARCHIVED"`) to preserve learner portfolios and progress.
