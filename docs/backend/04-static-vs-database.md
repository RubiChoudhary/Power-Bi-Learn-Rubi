# 04 – Static Data vs. Database-Managed vs. Admin-Managed Classification

This document classifies every piece of data in Learn Rubi into three operational tiers based on how it is used today and how the full-stack platform will evolve.

---

## 1. Category Definitions & Migration Strategy

### Category A – Static Data Initially (Source-Controlled)
Data that does not change per user, ships cleanly in version-controlled files or seed scripts during Phase 2, and can later be promoted to Category C once the Admin CMS is built:
* **Why it belongs here initially:** All 144 lessons, 367 interview questions, 11 practice challenges, 8 portfolio projects, and 6 diagram SVGs are already cleanly authored and type-checked in `src/data/`. Keeping curriculum reads fast/seeded avoids blocking Phase 2 user auth and progress persistence on building an entire visual Lesson/Diagram CMS first.
* **Caveat for Quizzes, Practice & Interviews:** Even if curriculum *content* starts seeded from TypeScript files, **answer keys (`correctIndex`, `acceptedAnswers`, `solutionCode`) must NOT be sent directly to unsubmitted client quizzes/challenges** once server-side scoring is introduced. Therefore, during Phase 2 database seeding, `Subject`, `Lesson`, `QuizQuestion`, `PracticeChallenge`, `InterviewQuestion`, and `Project` should be seeded into PostgreSQL so API endpoints can strip answer keys server-side while keeping the TypeScript files as the initial seed source of truth!
* **Truly Permanent Static Assets:** Tailwind design tokens, navigation structure, SVG illustrations in `public/images/`, and `DifficultyLevel` / `InterviewCategory` enums.

### Category B – Database-Managed Data (User-Specific & Transactional)
Data created or mutated by individual learners over time:
* **Why it belongs here:** Must survive browser clearing, sync across devices, enforce authorization boundaries, and power streaks/analytics.
* **Migration timing:** **Immediate (Phase 2, P0/P1).**
* **Admin editability:** Read/inspectable by Admins in User Management (and resettable/adjustable for support), never authored globally.
* **Versioning / Publishing:** Not applicable (uses `createdAt`, `updatedAt`, and immutable attempt/submission logs).

### Category C – Admin-Managed Content (CMS & Platform Config)
Curriculum, assessments, gamification rules, and global settings managed by Admins/Content Editors via `/admin`:
* **Why it belongs here:** Enables adding new lessons, fixing typos, updating SQL/DAX examples, expanding `acceptedAnswers`, adding portfolio projects, and tuning achievement thresholds without code deployments.
* **Migration timing:** Seeded into PostgreSQL in Phase 2 (so foreign keys from `LessonProgress`, `QuizAttempt`, etc. are valid immediately), with full `/admin` CRUD UI built in Phase 3 (or late Phase 2).
* **Versioning / Publishing:** **Requires `status` (`DRAFT | IN_REVIEW | PUBLISHED | ARCHIVED`)**, `publishedAt`, `updatedAt`, and `AuditLog` tracking (and optional `version` integer on `Lesson`).

---

## 2. Master Data Classification Table

| Data Domain | Current Source | Category (Phase 2 -> Phase 3) | Migration Timing | Admin Editable? | Needs Draft / Publish / Versioning? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Design Tokens, UI Icons, Static SVGs | `src/styles/tokens.css`, `Icons.tsx`, `public/images/*` | **Category A** (Permanent Static) | Never | No | Git versioned |
| 4-Stage Roadmap Layout Labels | `LEARNING_STAGES` in `src/app/page.tsx` | **Category A** initially -> **Category C** optional | Phase 3+ | Optional | No |
| Rotating Data Facts (`DATA_FACTS`) | `src/data/factsAndAchievements.ts` | **Category A** initially -> **Category C** (`SystemSetting` / table) | Phase 3 | Yes | Optional (`isActive`) |
| Subjects (`SubjectMeta` — 10) | `src/data/subjects.ts` | **Category A** (seed) -> **Category C** | Seed in Phase 2; CMS in Phase 3 | Yes | Yes (`status`, `sortOrder`) |
| Lessons & Sections (144) | `src/data/lessons/*.ts` | **Category A** (seed) -> **Category C** | Seed in Phase 2; CMS in Phase 3 | Yes (Admin & Editor) | Yes (`status`, `version`, `publishedAt`) |
| Knowledge Check Quizzes | `Lesson.knowledgeCheck` | **Category A/B** (seed in DB; server-scored) -> **Category C** | **Phase 2** (must be in DB for server scoring) | Yes (Admin & Editor) | Yes (via Lesson or Quiz status) |
| Practice Challenges (11) | `src/data/practiceChallenges.ts` | **Category A/B** (seed in DB; server-validated) -> **Category C** | **Phase 2** (must be in DB to hide `acceptedAnswers`) | Yes (Admin & Editor) | Yes (`status`) |
| Interview Q&As & Quick Checks (367 / 274) | `src/data/interviewQuestions/*.ts` | **Category A/B** (seed in DB; server-scored MCQs) -> **Category C** | **Phase 2** | Yes (Admin & Editor) | Yes (`status`) |
| Portfolio Projects & Sample CSVs (8) | `src/data/projects.ts` | **Category A** (seed) -> **Category C** | Seed in Phase 2; CMS in Phase 3 | Yes | Yes (`status`) |
| Achievement Definitions (9) | `src/data/factsAndAchievements.ts` | **Category A** (seed) -> **Category C** | Seed in Phase 2 | Yes (Admin) | Yes (`isActive`) |
| User Accounts, Sessions, Profiles, Tokens | *Missing today* | **Category B** | **Phase 2 (Immediate)** | User Management (Admin) | Account status (`ACTIVE`, `SUSPENDED`) |
| Lesson Progress & Bookmarks | `localStorage` (`datapath_learner_progress_v1`) | **Category B** | **Phase 2 (Immediate)** | Read/Reset (Admin support) | Timestamps |
| Quiz Attempts & Responses | Ephemeral `useState` + `quizScores` | **Category B** | **Phase 2 (Immediate)** | Read/Analytics | Immutable attempt log |
| Practice Submissions | Ephemeral `useState` + `solvedChallenges` | **Category B** | **Phase 2 (Immediate)** | Read/Analytics | Immutable submission log |
| Interview History & Mock Attempts | Ephemeral `useState` + `practicedInterviews` | **Category B** | **Phase 2 (Immediate)** | Read/Analytics | Immutable attempt log |
| Project Checklist Progress & Submissions | `completedProjects` (`localStorage`) | **Category B** | **Phase 2 (Immediate)** | Review/Read (Admin) | Status (`IN_PROGRESS`, `SUBMITTED`, `COMPLETED`) |
| User Achievements, Daily Activity & Streaks | Computed / *Missing* | **Category B** | **Phase 2 (Immediate)** | Grant/Revoke (Admin) | Timestamps |
| User Preferences, Notifications, Audit Logs | *Missing today* | **Category B** (User) / **Category C** (System) | **Phase 2 / Phase 3** | System/Audit (Admin) | Timestamps |
