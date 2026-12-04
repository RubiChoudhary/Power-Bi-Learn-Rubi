# 42 — Phase 8 Achievement System & Catalogue

## 1. Overview

Learn Rubi rewards learner progress across lessons, quizzes, interactive practice challenges, portfolio projects, subject tracks, interview preparation, and active learning streaks.

Phase 8 preserves all **9** core curriculum achievements seeded in `prisma/seed.ts` (matching `src/data/factsAndAchievements.ts`), exposes progress-annotated learner APIs, and provides Admin-only catalog management.

---

## 2. Seeded Milestone Catalogue (9 Achievements)

| Slug | Title | Category | Rule Type | Threshold | Target Scope | Points |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| `first-step` | First Step Taken | Lessons | `COMPLETED_LESSONS` | `1` | Published lessons | 10 |
| `momentum-5` | Building Momentum | Lessons | `COMPLETED_LESSONS` | `5` | Published lessons | 25 |
| `scholar-15` | Dedicated Analyst | Lessons | `COMPLETED_LESSONS` | `15` | Published lessons | 50 |
| `quiz-ace` | Quiz Sharp | Quizzes | `PASSED_QUIZZES` | `3` | Distinct passed quizzes | 30 |
| `practice-pro` | Hands-On Practitioner | Practice | `SOLVED_CHALLENGES` | `3` | Distinct solved challenges | 30 |
| `portfolio-builder` | Portfolio Builder | Projects | `COMPLETED_PROJECTS` | `1` | Completed published projects | 50 |
| `powerbi-explorer` | Power BI Explorer | Subjects | `SUBJECT_LESSONS_COMPLETED` | `3` | `power-bi,dax` lessons | 30 |
| `sql-querier` | SQL Querier | Subjects | `SUBJECT_LESSONS_COMPLETED` | `3` | `sql` lessons | 30 |
| `interview-ready` | Interview Ready | Interviews | `PRACTICED_INTERVIEWS` | `10` | Published interview questions | 40 |

The schema and rule evaluator also support `STREAK_DAYS` and `SUBJECT_COMPLETED` so Admins can create streak or full-subject completion badges without code changes.

---

## 3. Public & Learner Achievement Endpoints

| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/achievements` | Optional | Paginated active achievements supporting `?category=`, `?status=all\|unlocked\|locked`, `?page=`, `?limit=`; includes user unlock status & progress when authenticated |
| `GET /api/achievements/[slug]` | Optional | Single active achievement by `slug` or `id` |
| `GET /api/achievements/my-achievements` | Required | Complete learner milestone summary (`unlockedCount`, `totalCount`, `totalPointsEarned`, `totalPointsPossible`, `categories`, `achievements[]`) |
| `GET /api/achievements/progress` | Required | Same structured milestone progress breakdown endpoint |
| `GET /api/users/me/achievements` | Required | Alias matching the Phase 1 API specification |

---

## 4. Admin Achievement Catalog Endpoints (`ADMIN` Only)

| Endpoint | Auth & Role | Purpose |
| :--- | :--- | :--- |
| `GET /api/admin/achievements` | `ADMIN` | Lists all achievements (active & inactive) with internal `ruleType`, `threshold`, `subjectSlug`, and `unlockedCount` |
| `POST /api/admin/achievements` | `ADMIN` (`CSRF`) | Creates a new achievement (`CreateAdminAchievementSchema`), enforces unique `slug`, logs `ACHIEVEMENT_CREATED` |
| `PATCH /api/admin/achievements/[id]` | `ADMIN` (`CSRF`) | Updates metadata or `isActive`; blocks destructive `ruleType`/`threshold`/`subjectSlug` edits (`409 ACHIEVEMENT_LOCKED_BY_UNLOCKS`) if learners already earned the badge |
| `DELETE /api/admin/achievements/[id]` | `ADMIN` (`CSRF`) | Deletes un-earned definitions only; returns `409 ACHIEVEMENT_HAS_UNLOCKS` if `unlockedCount > 0` (instructing archival via `isActive: false`) |
