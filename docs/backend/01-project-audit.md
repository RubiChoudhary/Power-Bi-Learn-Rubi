# 01 – Existing Project Structure & Feature Audit

**Project:** Learn Rubi (`learning` v0.1.0)  
**Repository:** `Power-Bi-Learn-Rubi` (`main` branch)  
**Audit Date:** 2026-12-04  
**Scope:** Strictly read-only inspection of the existing Next.js frontend application. No packages, database tables, or runtime code were modified.

---

## 1. Technology Stack & Build Configuration

| Layer | Technology / Version | Source File |
| :--- | :--- | :--- |
| Framework | Next.js `16.4.6` (App Router + Turbopack) | `package.json`, `next.config.ts` |
| UI Runtime | React `19.3.0`, React DOM `19.3.0` | `package.json` |
| Language | TypeScript `^5` (`strict: true`, `@/* -> ./src/*`) | `tsconfig.json` |
| Styling | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), CSS custom properties | `package.json`, `src/app/globals.css`, `src/styles/tokens.css` |
| Linting | ESLint `^9` (`eslint-config-next` `16.4.6`: core-web-vitals + typescript) | `eslint.config.mjs` |
| Next.js Experiments | `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true` | `next.config.ts` |
| External Backend / DB / Auth | **None** (100% static TypeScript modules + browser `localStorage`) | Root inspection (no `.env*`, no `src/app/api/`) |

> **Important Next.js 16 Observation:** `next.config.ts` enables `cacheComponents: true` and `partialPrefetching: true`. All dynamic routes (`/library/[subject]`, `/library/[subject]/[topic]`, `/projects/[slug]`), `/interviews`, and `AppShell` navigation currently wrap client hooks (`useParams`, `useSearchParams`, `usePathname`) in `<Suspense>` boundaries so static/partial prerendering succeeds cleanly.

---

## 2. Complete Directory & File Inventory

### App Router Pages & Layouts (`src/app/`)

| Route | File Path | Rendering Mode | Purpose |
| :--- | :--- | :--- | :--- |
| Root Layout | `src/app/layout.tsx` | Server Layout | Loads Google Fonts (`Outfit`, `Plus Jakarta Sans`, `JetBrains Mono`), wraps app in `<LearningProvider>` + `<AppShell>`. |
| `/` | `src/app/page.tsx` | Client (`"use client"`) | Dashboard: Hero banner, Continue Learning CTA, ProgressRing, 4-stage roadmap, SVG diagram gallery, difficulty bars, rotating data facts, recommended/recent lessons, achievement preview, 10-subject grid. |
| `/library` | `src/app/library/page.tsx` | Client (`"use client"`) | Curriculum explorer across all 144 lessons with search, subject dropdown, level filter, and `All / Completed / Saved` tabs. |
| `/library/[subject]` | `src/app/library/[subject]/page.tsx` | Client (`"use client"`) + `<Suspense>` | Subject overview: outcomes, subject progress bar, level filter, ordered lesson list with quiz scores, and link to subject interview questions. |
| `/library/[subject]/[topic]` | `src/app/library/[subject]/[topic]/page.tsx` | Client (`"use client"`) + `<Suspense>` | Full 11-section interactive lesson view (intro, why it matters, real-life example, visual diagram, steps, code example, mistakes, interactive activity, practice exercise, knowledge check quiz, interview prep, takeaways, related/adjacent nav). |
| `/practice` | `src/app/practice/page.tsx` | Client (`"use client"`) | Hands-on formula/query/expression challenges across 6 tracks (`Excel`, `SQL`, `Python`, `Statistics`, `Power BI`, `DAX`). |
| `/interviews` | `src/app/interviews/page.tsx` | Client (`"use client"`) + `<Suspense>` | Dedicated Interview Prep Hub with filterable Q&A Bank (367 questions) and randomized Mock Interview Quiz mode (274 MCQs). |
| `/projects` | `src/app/projects/page.tsx` | Client (`"use client"`) | Directory of 8 end-to-end portfolio projects with completion status. |
| `/projects/[slug]` | `src/app/projects/[slug]/page.tsx` | Client (`"use client"`) + `<Suspense>` | Full project brief: problem/objective, dataset schema tables, downloadable sample CSV, cleaning/analysis steps, KPIs, dashboard requirements, insights, presentation tips, and completion toggle. |
| `/achievements` | `src/app/achievements/page.tsx` | Client (`"use client"`) | 5 summary counters, 9 milestone badges, bookmarked lessons list, and progress reset confirmation. |

