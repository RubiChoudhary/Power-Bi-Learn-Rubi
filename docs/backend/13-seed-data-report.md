# 13 – Curriculum Seed Data Report

**Seed Script:** `prisma/seed.ts` (`npm run db:seed`)  
**Idempotency Strategy:** All entities use `prisma.<model>.upsert(...)` keyed by unique natural/stable keys (`slug`, `(subjectId, slug)`, `(quizId, sourceId)`, `(questionId, sortOrder)`, `(projectId, section, sortOrder)`). Re-running `npm run db:seed` updates curriculum fields in place without creating duplicates, without creating fake learner accounts, and without touching any user progress tables.

---

## 1. Verified Source Content Counts (Checked Against `src/data/*`)

Counted directly from the TypeScript source files via `npx tsx`:

| Category | Source File(s) | Target Prisma Model(s) | Verified Source Count | Status |
| :--- | :--- | :--- | :---: | :--- |
| **Subjects** | `src/data/subjects.ts` | `Subject` | **10** | Mapped 1:1 |
| **Lessons** | `src/data/lessons/*.ts` (10 files) | `Lesson` | **144** | Mapped 1:1 |
| **Lesson Sections (Embedded)** | `Lesson` structured fields (`simpleIntro`, `whyItMatters`, `realLifeExample`, `visual`, `stepByStep`, `practicalExample`, `commonMistakes`, `practiceExercise`, `interactiveActivity`, `keyTakeaways`) | Stored as columns + `Json` fields on `Lesson` (0 separate `LessonSection` rows per `06-database-design.md`) | **1,440** embedded blocks (10 per lesson) | Preserved intact |
| **Lesson Quizzes** | `Lesson.knowledgeCheck` | `Quiz` | **144** (1 per lesson) | Mapped 1:1 |
| **Quiz Questions** | `Lesson.knowledgeCheck[]` | `QuizQuestion` | **146** | Mapped 1:1 |
| **Quiz Options** | `QuizQuestion.options[]` | `QuizOption` | **438** | Mapped 1:1 |
| **Practice Challenges** | `src/data/practiceChallenges.ts` | `PracticeChallenge` | **11** | Mapped 1:1 |
| **Interview Questions** | `src/data/interviewQuestions/*.ts` (10 files) | `InterviewQuestion` | **367** | Mapped 1:1 |
| **Interview Quick Checks** | `InterviewQuestion.quickCheck` | `InterviewQuestion` (`quickCheckPrompt`/`Explanation`) + `InterviewOption` | **274** quick checks (**921** options) | Mapped 1:1 |
| **Portfolio Projects** | `src/data/projects.ts` | `Project` | **8** | Mapped 1:1 |
| **Project Checklist Items** | `Project.cleaningSteps`, `dashboardRequirements`, `presentationTips` | `ProjectChecklistItem` | **42** | Mapped 1:1 |
| **Achievements** | `src/data/factsAndAchievements.ts` (`ACHIEVEMENTS`) | `Achievement` | **9** | Mapped 1:1 (with explicit rule mappings) |
| **Data Facts** | `src/data/factsAndAchievements.ts` (`DATA_FACTS`) | `SystemSetting` (`key: "data_facts"`) | **7** | Mapped 1:1 |
| **Lesson Resources** | *None in current `Lesson` objects* | `LessonResource` | **0** | Table ready for Phase 3+ |
| **Fake User / Progress Rows** | *Prohibited in seed* | `User`, `LessonProgress`, etc. | **0** | Zero test users seeded |

---

## 2. Field Mapping & Unmapped/Special Handling Notes

1. **Practice Track Enum Mapping:**
   - `"Excel"` -> `PracticeTrack.EXCEL`
   - `"SQL"` -> `PracticeTrack.SQL`
   - `"Python"` -> `PracticeTrack.PYTHON`
   - `"Statistics"` -> `PracticeTrack.STATISTICS`
   - `"Power BI"` -> `PracticeTrack.POWER_BI`
   - `"DAX"` -> `PracticeTrack.DAX`
2. **Achievement Rules Mapping:**
   - All 9 achievement thresholds match the current frontend logic in `src/app/page.tsx` and `src/app/achievements/page.tsx` (`powerbi-explorer` maps to `subjectSlug: "power-bi,dax"`, `threshold: 3`; `sql-querier` maps to `subjectSlug: "sql"`, `threshold: 3`).
3. **No Skipped or Shortened Educational Content:**
   - Every string, code snippet, input/output preview table, CSV dataset (`sampleCsvContent`), hint, solution, and explanation from `src/data/*` is seeded verbatim.

---

## 3. Live Execution Validation Status

* **TypeScript & Linter Validation:** `prisma/seed.ts` compiles cleanly under `tsc --noEmit` (`strict: true`) and passes `npx eslint` with 0 errors.
* **Live Database Seed Execution:** **Blocked** awaiting your cloud PostgreSQL `DATABASE_URL` in `.env`. Once `.env` is configured and `npx prisma migrate dev --name init` is applied, run `npm run db:seed` twice to confirm live row counts match the table above with zero duplicate errors.
