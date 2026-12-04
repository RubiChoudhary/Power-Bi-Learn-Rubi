# 20 — Curriculum Content Management Architecture

## 1. Layered Backend Design

Curriculum endpoints follow a clean four-layer server architecture separating HTTP concerns from domain rules and persistence:

1. **Route Handlers (`src/app/api/...`)**
   - Parse request params, query parameters, and JSON payloads with Zod schemas ([`src/lib/validations/subject.schema.ts`](../../src/lib/validations/subject.schema.ts), [`src/lib/validations/lesson.schema.ts`](../../src/lib/validations/lesson.schema.ts)).
   - Enforce CSRF same-origin protection (`assertSameOrigin`) and RBAC session guards (`requireRole`) on write/admin endpoints.
   - Return standardized responses via [`src/server/http/curriculumResponse.ts`](../../src/server/http/curriculumResponse.ts).

2. **Cache Layer (`src/server/cache/curriculumCache.ts`)**
   - Wraps public read calls with Next.js 16 `"use cache"`, `cacheTag("curriculum")`, and `cacheLife("minutes")`.
   - Default services invalidate cached reads immediately after any write via `revalidateTag(CURRICULUM_CACHE_TAG, { expire: 0 })` in [`src/server/services/defaultCurriculumServices.ts`](../../src/server/services/defaultCurriculumServices.ts).

3. **Domain Services (`src/services/`)**
   - [`src/services/subject.service.ts`](../../src/services/subject.service.ts)
   - [`src/services/lesson.service.ts`](../../src/services/lesson.service.ts)
   - [`src/services/curriculum.service.ts`](../../src/services/curriculum.service.ts)
   - Framework-agnostic factory functions (`createSubjectService`, `createLessonService`, `createCurriculumService`) accepting repository interfaces and an `onMutate` hook so business rules and RBAC are fully unit-testable without a database socket.

4. **Repositories (`src/repositories/`)**
   - [`src/repositories/subject.repository.ts`](../../src/repositories/subject.repository.ts)
   - [`src/repositories/lesson.repository.ts`](../../src/repositories/lesson.repository.ts)
   - Encapsulate Prisma queries, soft-delete filtering (`deletedAt: null`), slug/parent-subject publication filtering, `AuditLog` writes inside `prisma.$transaction`, and dynamic mapping from `Lesson` columns into ordered `LessonSectionDto[]` via `buildOrderedSectionsFromLesson()`.

---

## 2. Publishing Lifecycle & Role Matrix

Statuses come from the Prisma `ContentStatus` enum: `DRAFT` -> `IN_REVIEW` -> `PUBLISHED` -> `ARCHIVED`.

| Capability | `LEARNER` | `CONTENT_EDITOR` | `ADMIN` |
| :--- | :--- | :--- | :--- |
| View `PUBLISHED` subjects, lessons, sections, resources | Yes | Yes | Yes |
| View `DRAFT`, `IN_REVIEW`, `ARCHIVED` content | No (404) | Yes (via `/api/admin/**`) | Yes (via `/api/admin/**`) |
| Create/edit subjects, lessons, sections, resources | No (403) | Yes (`DRAFT` / `IN_REVIEW` only) | Yes (any status) |
| Publish or unpublish subjects/lessons | No (403) | No (`403 PUBLISH_FORBIDDEN` / `403`) | Yes |
| Archive subjects/lessons | No (403) | No (`403 PUBLISH_FORBIDDEN`) | Yes |
| Delete subjects, soft-delete lessons, delete resources | No (403) | No (403) | Yes |

### Audit Trail & Safety Guarantees
- Every create, update, section edit, publish, unpublish, resource mutation, and deletion records an entry in `AuditLog` (`SUBJECT_CREATED`, `SUBJECT_UPDATED`, `SUBJECT_PUBLISHED`, `SUBJECT_UNPUBLISHED`, `SUBJECT_DELETED`, `LESSON_CREATED`, `LESSON_UPDATED`, `LESSON_SECTIONS_UPDATED`, `LESSON_PUBLISHED`, `LESSON_UNPUBLISHED`, `LESSON_DELETED`, `LESSON_RESOURCE_CREATED`, `LESSON_RESOURCE_UPDATED`, `LESSON_RESOURCE_DELETED`).
- Deleting a `Subject` with remaining non-deleted `Lesson` rows is rejected with `409 Conflict` (`SUBJECT_HAS_LESSONS`) to prevent orphaned curriculum links.
- Deleting a `Lesson` sets `deletedAt` (`softDelete`) rather than destroying historical progress/quiz foreign keys.
- `SafeResourceUrlSchema` permits relative paths starting with single `/` (not protocol-relative `//`) or `http:`/`https:` URLs, blocking `javascript:` or `data:` XSS URLs.