### Components (`src/components/`)

| Category | File Path | Responsibility |
| :--- | :--- | :--- |
| Layout Shell | `src/components/layout/AppShell.tsx` | Fixed Navy sidebar (`NAV_ITEMS` + 10-subject list + sidebar overall progress bar), mobile drawer, sticky top header with live global lesson search, and `<Suspense>`-wrapped `DesktopNavLinks` / `MobileNavLinks`. |
| Common UI | `src/components/common/Icons.tsx` | Inline SVG icon components (`SubjectIcon`, `IconHome`, `IconBook`, `IconTerminal`, `IconBriefcase`, `IconAward`, `IconSearch`, `IconCheck`, `IconBookmark`, `IconArrowRight`, `IconArrowLeft`, `IconInterview`). |
| Common UI | `src/components/common/LevelBadge.tsx` | Renders `Beginner` (emerald), `Intermediate` (amber), `Advanced` (indigo) pill badges. |
| Common UI | `src/components/common/ProgressRing.tsx` | SVG circular mastery ring displaying rounded percentage (`Mastery`). |
| Lesson Sections | `src/components/sections/VisualDiagram.tsx` | Renders 6 diagram types (`flow`, `comparison`, `table-transform`, `schema`, `chart-bars`, `pyramid`) plus subject-mapped reference SVG illustrations from `public/images/`. |
| Lesson Sections | `src/components/sections/InteractiveActivityBox.tsx` | Interactive MCQ (`guess-result`, `spot-mistake`) and ordered step-clicker (`order-steps`) exercises. |
| Lesson Sections | `src/components/sections/KnowledgeCheckQuiz.tsx` | Multi-question MCQ quiz per lesson with option selection, scoring, green/rose feedback, explanations, retry reset, and `Best Saved Score` badge. |
| Lesson Sections | `src/components/sections/InterviewQuestionsSection.tsx` | Per-lesson interview Q&A cards (`What Interviewers Look For`, `Reveal Model Answer`, `Mark Practised`) + `Rapid-Fire Interview Screen` MCQs. |

### Context, Hooks, Services, Utilities & Types

| Layer | File Path | Responsibility |
| :--- | :--- | :--- |
| Global State | `src/context/LearningContext.tsx` | Provides `progress`, `isHydrated`, and action callbacks (`markVisited`, `toggleComplete`, `toggleSaved`, `recordQuizScore`, `markChallengeSolved`, `toggleProjectComplete`, `toggleInterviewPracticed`, `resetProgress`). |
| Hook | `src/hooks/useLearningProgress.ts` | Thin wrapper returning `useContext(LearningContext)`. |
| Persistence Service | `src/services/progressService.ts` | Reads/writes/removes `LearnerProgress` JSON under `localStorage` key `datapath_learner_progress_v1`. |
| Utilities | `src/utils/formatters.ts` | `makeLessonKey`, `parseLessonKey`, `normalizeAnswer` (for Practice Zone validation), `downloadCsv` (browser Blob download for project CSVs). |
| TypeScript Types | `src/utils/types.ts` | Canonical interfaces for `SubjectMeta`, `Lesson`, `QuizQuestion`, `InterviewQuestion`, `PracticeChallenge`, `PortfolioProject`, `AchievementDef`, `LearnerProgress`, etc. |

### Static Data & Content Modules (`src/data/`)

