# 54 — Admin Dashboard Analytics & Reports

## 1. Platform Summary Endpoint (`GET /api/admin/dashboard/stats`)

Restricted to `ADMIN` (`requireRole(["ADMIN"])`), executing parallel Prisma aggregations without N+1 loops and excluding unpublished or deleted curriculum where required:

| Section | Computed Metrics |
| :--- | :--- |
| `users` | `total`, `active`, `suspended`, `newLast30Days`, `byRole` (`LEARNER`, `CONTENT_EDITOR`, `ADMIN`) |
| `learning` | `publishedSubjects`, `publishedLessons`, `lessonCompletions`, `lessonsInProgress`, `averageReadingProgressPct`, `bookmarksCount` |
| `quizzesAndPractice` | `quizAttempts` (`SUBMITTED`), `averageQuizScorePct`, `quizPassCount`, `practiceSubmissions`, `practiceCorrectCount` |
| `interviews` | `totalAttempts`, `mcqAttempts`, `mockAttempts`, `averageScorePct`, `practicedMarkersCount` |
| `projects` | `publishedProjects`, `totalStarts`, `inProgress`, `completed`, `submissionsCount` |
| `achievements` | `activeDefinitions`, `totalUnlocked`, `topUnlocked` (top 5 by unlock count) |
| `notifications` | `totalCreated`, `unreadCount`, `emailSent`, `emailFailed`, `emailSkipped` |

---

## 2. Granular Report Endpoints (`GET /api/admin/analytics/[report]`)

| Report Route | Filters Supported | Output |
| :--- | :--- | :--- |
| `/api/admin/analytics/users` | `from`, `to`, `role` | `totalInRange`, `verifiedCount`, `registrationsByDate[]` |
| `/api/admin/analytics/learning` | `from`, `to`, `subject`, `difficulty`, `status` | Per-subject completion totals (`subjects[]`) + `dailyCompletions[]` |
| `/api/admin/analytics/quizzes` | `from`, `to`, `subject`, `difficulty`, `status`, `quizId`, `page`, `limit` | Per-quiz `attempts`, `passRatePct`, `averageScorePct` |
| `/api/admin/analytics/practice` | `from`, `to`, `difficulty`, `status`, `page`, `limit` | Per-challenge `submissions`, `solveRatePct` |
| `/api/admin/analytics/interviews` | `from`, `to`, `subject`, `difficulty`, `status` | Attempt totals, average percentage, category counts + practiced marker counts |
| `/api/admin/analytics/projects` | `from`, `to`, `difficulty`, `status`, `projectId`, `page`, `limit` | Per-project `startedCount`, `completedCount`, `submissionsCount` |
| `/api/admin/analytics/achievements` | `from`, `to`, `page`, `limit` | Per-achievement unlock totals within the selected window |

### Safeguards & Future Enhancement Note
- Date ranges are capped at **366 days** (`AdminAnalyticsQuerySchema`) and pagination is bounded to `limit <= 50`.
- Aggregated endpoints never return raw learner email lists or private session tokens.
- Dedicated CSV/PDF analytics export remains outside Phase 9 scope as a documented future enhancement.
