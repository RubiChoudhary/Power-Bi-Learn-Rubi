# 12 – Data Migration & Schema Extension Guide

This document details how Learn Rubi's existing TypeScript data modules map into PostgreSQL (`prisma/schema.prisma`), what remains static, and how to extend the schema safely in future phases.

---

## 1. Existing Frontend Data Sources & Classification

| Content / State | Frontend Source | Phase 2 Database Destination | Strategy |
| :--- | :--- | :--- | :--- |
| Design Tokens & SVG Illustrations | `src/styles/tokens.css`, `Icons.tsx`, `public/images/*` | *None (Remains static)* | Versioned in Git; referenced by asset paths. |
| Subjects (`10`) | `src/data/subjects.ts` | `Subject` | Seeded into PostgreSQL (`slug` unique key); static files kept untouched as initial seed source. |
| Lessons (`144`) | `src/data/lessons/*.ts` | `Lesson` | Seeded into PostgreSQL (`(subjectId, slug)` unique + `sourceId` unique). Structured lesson blocks preserved intact as typed `Json` columns. |
| Knowledge Check Quizzes (`144` quizzes, `146` questions, `438` options) | `Lesson.knowledgeCheck` | `Quiz`, `QuizQuestion`, `QuizOption` | Seeded into PostgreSQL so Phase 3 can score attempts server-side without exposing `isCorrect`. |
| Practice Challenges (`11`) | `src/data/practiceChallenges.ts` | `PracticeChallenge` | Seeded into PostgreSQL (`slug` unique); keeps `acceptedAnswers` and `solutionCode` server-side. |
| Interview Questions (`367` questions, `274` quick checks, `921` options) | `src/data/interviewQuestions/*.ts` | `InterviewQuestion`, `InterviewOption` | Seeded into PostgreSQL (`slug` unique), linked to `Subject` and `Lesson`. |
| Portfolio Projects (`8` projects, `42` checklist items) | `src/data/projects.ts` | `Project`, `ProjectChecklistItem` | Seeded into PostgreSQL (`slug` unique); `cleaningSteps`, `dashboardRequirements`, and `presentationTips` also populate `ProjectChecklistItem` rows. |
| Achievements (`9`) & Data Facts (`7`) | `src/data/factsAndAchievements.ts` | `Achievement`, `SystemSetting` (`key: "data_facts"`) | Seeded with explicit `AchievementRuleType` + `threshold` rules. |
| Learner Progress (`localStorage`) | `datapath_learner_progress_v1` | *Not migrated in Phase 2* | Left completely untouched; Phase 3/4 will import via `POST /api/progress/migrate-local`. |

---

## 2. Structural Mapping Decisions

1. **Structured Lesson Blocks as `Json` Columns (`Lesson`) vs. Separate `LessonSection` Table:**
   - Per `06-database-design.md`, `Lesson` stores `realLifeExample`, `visual`, `stepByStep`, `practicalExample`, `commonMistakes`, `practiceExercise`, `interactiveActivity`, `keyTakeaways`, and `relatedSlugs` as `Json` columns.
   - **Why:** Preserves 100% fidelity with existing React components (`VisualDiagram`, `InteractiveActivityBox`, `LessonPageContent`) with zero data transformation loss and fast single-row lesson fetches. If a dynamic block-reordering CMS is added later, `LessonSection` can be introduced via an additive migration.
2. **Enum Normalization on `PracticeTrack`:**
   - Frontend uses `"Power BI"` with a space (`PracticeChallenge["track"]`). PostgreSQL enum `PracticeTrack` maps `"Power BI"` to `POWER_BI` (and `"Excel"` -> `EXCEL`, etc.) cleanly inside `prisma/seed.ts`.
3. **Preserving Surrogate Keys on Re-Seed:**
   - `QuizOption`, `InterviewOption`, and `ProjectChecklistItem` are upserted by `(parentId, sortOrder)` (and `ProjectChecklistItem` by `(projectId, section, sortOrder)`) rather than deleting and recreating rows. This guarantees future foreign-key references from `QuizResponse`, `InterviewResponse`, and `ProjectChecklistProgress` never break when `npm run db:seed` is re-run.

---

## 3. Potential Data Loss Risks & Mitigations

* **Removing or Reordering Quiz/Interview Options Later:** Because options are keyed by `(questionId, sortOrder)` during seed, inserting a new option in the *middle* of an existing `options[]` array in TS would shift `sortOrder` and swap option labels for historical `QuizResponse` rows. **Mitigation:** Once live `QuizResponse` rows exist in production, manage option edits via CMS IDs or append-only option updates rather than re-ordering existing indices via seed.
* **Dropping Unused Columns/Tables:** Never run `prisma migrate reset` or destructive `DROP` migrations on shared/production DBs. Use multi-step additive migrations (add column -> backfill -> switch code -> deprecate).
* **Editing `Lesson.slug` or `Subject.slug`:** Because learner `localStorage` keys use `${subjectId}/${slug}`, changing existing slugs before Phase 3/4 `localStorage` migration would break key matching during `POST /api/progress/migrate-local`. Keep existing slugs stable (or maintain `Lesson.sourceId` / slug alias mapping).

---

## 4. How to Safely Extend the Schema

1. Edit `prisma/schema.prisma` using additive changes (new tables, nullable columns, or columns with `@default(...)`).
2. Validate locally: `npm run db:validate`.
3. Generate migration SQL and inspect it before applying:
   ```powershell
   npx prisma migrate dev --name describe_your_change
   ```
4. Regenerate client types: `npm run db:generate`.
5. Commit `prisma/schema.prisma` and `prisma/migrations/**` to Git; deploy in production with `npm run db:deploy` (`prisma migrate deploy`).
