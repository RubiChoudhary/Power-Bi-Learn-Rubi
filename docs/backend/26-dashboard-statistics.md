# 26 — Dashboard Statistics API & Frontend Integration

## 1. Endpoint: `GET /api/dashboard/stats`

- **Handler:** [`src/app/api/dashboard/stats/route.ts`](../../src/app/api/dashboard/stats/route.ts)
- **Service:** [`src/services/dashboard.service.ts`](../../src/services/dashboard.service.ts)
- **Authentication:** Strict (`requireAuth()`). All counts, progress percentages, time totals, bookmarks, streaks, and activity events are scoped strictly to the authenticated learner (`user.id`).

### Returned Fields (`DashboardStatsDto`)
- `totalSubjects`, `totalPublishedLessons` (computed dynamically from `PUBLISHED` subjects & `PUBLISHED`, non-deleted lessons)
- `completedLessons`, `inProgressLessons`, `notStartedLessons`
- `overallCompletionPct`
- `totalLearningSeconds`, `totalLearningMinutes`
- `bookmarkCount`
- `streak` (`currentStreak`, `longestStreak`, `lastActiveDate`, `todayDate`, `activeToday`, `timezone`, `totalActiveDays`)
- `subjectProgress[]` (per-subject totals, completed, in-progress, not-started, `completionPct`)
- `levelProgress[]` (`Beginner`, `Intermediate`, `Advanced` completed/total/pct)
- `lastVisitedLesson` (most recently accessed published lesson)
- `recentLessons[]` (up to 6 recently accessed published lessons with `readingProgressPct`)
- `recommendedLessons[]` (up to 4 next incomplete published lessons)
- `recentActivity[]` (latest 8 `ActivityEventDto` entries)

### Query Efficiency
Uses batched queries (`Promise.all` across published curriculum + user's `LessonProgress`, `Bookmark`, `LearningActivityEvent`, and qualifying activity dates) with `Map` aggregation in memory — zero N+1 loops and zero hardcoded curriculum counts.

---

## 2. Dashboard UI Integration ([`src/app/page.tsx`](../../src/app/page.tsx))

- **Signed-In Mode:** Fetches `GET /api/dashboard/stats`, displays skeleton loaders while loading (preventing `0%` flash), renders non-blocking retry banners on network/server failure, handles `401` expiry via `refreshSession()`, and populates the ProgressRing, streak/study-time summary, difficulty bars, recent lessons, recent activity card, and DB subject cards.
- **Guest Mode:** Continues functioning seamlessly from `"datapath_learner_progress_v1"` without blocking unregistered visitors.
- **Global Shell ([`src/components/layout/AppShell.tsx`](../../src/components/layout/AppShell.tsx)):** Displays sidebar streak status when signed in and dismissible sync confirmation/error notices.
