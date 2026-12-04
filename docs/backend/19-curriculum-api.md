# 19 — Curriculum and Content API Specification

## 1. Response Envelope and Error Handling

All Phase 4 Curriculum API endpoints share a unified JSON envelope defined in [`src/server/http/curriculumResponse.ts`](../../src/server/http/curriculumResponse.ts) and [`src/types/curriculum.ts`](../../src/types/curriculum.ts).

### Success Response

```json
{
  "success": true,
  "data": "...",
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 6,
    "totalPages": 1
  }
}
```

(`meta` is included on paginated list endpoints.)

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "SLUG_CONFLICT",
    "message": "A lesson with slug \"select-basics\" already exists in subject \"sql\".",
    "details": {
      "slug": ["Slug may only contain lowercase letters, numbers, and hyphens."]
    }
  }
}
```

Mapped error codes and HTTP statuses:

- `400 VALIDATION_ERROR`: Zod schema or query/path validation failed (`details` contains per-field error arrays).
- `401 AUTHENTICATION_REQUIRED`: Missing or expired authenticated session.
- `403 FORBIDDEN` / `PUBLISH_FORBIDDEN` / `CSRF_ORIGIN_MISMATCH`: Role insufficient (`LEARNER` denied on admin routes, `CONTENT_EDITOR` attempting to publish/archive/delete, or invalid cross-origin state-changing request).
- `404 NOT_FOUND`: Resource missing, soft-deleted, or unpublished on a public endpoint.
- `409 SLUG_CONFLICT` / `SUBJECT_HAS_LESSONS` / `CONFLICT`: Duplicate slug or subject deletion blocked by dependent lessons (or Prisma `P2002`).
- `503 DATABASE_NOT_CONFIGURED`: `DATABASE_URL` missing from environment.
- `500 INTERNAL_SERVER_ERROR`: Unexpected server failure (internal stack details never leaked to clients).

---

## 2. Public Curriculum Endpoints

Public endpoints require no authentication, use `"use cache"` wrappers (`cacheTag("curriculum")`, `cacheLife("minutes")`), and strictly return only records whose status is `PUBLISHED` (and whose parent subject is `PUBLISHED` and `deletedAt IS NULL` for lessons).

| Method | Path | Handler | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/subjects` | [`src/app/api/subjects/route.ts`](../../src/app/api/subjects/route.ts) | List published subjects with search, sort, and pagination |
| `GET` | `/api/subjects/[slug]` | [`src/app/api/subjects/[slug]/route.ts`](../../src/app/api/subjects/[slug]/route.ts) | Fetch published subject detail + up to 100 published lessons |
| `GET` | `/api/subjects/[slug]/lessons` | [`src/app/api/subjects/[slug]/lessons/route.ts`](../../src/app/api/subjects/[slug]/lessons/route.ts) | List published lessons for a subject with filters & pagination |
| `GET` | `/api/lessons` | [`src/app/api/lessons/route.ts`](../../src/app/api/lessons/route.ts) | Search/filter published lessons across subjects |
| `GET` | `/api/lessons/[slug]` | [`src/app/api/lessons/[slug]/route.ts`](../../src/app/api/lessons/[slug]/route.ts) | Fetch full published lesson detail (`?subject=` optional disambiguator) |
| `GET` | `/api/lessons/[slug]/sections` | [`src/app/api/lessons/[slug]/sections/route.ts`](../../src/app/api/lessons/[slug]/sections/route.ts) | Fetch ordered structured sections for a published lesson |
| `GET` | `/api/lessons/[slug]/resources` | [`src/app/api/lessons/[slug]/resources/route.ts`](../../src/app/api/lessons/[slug]/resources/route.ts) | Fetch ordered downloadable/external resources for a published lesson |

### Query Parameters

**Subjects (`GET /api/subjects`):**
- `search` (string, max 100)
- `page` (int >= 1, default `1`)
- `limit` (int 1..50, default `20`)
- `sort` (`order` | `title` | `createdAt` | `updatedAt`, default `order`)
- `order` (`asc` | `desc`, default `asc`)

**Lessons (`GET /api/lessons`, `GET /api/subjects/[slug]/lessons`):**
- `search` (string, max 100)
- `subject` (subject slug, on `/api/lessons`)
- `level` (`Beginner` | `Intermediate` | `Advanced`)
- `page` (int >= 1, default `1`)
- `limit` (int 1..200, default `20`)
- `sort` (`order` | `title` | `estimatedMinutes` | `publishedAt` | `updatedAt`, default `order`)
- `order` (`asc` | `desc`, default `asc`)

### Example Public Requests & Responses

**Request:** `GET /api/subjects?sort=order&limit=10`

**Response (`200 OK`):**

```json
{
  "success": true,
  "data": [
    {
      "id": "cm...",
      "slug": "excel",
      "title": "Microsoft Excel",
      "shortTitle": "Excel",
      "description": "Clean spreadsheets, build lookups, and automate KPIs with PivotTables.",
      "levelRange": "Beginner -> Intermediate",
      "accentColor": "#10B981",
      "bgTint": "#ECFDF5",
      "iconName": "Table",
      "outcomes": ["Master XLOOKUP and PivotTables"],
      "sortOrder": 1,
      "status": "PUBLISHED",
      "publishedAt": "2026-12-01T10:00:00.000Z",
      "createdAt": "2026-12-01T09:00:00.000Z",
      "updatedAt": "2026-12-01T10:00:00.000Z",
      "lessonCount": 14
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 6,
    "totalPages": 1
  }
}
```

