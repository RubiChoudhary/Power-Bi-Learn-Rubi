# 02 – Frontend Data Structure Audit

This document audits every existing data structure in `src/utils/types.ts` and `src/data/`, documenting only fields that **actually exist today**, followed by clearly separated recommendations for new backend fields.

---

## A. Curriculum Module

### Existing Data Structures
* **Subjects (`SubjectMeta` in `src/utils/types.ts`, `src/data/subjects.ts`):**
  * Fields: `id: SubjectId` (union of 10 string literals), `title`, `shortTitle`, `description`, `levelRange`, `accentColor`, `bgTint`, `iconName`, `outcomes: string[]`.
* **Lessons (`Lesson` in `src/utils/types.ts`, `src/data/lessons/*.ts`):**
  * Fields: `id`, `slug`, `subjectId`, `title`, `level` (`DifficultyLevel`), `estimatedMinutes`, `simpleIntro`, `whyItMatters`, `realLifeExample: { industry, scenario }`, `visual: VisualDiagramSpec`, `stepByStep: { stepTitle, detail }[]`, `practicalExample: PracticalExample`, `commonMistakes: { mistake, fix }[]`, `practiceExercise: { prompt, hint, solution }`, `interactiveActivity: InteractiveActivity`, `knowledgeCheck: QuizQuestion[]`, `keyTakeaways: string[]`, `relatedSlugs?: { subjectId, slug, title }[]`.
* **Relationships & Dependencies:**
  * Lessons reference subjects via `subjectId` (and URL key `${subjectId}/${slug}` via `makeLessonKey`).
  * There is **no separate "Topic" entity**—each `Lesson` represents a topic (`/library/[subject]/[topic]` uses `slug` for the lesson).
  * `DATA_FACTS` (`{ fact, takeaway, category }[]` in `src/data/factsAndAchievements.ts`) is standalone static inspiration content for the Dashboard.
  * **No separate `LessonResource` array exists** in `Lesson` today (visual SVGs are mapped by `subjectId` inside `VisualDiagram.tsx`).
* **Consuming Components:** `AppShell.tsx`, `page.tsx` (Dashboard), `library/page.tsx`, `library/[subject]/page.tsx`, `library/[subject]/[topic]/page.tsx`, `VisualDiagram.tsx`, `InteractiveActivityBox.tsx`.
* **Static vs. Dynamic:** Currently 100% static TypeScript arrays.
* **Database & Backend Ownership:** Initially static (`Category A`); eventually Admin-managed (`Category C`) in PostgreSQL (`Subject`, `Lesson`, `LessonSection`, `LessonResource`).
* **Recommended New Fields (Not Currently Present):** `status` (`DRAFT | PUBLISHED | ARCHIVED`), `sortOrder`, `version`, `publishedAt`, `createdAt`, `updatedAt`, `createdById`.

---

## B. Learning Progress Module

### Existing Data Structure (`LearnerProgress` in `src/utils/types.ts`)
* `completedLessons: string[]` — format `${subjectId}/${slug}`
* `inProgressLessons: string[]` — lessons visited (`markVisited`) and not yet completed
* `savedLessons: string[]` — bookmarked lesson keys
* `recentLessons: { key: string; visitedAt: string }[]` — capped at 8 most recent visits
* `quizScores: Record<string, { score: number; total: number; passed: boolean }>` — keyed by `lessonKey`
* `solvedChallenges: string[]` — Practice Challenge IDs
* `completedProjects: string[]` — Project slugs
* `practicedInterviews: string[]` — Interview Question IDs
* `lastVisitedKey: string | null` — most recently visited `lessonKey`

### Audit of Requested Sub-Items
| Item | Current Status in Code |
| :--- | :--- |
| Started lessons | **Exists** as `inProgressLessons: string[]` (added by `markVisited` if not already completed). |
| Completed lessons | **Exists** as `completedLessons: string[]` (toggled manually by `toggleComplete`; no `completedAt` timestamp). |
| Lesson completion % | **Not stored per lesson** (lesson is binary completed/incomplete). Overall % and Subject % are computed dynamically in UI memos. |
| Last visited lessons | **Exists** via `lastVisitedKey` and `recentLessons` (up to 8 entries with `visitedAt` ISO string). |
| Reading progress | **Does not exist** (no scroll depth or section progress stored). |
| Time spent learning | **Does not exist** (only static `lesson.estimatedMinutes` exists). |
| Overall progress | **Computed dynamically** (`completedLessons.length / ALL_LESSONS.length`). |
| Subject-wise progress | **Computed dynamically** per subject (`subDone / subLessons.length`). |

