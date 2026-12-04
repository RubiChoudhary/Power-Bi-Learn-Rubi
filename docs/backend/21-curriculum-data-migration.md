# 21 — Curriculum Data Migration and Frontend Integration

## 1. Curriculum Storage & Schema Alignment

The Prisma schema (`prisma/schema.prisma`) models curriculum across three core tables plus linked quizzes and interview questions:

- **`Subject`**: Stores slug, title, shortTitle, description, levelRange, accentColor, bgTint, iconName, `outcomes` (JSON), sortOrder, `status` (`ContentStatus`), and `publishedAt`.
- **`Lesson`**: Belongs to a `Subject` via `subjectId` (`@@unique([subjectId, slug])`). Stores metadata (`slug`, `title`, `level`, `estimatedMinutes`, `sortOrder`, `status`, `version`, `publishedAt`, `deletedAt`) alongside rich instructional blocks (`simpleIntro`, `whyItMatters`, `realLifeExample`, `visual`, `stepByStep`, `practicalExample`, `commonMistakes`, `practiceExercise`, `interactiveActivity`, `keyTakeaways`, `relatedSlugs`).
- **`LessonResource`**: Belongs to `Lesson` (`lessonId`) and stores ordered supplementary files/links (`SVG`, `PDF`, `CSV`, `LINK`).

Because the Prisma `Lesson` model already embeds all 10 instructional blocks cleanly per lesson, [`buildOrderedSectionsFromLesson()`](../../src/repositories/lesson.repository.ts) derives the typed, ordered `LessonSectionDto[]` array dynamically at read time without introducing schema drift or extra table joins. `prisma/seed.ts` (completed in Phase 2) maps static `SUBJECTS` and `ALL_LESSONS` from `src/data/` into PostgreSQL with `status = PUBLISHED`.

---

## 2. Migrated Frontend Pages & Components

Four frontend modules were updated in Phase 4 to fetch live curriculum data from the backend APIs while preserving visual styling, responsive layouts, local interactive widgets, and existing `useLearningProgress` local behavior (database progress persistence is deferred to a later phase):

1. **Learning Library ([`src/app/library/page.tsx`](../../src/app/library/page.tsx))**
   - Fetches `GET /api/subjects?sort=order&order=asc&limit=50` and `GET /api/lessons?sort=order&order=asc&limit=200`.
   - Renders loading skeletons during initial fetch, an error banner with retry action on failure, and empty-state messaging when filtered results are empty.
   - Retains existing subject overview cards, difficulty filtering (`All`, `Beginner`, `Intermediate`, `Advanced`), search input, and local completion indicators.

2. **Subject Detail Page ([`src/app/library/[subject]/page.tsx`](../../src/app/library/[subject]/page.tsx))**
   - Fetches `GET /api/subjects/[slug]/lessons?limit=100`.
   - Handles `404` gracefully with a Not Found view back to `/library`, loading skeletons, and retryable error state.
   - Displays subject outcomes, per-subject progress count, and ordered lesson cards.

3. **Lesson Detail Page ([`src/app/library/[subject]/[topic]/page.tsx`](../../src/app/library/[subject]/[topic]/page.tsx))**
   - Fetches `GET /api/lessons/[slug]?subject=[subject]` returning `LessonDetailDto`.
   - Preserves all structured lesson sections (`In Plain English`, `Why It Matters`, `Real-Life Example`, `VisualDiagram`, `Step-by-Step Breakdown`, `Practical Example` with copy-to-clipboard button, `Common Mistakes`, `InteractiveActivityBox`, `Practice Exercise` with hint/solution toggles, `KnowledgeCheckQuiz`, `InterviewQuestionsSection`, `Key Takeaways`, `Related Lessons`, and `Prev/Next` adjacent lesson links).
   - Renders attached `LessonResourceDto[]` links when present.

4. **Global AppShell Sidebar & Search ([`src/components/layout/AppShell.tsx`](../../src/components/layout/AppShell.tsx))**
   - Removed static `SUBJECTS` / `ALL_LESSONS` curriculum imports.
   - Fetches `GET /api/subjects?sort=order&order=asc&limit=50` for sidebar subject links and overall subject lesson totals.
   - Uses debounced `GET /api/lessons?search=<query>&limit=7` inside the global search modal to search published lessons dynamically.

---

## 3. Intentional Static Retention Until Next Phases

The following `src/data/` files remain intact intentionally because their domain modules belong to future phases (and continue serving `prisma/seed.ts`):
- `src/data/practice.ts` — Practice Zone (`/practice`)
- `src/data/projects.ts` — Portfolio Projects (`/projects`, `/projects/[slug]`)
- `src/data/achievements.ts` — Achievements (`/achievements`, `useLearningProgress`)
- `src/data/interviews.ts` — Interview Bank (`/interviews`)
- `src/data/subjects.ts` & `src/data/lessons-*.ts` — Retained as seed source for `prisma/seed.ts` and legacy dashboard helpers (`src/app/page.tsx`) until Learner Progress & Dashboard APIs are implemented.
