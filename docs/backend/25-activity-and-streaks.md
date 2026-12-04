# 25 — Learning Activity History & Streak Calculation

## 1. Activity Models & Schema Design

Learn Rubi combines:
1. **`LearningActivity`** (existing daily rollup table, `@@unique([userId, activityDate])`) — fast daily counters (`lessonsVisited`, `lessonsCompleted`, etc.)
2. **`LearningActivityEvent`** (added in Phase 5, indexed by `[userId, createdAt(sort: Desc)]`, `[userId, type, createdAt(sort: Desc)]`, `[userId, activityDate]`) with enum `LearningActivityType`:
   - `LESSON_STARTED`
   - `LESSON_RESUMED`
   - `LESSON_COMPLETED`
   - `BOOKMARK_ADDED`
   - `BOOKMARK_REMOVED`

### Anti-Spam Cooldown for Page Refreshes
Repeated `POST /api/progress/[lessonId]` visits for the same lesson within `RESUME_ACTIVITY_COOLDOWN_MS` (30 minutes) on the same calendar day update `lastVisitedAt` without creating duplicate `LESSON_RESUMED` events or inflating daily counts.

---

## 2. Endpoints

### `GET /api/activity`
- **Handler:** [`src/app/api/activity/route.ts`](../../src/app/api/activity/route.ts)
- **Query Params:** `page` (default `1`), `limit` (`1..50`, default `20`), `sort` (`asc` | `desc`, default `desc`), `type` (`LearningActivityType` optional).
- **Response:** Returns `{ items: ActivityEventDto[], dailySummary: DailyActivitySummaryDto[] }` plus pagination `meta`, with each event date and human-readable timestamp formatted in the learner's configured `UserProfile.timezone`.

### `GET /api/streak`
- **Handler:** [`src/app/api/streak/route.ts`](../../src/app/api/streak/route.ts)
- **Calculator:** [`src/services/streakCalculator.ts`](../../src/services/streakCalculator.ts)

### Qualifying Streak Rules & Timezone Handling
1. **Qualifying Activities:** Days with `LESSON_STARTED`, `LESSON_RESUMED`, `LESSON_COMPLETED`, or daily activity counters (`lessonsVisited`, `lessonsCompleted`, `quizzesSubmitted`, `practiceSubmitted`, `interviewsPracticed` > 0). Bookmarking (`BOOKMARK_ADDED` / `BOOKMARK_REMOVED`) does **not** count toward study streaks.
2. **Timezone Conversion:** Activity timestamps are projected into `UserProfile.timezone` (e.g., `2026-12-01T20:00:00Z` -> `2026-12-02` in `Asia/Kolkata`) using `Intl.DateTimeFormat`.
3. **Calendar-Day Arithmetic:** Streaks are computed with pure UTC `YYYY-MM-DD` date deltas (`addDaysToIsoDate`, `diffDaysBetweenIsoDates`), avoiding DST drift and counting multiple events on the same local date as a single day.
4. **Non-Destructive Streak Evaluation:** Opening `/api/streak` or `/` never resets streaks; `currentStreak` remains active when `lastActiveDate` is `todayDate` OR `yesterdayDate` in the learner's timezone, resetting to `0` only once a full calendar day is missed (`lastActiveDate < yesterdayDate`).
5. **Source of Truth:** `GET /api/streak` derives results dynamically from DB activity records (and `LearningStreak` is kept synchronized inside progress transactions).