**Request:** `GET /api/lessons/select-and-where-basics?subject=sql`

**Response (`200 OK`):** Returns `LessonDetailDto` containing scalar lesson metadata, structured lesson sections (`whyItMatters`, `realLifeExample`, `visual`, `stepByStep`, `practicalExample`, `commonMistakes`, `practiceExercise`, `interactiveActivity`, `keyTakeaways`), ordered `sections` array, `resources`, published `knowledgeCheck` questions (without leaking server scoring internals outside lesson preview needs), published `interviewQuestions`, and `adjacent.prev` / `adjacent.next`.

---

## 3. Admin & Content Editor Endpoints

All `/api/admin/**` curriculum routes enforce:
1. Authenticated active session (`requireRole(...)`).
2. `assertSameOrigin(request)` CSRF origin validation on every `POST`, `PATCH`, and `DELETE` route.
3. Strict Zod `.strict()` payload validation (partial PATCH schemas omit field `.default(...)` modifiers so omitted fields are never overwritten).
4. Audit log persistence in `AuditLog` inside Prisma `$transaction`.
5. Immediate cache invalidation via `revalidateTag("curriculum", { expire: 0 })`.

| Method | Path | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/subjects` | `CONTENT_EDITOR`, `ADMIN` | List all subjects regardless of status |
| `POST` | `/api/admin/subjects` | `CONTENT_EDITOR`, `ADMIN` | Create subject (`CONTENT_EDITOR` limited to `DRAFT` / `IN_REVIEW`) |
| `GET` | `/api/admin/subjects/[id]` | `CONTENT_EDITOR`, `ADMIN` | Fetch subject by ID |
| `PATCH` | `/api/admin/subjects/[id]` | `CONTENT_EDITOR`, `ADMIN` | Update subject fields |
| `DELETE` | `/api/admin/subjects/[id]` | `ADMIN` only | Delete subject (returns `409 SUBJECT_HAS_LESSONS` if lessons exist) |
| `POST` | `/api/admin/subjects/[id]/publish` | `ADMIN` only | Set status=`PUBLISHED`, `publishedAt=now()` |
| `POST` | `/api/admin/subjects/[id]/unpublish` | `ADMIN` only | Set status=`DRAFT` |
| `GET` | `/api/admin/lessons` | `CONTENT_EDITOR`, `ADMIN` | List non-deleted lessons across statuses |
| `POST` | `/api/admin/lessons` | `CONTENT_EDITOR`, `ADMIN` | Create lesson (`CONTENT_EDITOR` limited to `DRAFT` / `IN_REVIEW`) |
| `GET` | `/api/admin/lessons/[id]` | `CONTENT_EDITOR`, `ADMIN` | Fetch full lesson detail by ID |
| `PATCH` | `/api/admin/lessons/[id]` | `CONTENT_EDITOR`, `ADMIN` | Update lesson metadata/fields |
| `DELETE` | `/api/admin/lessons/[id]` | `ADMIN` only | Soft-delete lesson (`deletedAt=now()`) |
| `PATCH` | `/api/admin/lessons/[id]/sections` | `CONTENT_EDITOR`, `ADMIN` | Update ordered lesson section content blocks |
| `POST` | `/api/admin/lessons/[id]/resources` | `CONTENT_EDITOR`, `ADMIN` | Attach a resource (`SVG`, `PDF`, `CSV`, `LINK`) to a lesson |
| `PATCH` | `/api/admin/resources/[id]` | `CONTENT_EDITOR`, `ADMIN` | Update a lesson resource |
| `DELETE` | `/api/admin/resources/[id]` | `ADMIN` only | Delete a lesson resource |
| `POST` | `/api/admin/lessons/[id]/publish` | `ADMIN` only | Publish lesson + set `publishedAt` |
| `POST` | `/api/admin/lessons/[id]/unpublish` | `ADMIN` only | Unpublish lesson back to `DRAFT` |

### Example Admin Request & Response

**Request:** `POST /api/admin/subjects`

```json
{
  "slug": "sql-analytics",
  "title": "SQL Analytics",
  "shortTitle": "SQL",
  "description": "Query relational tables and aggregate metrics for analytics dashboards.",
  "levelRange": "Beginner -> Advanced",
  "accentColor": "#2563EB",
  "bgTint": "#EFF6FF",
  "iconName": "Database",
  "outcomes": ["Write JOIN, CTE, and Window Function queries"],
  "sortOrder": 2,
  "status": "DRAFT"
}
```

**Response (`201 Created`):** Returns `{ "success": true, "data": { ...SubjectSummaryDto } }`.

**Request (`CONTENT_EDITOR` attempting publish via `POST /api/admin/subjects`):** `"status": "PUBLISHED"` -> **`403 Forbidden`**:

```json
{
  "success": false,
  "error": {
    "code": "PUBLISH_FORBIDDEN",
    "message": "Content Editors can save drafts or submit for review, but only Admins can publish or archive subjects."
  }
}
```
