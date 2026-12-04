# 03 – LocalStorage & Client-Side Storage Audit

This document presents an exhaustive search of `src/` for `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB`, `createContext`, `useReducer`, and `useState`.

---

## 1. Browser Persistence Audit Table

A codebase-wide scan confirmed:
* **`localStorage`**: Used in **1 file** (`src/services/progressService.ts`).
* **`sessionStorage`**: **0 occurrences**.
* **`document.cookie` / cookies**: **0 occurrences**.
* **`indexedDB`**: **0 occurrences**.
* **`useReducer`**: **0 occurrences**.
* **`createContext`**: **1 occurrence** (`src/context/LearningContext.tsx`).

| File Path | Storage Mechanism / Key | Stored Data | Purpose | Read Location | Write Location | User-Specific | Backend Required | Migration Priority |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `src/services/progressService.ts` | `localStorage`: `"datapath_learner_progress_v1"` | JSON-serialized `LearnerProgress` object (see Section 2 below) | Persist learner progress across browser reloads without a backend | `progressService.load()` called in `LearningContext.tsx` line 37 (`useEffect` on mount) | `progressService.save()` (called by `updateAndPersist` in `LearningContext.tsx` lines 42–49) & `progressService.reset()` (`removeItem`) | **Yes** | **Yes** | **High (P0)** |
| `src/context/LearningContext.tsx` | React Context (`LearningContext`) + `useState<LearnerProgress>` + `useState<boolean>` (`isHydrated`) | In-memory mirror of `LearnerProgress` + hydration flag | Share progress and mutation callbacks globally across all routes | `useLearningProgress()` hook (`src/hooks/useLearningProgress.ts`), consumed by `AppShell` and 8 pages | `markVisited`, `toggleComplete`, `toggleSaved`, `recordQuizScore`, `markChallengeSolved`, `toggleProjectComplete`, `toggleInterviewPracticed`, `resetProgress` | **Yes** | **Yes** (hydrate from API once authenticated) | **High (P0)** |

---

## 2. Ephemeral Component-Local `useState` Inventory (Non-Persisted)

| File Path | State Variables | Purpose | Needs Backend? |
| :--- | :--- | :--- | :--- |
| `src/app/page.tsx` | `factIdx` | Cycles through `DATA_FACTS` | No |
| `src/app/library/page.tsx` | `query`, `selectedSubject`, `selectedLevel`, `statusFilter` | UI filtering | No |
| `src/app/library/[subject]/page.tsx` | `levelFilter` | UI filtering | No |
| `src/app/library/[subject]/[topic]/page.tsx` | `showHint`, `showSolution`, `copiedCode` | Lesson UI toggles | No |
| `src/app/practice/page.tsx` | `activeTrack`, `inputs`, `feedback` | Challenge text inputs & feedback banners | **Yes** (submissions & attempt history should persist) |
| `src/app/interviews/page.tsx` | `mode`, `query`, `selectedSubject`, `selectedLevel`, `selectedCategory`, `statusFilter`, `visibleCount`, `openIntent`, `openAnswer`, `inlineMcqPick`, `quizSubject`, `quizLevel`, `quizLength`, `quizSeed`, `quizAnswers`, `quizSubmitted` | Q&A bank filters + ephemeral Mock Quiz state | **Yes** (mock quiz attempts & scores should persist) |
| `src/components/layout/AppShell.tsx` | `mobileOpen`, `searchQuery`, `searchFocused` | Navigation drawer & search dropdown | No |
| `src/components/sections/InteractiveActivityBox.tsx` | `selected`, `completedSteps` | Mini-activity interaction state | Optional |
| `src/components/sections/InterviewQuestionsSection.tsx` | `openIntent`, `openAnswer`, `mcqAnswers`, `mcqSubmitted` | Per-lesson interview toggles & quick checks | **Yes** (quick check attempts/scores if tracked) |
| `src/components/sections/KnowledgeCheckQuiz.tsx` | `answers`, `submitted` | Active quiz attempt before submission | **Yes** (responses/attempts should persist on submit) |
| `src/components/sections/VisualDiagram.tsx` | `showAfter` | Before/After table toggle | No |