* **Storage & Consumers:** `progressService.ts` (`localStorage`) -> `LearningContext.tsx` -> Dashboard, Sidebar, Library, Subject, Lesson, Achievements pages.
* **Database & Backend Ownership:** **Must move to PostgreSQL (`Category B`)** owned by authenticated user (`LessonProgress`, `Bookmark`, `LearningActivity`, `LearningStreak`).
* **Recommended New Fields:** `startedAt`, `completedAt`, `lastVisitedAt`, `readingProgressPct` (0–100), `timeSpentSeconds`, `currentStreakDays`, `longestStreakDays`, `lastActivityDate`.

---

## C. Quiz System Module

### Existing Data Structures
* **Question (`QuizQuestion`):** `id`, `question`, `options: string[]`, `correctIndex: number`, `explanation: string` (embedded inside `Lesson.knowledgeCheck[]`).
* **Stored Score (`LearnerProgress.quizScores`):** `{ [lessonKey]: { score: number; total: number; passed: boolean } }`.
* **Scoring & Validation:** **Calculated 100% on the frontend** in `KnowledgeCheckQuiz.tsx` (`answers[q.id] === q.correctIndex`), and pass threshold (`score / total >= 0.6`) is evaluated client-side in `LearningContext.tsx` (`recordQuizScore`).
* **Attempts, Retry & Answer History:**
  * `submitted` and `answers` (`Record<string, number>`) are ephemeral React `useState` inside `KnowledgeCheckQuiz.tsx`.
  * **Retry:** Full quiz reset only (`handleRetry` clears all `answers` and sets `submitted = false`). No "retry incorrect only" mode.
  * **Answer History:** **Does not exist**—`recordQuizScore` overwrites `quizScores[lessonKey]` with the latest submission (even if lower than a previous score, despite the UI badge reading `"Best Saved Score"`).
* **Consuming Components:** `KnowledgeCheckQuiz.tsx`, `library/[subject]/[topic]/page.tsx`, `library/[subject]/page.tsx`, `page.tsx`, `achievements/page.tsx`.
* **Database & Backend Ownership:** Quiz definitions initially static (`Category A`) -> Admin-managed (`Category C`); attempts/responses/scores **must be database-managed and server-scored (`Category B`)** (`Quiz`, `QuizQuestion`, `QuizOption`, `QuizAttempt`, `QuizResponse`). `correctIndex` must never be sent to the client before submission.
* **Recommended New Fields:** `QuizAttempt.bestScore`, `attemptNumber`, `submittedAt`, `passed`, `QuizResponse.selectedOptionId`, `isCorrect`.

---

## D. Practice System Module

### Existing Data Structure (`PracticeChallenge` in `src/utils/types.ts`, `src/data/practiceChallenges.ts`)
* Fields: `id`, `track` (`"Excel" | "SQL" | "Python" | "Statistics" | "Power BI" | "DAX"`), `level`, `title`, `scenario`, `sampleTable?: { headers: string[]; rows: (string | number)[][] }`, `prompt`, `acceptedAnswers: string[]`, `placeholder`, `hint`, `solutionCode`, `explanation`.
* **User Submissions & Validation:**
  * Typed input (`inputs[ch.id]`) and feedback (`feedback[ch.id]`) live in ephemeral `useState` inside `src/app/practice/page.tsx`.
  * Validation runs client-side using `normalizeAnswer()` (`src/utils/formatters.ts`) against `acceptedAnswers`.
  * Only `solvedChallenges: string[]` persists to `localStorage` via `markChallengeSolved(challengeId)`.
  * **Attempt History:** **Does not exist** (no submitted code text, timestamps, or attempt counts stored).
* **Consuming Components:** `src/app/practice/page.tsx`, `src/app/page.tsx`, `src/app/achievements/page.tsx`.
* **Database & Backend Ownership:** Challenges initially static -> Admin-managed; submissions/validation/attempt history **database-managed and server-validated** (`PracticeChallenge`, `PracticeSubmission`) so `acceptedAnswers` and `solutionCode` are not exposed prior to submission/reveal.
* **Recommended New Fields:** `submittedAnswer`, `isCorrect`, `usedHint`, `revealedSolution`, `submittedAt`.

---

## E. Interview Preparation Module