| File Path | Contents & Scale |
| :--- | :--- |
| `src/data/subjects.ts` | `SUBJECTS` (10 subjects) + `getSubjectById()`. |
| `src/data/lessons/index.ts` | `ALL_LESSONS` (144 lessons across 10 files) + `getLessonsBySubject()`, `getLessonBySlug()`, `getAdjacentLessons()`. |
| `src/data/lessons/*.ts` | `fundamentals.ts` (9), `excel.ts` (15), `sql.ts` (19), `statistics.ts` (13), `python.ts` (16), `dataCleaning.ts` (10), `powerBi.ts` (22), `dax.ts` (18), `storytelling.ts` (13), `advancedAnalytics.ts` (9). |
| `src/data/interviewQuestions/index.ts` | `INTERVIEW_QUESTIONS_BY_LESSON`, `ALL_INTERVIEW_ENTRIES` (367 questions, 274 `quickCheck` MCQs across all 144 lessons). |
| `src/data/interviewQuestions/*.ts` | 10 subject-specific interview question modules mirroring the 10 lesson files. |
| `src/data/practiceChallenges.ts` | `PRACTICE_CHALLENGES` (11 interactive input challenges across 6 tracks). |
| `src/data/projects.ts` | `PORTFOLIO_PROJECTS` (8 case studies with inline CSV strings) + `getProjectBySlug()`. |
| `src/data/factsAndAchievements.ts` | `DATA_FACTS` (7 rotating facts) + `ACHIEVEMENTS` (9 milestone definitions). |

### Public Assets (`public/`)

* Brand icon: `public/icons/datapath-logo.svg`
* Custom educational SVGs: `public/images/analytics-workflow.svg`, `public/images/dashboard-hierarchy.svg`, `public/images/data-cleaning-before-after.svg`, `public/images/dax-filter-context.svg`, `public/images/sql-joins-diagram.svg`, `public/images/star-schema-diagram.svg`
* Default Next.js scaffold SVGs: `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`

### Existing API Integrations & Authentication

* **Existing API routes:** **None** (`src/app/api/` does not exist).
* **Existing backend/third-party APIs:** **None** (only Google Fonts stylesheet links in `src/app/layout.tsx`).
* **Existing authentication logic:** **None** (anonymous single-browser session via `localStorage`).

---

## 3. Ownership Identification (9 Key Questions)

1. **Files managing application state:**
   - Global learner state: `src/context/LearningContext.tsx`, `src/hooks/useLearningProgress.ts`
   - Ephemeral UI/filter/quiz state: local `useState` inside `src/app/page.tsx`, `src/app/library/page.tsx`, `src/app/library/[subject]/page.tsx`, `src/app/library/[subject]/[topic]/page.tsx`, `src/app/practice/page.tsx`, `src/app/interviews/page.tsx`, `src/components/layout/AppShell.tsx`, `src/components/sections/KnowledgeCheckQuiz.tsx`, `src/components/sections/InterviewQuestionsSection.tsx`, `src/components/sections/InteractiveActivityBox.tsx`, `src/components/sections/VisualDiagram.tsx`.
2. **Files managing learning progress:**
   - `src/services/progressService.ts`, `src/context/LearningContext.tsx`, `src/utils/types.ts` (`LearnerProgress`), `src/utils/formatters.ts` (`makeLessonKey`, `parseLessonKey`).
3. **Files containing curriculum data:**
   - `src/data/subjects.ts`, `src/data/lessons/index.ts`, all 10 `src/data/lessons/*.ts` files, `src/data/interviewQuestions/index.ts`, all 10 `src/data/interviewQuestions/*.ts` files, and `src/data/factsAndAchievements.ts` (`DATA_FACTS`).
4. **Files managing quizzes and practice:**
   - Quizzes: `src/components/sections/KnowledgeCheckQuiz.tsx`, `knowledgeCheck` arrays inside `src/data/lessons/*.ts`, `recordQuizScore` in `src/context/LearningContext.tsx`.
   - Practice: `src/app/practice/page.tsx`, `src/data/practiceChallenges.ts`, `normalizeAnswer` in `src/utils/formatters.ts`, `markChallengeSolved` in `src/context/LearningContext.tsx`.
   - Interview Quizzes/Practice: `src/app/interviews/page.tsx`, `src/components/sections/InterviewQuestionsSection.tsx`, `toggleInterviewPracticed` in `src/context/LearningContext.tsx`.