---

## 3. Deep Inspection of `"datapath_learner_progress_v1"`

Defined in `src/services/progressService.ts` and `src/utils/types.ts`:

```json
{
  "completedLessons": ["fundamentals/what-is-data-analytics"],
  "inProgressLessons": ["sql/select-and-from"],
  "savedLessons": ["dax/calculate"],
  "recentLessons": [
    { "key": "sql/select-and-from", "visitedAt": "2026-12-04T12:00:00.000Z" }
  ],
  "quizScores": {
    "fundamentals/what-is-data-analytics": { "score": 2, "total": 2, "passed": true }
  },
  "solvedChallenges": ["prac-sql-1"],
  "completedProjects": ["sales-performance-dashboard"],
  "practicedInterviews": ["iq-sql-1-1"],
  "lastVisitedKey": "sql/select-and-from"
}
```

### Identified Quirks & Limitations in Current Implementation
1. **Hydration Flash:** `LearningContext` initializes `useState(DEFAULT_PROGRESS)` on SSR/first render and loads `localStorage` inside `useEffect`, causing a brief `0%` progress flash on hard refresh.
2. **Last-Write Overwrite on Quizzes:** `recordQuizScore` overwrites `quizScores[lessonKey]` with the most recent attempt rather than keeping the best score (`Math.max`), even though `KnowledgeCheckQuiz.tsx` displays `"Best Saved Score"`.
3. **No Timestamps on Completions/Solves:** `completedLessons`, `savedLessons`, `solvedChallenges`, `completedProjects`, and `practicedInterviews` are flat string arrays—making streaks, activity calendars, and "recently completed" feeds impossible without new timestamps.
4. **Capped Visit History:** `recentLessons` truncates at `.slice(0, 8)`.

---

## 4. Zero-Loss `localStorage` → PostgreSQL Migration Strategy

When an existing anonymous learner registers or logs in for the first time, we must preserve their `"datapath_learner_progress_v1"` progress without overwriting newer cloud data:

1. **Detect Local Data Post-Auth:** On login/registration success, check `progressService.load()` for non-empty arrays/records.
2. **Idempotent Merge Endpoint (`POST /api/progress/migrate-local`):**
   - Send the `LearnerProgress` payload once to the server, validated by Zod.
   - Server maps each `${subjectId}/${slug}` key to canonical `Lesson.id`, each challenge ID to `PracticeChallenge.id`, each project slug to `Project.id`, and each interview ID to `InterviewQuestion.id`. Unknown/stale IDs are safely ignored and logged.
   - **Merge Rules (Never Destructive):**
     - `completedLessons` / `inProgressLessons`: Upsert `LessonProgress` (`COMPLETED` takes precedence over `IN_PROGRESS`; preserve earliest `startedAt` and latest `lastVisitedAt` from `recentLessons`).
     - `savedLessons`: Upsert `Bookmark` (`ON CONFLICT DO NOTHING`).
     - `quizScores`: Insert a historical `QuizAttempt` flagged `source = 'LOCAL_MIGRATION'` only if no higher/newer server attempt already exists for that quiz.
     - `solvedChallenges`: Insert `PracticeSubmission` (`isCorrect = true`, `source = 'LOCAL_MIGRATION'`) if not already solved.
     - `completedProjects`: Upsert `ProjectProgress` (`COMPLETED`).
     - `practicedInterviews`: Upsert practiced state (`InterviewAttempt` or practiced marker).
   - **Recompute Achievements:** Run server achievement evaluator so the user immediately unlocks earned `UserAchievement` rows.
3. **Client Cleanup / Marker:** Store a non-sensitive flag (e.g., `migratedForUserId:<uuid>` or clear `datapath_learner_progress_v1` after HTTP `200 OK` confirmation) so re-logins do not repeatedly import stale local data, while keeping guest `localStorage` fallback functional for unauthenticated visitors if guest browsing remains enabled.