### Existing Data Structures (`InterviewQuestion` & `InterviewQuickCheck` in `src/utils/types.ts`)
* `InterviewQuestion`: `id`, `question`, `difficulty` (`DifficultyLevel`), `category` (`"Conceptual" | "Scenario" | "Technical" | "Behavioral"`), `whatInterviewerLooksFor`, `sampleAnswer`, `keyPoints: string[]`, `followUpTip?: string`, `quickCheck?: { prompt, options, correctIndex, explanation }`.
* **Lookup & Wrapper (`InterviewEntry` in `src/data/interviewQuestions/index.ts`):** Joins question with `lessonKey`, `subjectId`, `slug`, `lessonTitle`, `subjectTitle`, `subjectShortTitle`, `subjectAccent`, `subjectBgTint`.
* **Persisted State:** `practicedInterviews: string[]` (question IDs marked practiced via `toggleInterviewPracticed`).
* **Mock Interview Mode (`src/app/interviews/page.tsx`):**
  * Shuffles `quickCheck` MCQs deterministically via `quizSeed` in React `useState`.
  * Scoring (`mockScore`) runs client-side; results are ephemeral (`quizAnswers`, `quizSubmitted`) and **not saved** to `localStorage`.
  * **Interview History:** **Does not exist** beyond `practicedInterviews: string[]`.
* **Consuming Components:** `InterviewQuestionsSection.tsx`, `src/app/interviews/page.tsx`, `src/app/library/[subject]/[topic]/page.tsx`, `src/app/achievements/page.tsx`, `src/app/page.tsx`.
* **Database & Backend Ownership:** Questions initially static -> Admin-managed; practiced status, mock attempts, and scores **database-managed (`Category B`)** (`InterviewQuestion`, `InterviewOption`, `InterviewAttempt`, `InterviewResponse`).
* **Recommended New Fields:** `MockInterviewAttempt` (`subjectFilter`, `difficultyFilter`, `questionCount`, `score`, `total`, `startedAt`, `submittedAt`), `practicedAt`, `selfRating` / `notes`.

---

## F. Portfolio Projects Module

### Existing Data Structure (`PortfolioProject` in `src/utils/types.ts`, `src/data/projects.ts`)
* Fields: `slug`, `title`, `domain`, `level`, `duration`, `tools: string[]`, `businessProblem`, `objective`, `datasetStructure: { tableName, columns: { name, type, description }[] }[]`, `sampleCsvFilename`, `sampleCsvContent` (inline CSV string), `cleaningSteps: string[]`, `analysisProcess: string[]`, `kpis: { name, formula, meaning }[]`, `dashboardRequirements: string[]`, `expectedInsights: string[]`, `presentationTips: string[]`.
* **Persisted State:** `completedProjects: string[]` (binary completion by `slug` via `toggleProjectComplete`).
* **Checklists & User Submissions:**
  * `dashboardRequirements` and `cleaningSteps` are static display lists—**interactive per-item checklist progress does not exist**.
  * **User project submissions** (e.g., GitHub URL, Power BI `.pbix`/screenshots, reflection notes) **do not exist**.
* **Consuming Components:** `src/app/projects/page.tsx`, `src/app/projects/[slug]/page.tsx`, `src/app/achievements/page.tsx`, `src/app/page.tsx`.
* **Database & Backend Ownership:** Project definitions initially static -> Admin-managed; per-checklist progress and learner submissions **database-managed (`Category B`)** (`Project`, `ProjectChecklistItem`, `ProjectProgress`, `ProjectChecklistProgress`, `ProjectSubmission`).
* **Recommended New Fields:** `ProjectChecklistItem` (`id`, `sectionType`, `label`, `sortOrder`), `ProjectSubmission` (`githubUrl`, `liveDashboardUrl`, `notes`, `fileUrl`, `submittedAt`, `status`).

---

## G. Achievements & Gamification Module

### Existing Data Structure (`AchievementDef` in `src/utils/types.ts`, `src/data/factsAndAchievements.ts`)
* Fields: `id`, `title`, `description`, `badgeColor`, `criteriaText`. (9 milestones total).
* **Unlocking Logic:** Computed at render time in `src/app/page.tsx` and `src/app/achievements/page.tsx` from `completedLessons`, `quizScores`, `solvedChallenges`, `completedProjects`, and `practicedInterviews`.
* **Missing Elements:**
  * No persisted `UserAchievement` records or `unlockedAt` timestamps.
  * **No learning streaks**, **no daily activity log**, and **no points/XP system**.
* **Database & Backend Ownership:** Rules/definitions (`Achievement`) Admin-managed (`Category C`); earned badges (`UserAchievement`), `LearningActivity`, and `LearningStreak` **database-managed (`Category B`)**.
* **Recommended New Fields:** `Achievement.ruleType`, `Achievement.threshold`, `Achievement.isActive`, `UserAchievement.unlockedAt`, `LearningStreak` (`currentStreak`, `longestStreak`, `lastActiveDate`).
