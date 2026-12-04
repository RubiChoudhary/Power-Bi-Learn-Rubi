# 50 — Admin Subject & Lesson Content Management

## 1. Endpoints (`/api/admin/subjects/**`, `/api/admin/lessons/**`, `/api/admin/resources/**`)

| Endpoint | Methods | Permitted Roles | Notes |
| :--- | :--- | :--- | :--- |
| `/api/admin/subjects` | `GET`, `POST` | `CONTENT_EDITOR` (draft/in-review), `ADMIN` | List/filter subjects and create new subjects |
| `/api/admin/subjects/[id]` | `GET`, `PATCH`, `DELETE` | `GET`/`PATCH`: Editor/Admin; `DELETE`: `ADMIN` only | Delete blocked (`409`) when dependent lessons exist |
| `/api/admin/subjects/[id]/publish` & `/unpublish` | `POST` | `ADMIN` only | Enforces valid transitions and invalidates curriculum cache |
| `/api/admin/lessons` | `GET`, `POST` | `CONTENT_EDITOR` (draft/in-review), `ADMIN` | List/create lessons scoped to valid subjects |
| `/api/admin/lessons/[id]` | `GET`, `PATCH`, `DELETE` | `GET`/`PATCH`: Editor/Admin; `DELETE`: `ADMIN` only | Soft-deletes lessons (`deletedAt`) preserving progress history |
| `/api/admin/lessons/[id]/publish` & `/unpublish` | `POST` | `ADMIN` only | Prevents publishing incomplete content or lessons under unpublished subjects |
| `/api/admin/lessons/[id]/sections` & `/resources` & `/api/admin/resources/[id]` | `POST`, `PATCH`, `DELETE` | Editor/Admin (`DELETE` resource: `ADMIN` / permitted draft lifecycle) | Manages structured lesson sections and downloadable resources |

---

## 2. Safeguards Preserved

- All 10 existing curriculum subjects and 80 lessons remain intact (`prisma/seed.ts` upserts idempotently).
- `CONTENT_EDITOR` mutations are strictly blocked from setting `status` to `PUBLISHED` or `ARCHIVED` (`403 PUBLISH_FORBIDDEN`).
- Cache tags (`CURRICULUM_CACHE_TAG`) are invalidated upon every subject or lesson mutation.
