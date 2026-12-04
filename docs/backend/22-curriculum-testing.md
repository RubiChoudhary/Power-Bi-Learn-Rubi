# 22 — Curriculum API Testing & Verification Report

## 1. Automated Verification Summary

| Check | Command | Outcome | Notes |
| :--- | :--- | :--- | :--- |
| Curriculum Unit & Service Tests | `npm run test:curriculum` | Passed (`3/3` tests, `0` failures) | Validates Zod schemas, RBAC rules, publishing workflow, slug conflicts, delete guards, resources, sections, and cache mutation callbacks using in-memory repositories |
| Auth Regression Tests | `npm run test:auth` | Passed (`6/6` tests, `0` failures) | Verifies auth, RBAC, rate limiting, and CSRF checks remain green |
| TypeScript Typecheck | `npx tsc --noEmit` | Passed (`0` errors) | Full project type check including Next.js 16 route handlers and DTOs |
| ESLint Check | `npx eslint ...` (all Phase 4 files) | Passed (`0` errors, `2` warnings) | 2 pre-existing `@next/next/no-img-element` warnings on avatar `<img>` tags in `src/components/layout/AppShell.tsx` |
| Production Next.js Build | `npm run build` | Passed (`0` errors, `37` static/partial routes generated) | Run outside sandbox on Windows so Turbopack can create `.next/node_modules/@prisma/client-*` junction links |
| Live PostgreSQL & End-to-End DB-Backed API Calls | N/A (`DATABASE_URL` not configured) | **Blocked** | `.env` with `DATABASE_URL` has not been created on this machine yet; Prisma runtime queries against PostgreSQL could not execute |

---

## 2. Test Coverage Details (`tests/curriculum.test.ts`)

1. **Zod Validation Suite**
   - `SlugSchema` normalization & invalid character rejection.
   - `HexColorSchema` 6-digit hex enforcement.
   - `SubjectListQuerySchema` and `LessonListQuerySchema` coercion, limits, and defaults.
   - `SafeResourceUrlSchema` accepting safe relative paths (`/datasets/sales.csv`) and `https://` links while rejecting `javascript:alert(1)` and protocol-relative `//evil.example.com/a.pdf`.
   - Empty update rejection and verification that `UpdateSubjectSchema`, `UpdateLessonSchema`, and `UpdateLessonResourceSchema` do **not** inject default values onto partial PATCH payloads.

2. **Subject Service Suite**
   - Blocks `LEARNER` access on `listAdminSubjects` (`403`).
   - Permits `CONTENT_EDITOR` to create `DRAFT` subjects while blocking `PUBLISHED`/`ARCHIVED` creation (`403 PUBLISH_FORBIDDEN`).
   - Hides unpublished (`DRAFT`) subjects from `listPublicSubjects` and `getPublicSubjectBySlug` (`404`).
   - Enforces unique slug checks (`409 SLUG_CONFLICT`).
   - Allows `ADMIN` to publish (setting `publishedAt`), unpublish, and enforces the `409 SUBJECT_HAS_LESSONS` delete guard when dependent lessons exist.
   - Verifies `AuditLog` recording and `onMutate` cache invalidation hook firing.

3. **Lesson, Sections, Resources & Curriculum Service Suite**
   - Filters `listPublicLessons` and `curriculumService.getSubjectWithLessons` by `subject`, `level`, and `search`, hiding `DRAFT` and soft-deleted lessons.
   - Verifies `getPublicLessonBySlug` builds 10 ordered `LessonSectionDto` items (`intro` .. `takeaways`), connects `adjacent.prev` / `adjacent.next` across published lessons only, and hides lessons when the parent subject is unpublished.
   - Verifies `CONTENT_EDITOR` updates lesson sections and creates/updates resources (`PDF`/`CSV`/etc.), while only `ADMIN` can delete resources or soft-delete lessons.

---

## 3. Verification Remaining Once PostgreSQL Is Connected

After adding `DATABASE_URL` to `.env`, run:

```powershell
npx prisma migrate dev
npm run db:seed
npm run dev
```

Then verify against the running server:
1. `GET /api/subjects` returns seeded published subjects and lesson counts.
2. `GET /api/subjects/sql/lessons` and `GET /api/lessons/[slug]?subject=sql` power `/library`, `/library/sql`, `/library/sql/[topic]`, and `AppShell` search end-to-end.
3. Authenticated `ADMIN` and `CONTENT_EDITOR` mutations via `/api/admin/subjects` and `/api/admin/lessons` persist to PostgreSQL, append `AuditLog` entries, and trigger `revalidateTag("curriculum", { expire: 0 })`.