5. **Files managing achievements:**
   - Definitions: `src/data/factsAndAchievements.ts` (`ACHIEVEMENTS`).
   - Unlock calculation (duplicated in two places): `src/app/page.tsx` (`unlockedAchievements` memo, lines 115–137) and `src/app/achievements/page.tsx` (`unlockedIds` memo, lines 18–34).
6. **Files managing projects:**
   - `src/data/projects.ts`, `src/app/projects/page.tsx`, `src/app/projects/[slug]/page.tsx`, `downloadCsv` in `src/utils/formatters.ts`, `toggleProjectComplete` in `src/context/LearningContext.tsx`.
7. **Files managing user preferences:**
   - **None exist yet.** There are no persisted user preferences (theme, daily goal, track focus, notification settings) anywhere in `LearnerProgress` or `localStorage`.
8. **Components/modules depending on `localStorage`:**
   - Directly: `src/services/progressService.ts` (the sole file calling `window.localStorage`).
   - Indirectly via `LearningContext`: `AppShell.tsx`, `DashboardPage`, `LibraryPage`, `SubjectPageContent`, `LessonPageContent`, `PracticeZonePage`, `InterviewsContent`, `ProjectsPage`, `ProjectDetailContent`, and `AchievementsPage`.
9. **Components tightly coupled to static data:**
   - `AppShell.tsx` (imports `ALL_LESSONS`, `SUBJECTS` directly for sidebar & global search).
   - `src/app/page.tsx` (imports `ALL_LESSONS`, `getLessonBySlug`, `SUBJECTS`, `ACHIEVEMENTS`, `DATA_FACTS`).
   - `src/app/library/page.tsx`, `[subject]/page.tsx`, `[subject]/[topic]/page.tsx` (import directly from `@/data/lessons`, `@/data/subjects`, `@/data/interviewQuestions`).
   - `src/app/practice/page.tsx` (imports `PRACTICE_CHALLENGES`).
   - `src/app/interviews/page.tsx` (imports `ALL_INTERVIEW_ENTRIES`, `SUBJECTS`, `ALL_LESSONS`).
   - `src/app/projects/page.tsx`, `[slug]/page.tsx` (import `PORTFOLIO_PROJECTS`, `getProjectBySlug`).
   - `src/app/achievements/page.tsx` (imports `ALL_LESSONS`, `getLessonBySlug`, `ACHIEVEMENTS`).

---

## 4. Current Data Flow

```text
Static TS Modules (src/data/*)            Browser localStorage ("datapath_learner_progress_v1")
   │                                         │
   │  Direct ES module imports               │  progressService.load() on mount (useEffect)
   ▼                                         ▼
Pages & Components                    LearningProvider (src/context/LearningContext.tsx)
   │                                         │
   │  Reads static curriculum                │  Exposes progress + mutation callbacks
   │  & combines with progress               ▼
   └──────────────────────────────►  useLearningProgress() Hook
                                             │
                                             │  On user action (complete, bookmark, quiz, solve, etc.)
                                             ▼
                                     updateAndPersist() ──► setProgress() + progressService.save()
```

**Key Architectural Observations:**
* **Good foundation:** `progressService.ts` already isolates `localStorage` behind a single service abstraction, and `LessonPage` / `SubjectPage` / `ProjectDetailPage` are already wrapped in `<Suspense>`, simplifying future async loading states.
* **Current limitations:**
  1. Static curriculum is bundled directly into the client JavaScript bundle (all 144 lessons + 367 interview questions + 8 CSVs), which will grow linearly if content scales.
  2. Answer keys (`correctIndex` in quizzes/interviews and `acceptedAnswers` in Practice Zone) are shipped to the browser and evaluated client-side.
  3. Achievement unlock logic is duplicated between `src/app/page.tsx` and `src/app/achievements/page.tsx`.
  4. All progress lives in a single unauthenticated `localStorage` key (`datapath_learner_progress_v1`) with no timestamps for completions, quiz history, or streaks.
