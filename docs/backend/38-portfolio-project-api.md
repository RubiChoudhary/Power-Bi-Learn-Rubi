# 38 — Portfolio Project APIs

## 1. Overview

Learn Rubi provides 8 end-to-end Data Analytics & Power BI portfolio projects backed by PostgreSQL (`Project`, `ProjectChecklistItem`, `ProjectProgress`, `ProjectSubmission`). Phase 7 replaces static client lookups on `/projects` and `/projects/[slug]` with server-driven APIs while keeping guest browsing functional.

---

## 2. Public & Learner Project Catalog Endpoints

| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/projects` | Optional | Paginated published projects (`search`, `domain`, `level`, `status=NOT_STARTED\|IN_PROGRESS\|COMPLETED`, `sort=order\|title\|level`, `order=asc\|desc`). Includes `userProgress` when authenticated. |
| `GET /api/my-projects` | Required | Lists all published projects the authenticated learner has started or completed, enriched with current progress counts and notes. |
| `GET /api/projects/[slug]` | Optional | Full project workspace payload (`PortfolioProjectDetailDto`), including problem statement, dataset schema, cleaning/analysis/KPI specs, dashboard requirements, checklist items (with per-user `completed` state), `userProgress`, and `submissions` when authenticated. Returns `404` if draft or missing. |
| `GET /api/projects/[slug]/dataset` | Public (published only) | Streams `sampleCsvContent` as `text/csv; charset=utf-8` with safe sanitized `Content-Disposition: attachment` filename. |

---

## 3. Admin & Content Editor Project Endpoints

| Endpoint | Auth & Role | Purpose |
| :--- | :--- | :--- |
| `PATCH /api/admin/projects/[id]` | `ADMIN` or `CONTENT_EDITOR` | Updates project metadata, curriculum arrays, status, or checklist items (replacing checklist rows atomically inside a Prisma transaction when provided). Logs `PROJECT_UPDATED` audit entry. |
| `DELETE /api/admin/projects/[id]` | `ADMIN` only | Deletes a project record and logs `PROJECT_DELETE` audit entry. |
