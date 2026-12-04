# 44 — In-App Notification API & Triggers

## 1. Schema Updates (`prisma/schema.prisma`)

- Extended `NotificationType` with `LESSON`, `QUIZ`, `PRACTICE`, `PROJECT` alongside `ACHIEVEMENT`, `STREAK`, `SYSTEM`, `CONTENT`.
- Extended `Notification` with:
  - `entityType String?`
  - `entityId String?`
  - `dedupeKey String?`
  - `@@unique([userId, dedupeKey])` and `@@index([userId, createdAt(sort: Desc)])`

---

## 2. REST API Endpoints

All endpoints require an authenticated session (`requireAuth()`), scope queries strictly to `session.user.id`, and enforce same-origin CSRF protection on mutations:

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/notifications` | `GET` | Paginated list sorted newest first (`?unreadOnly=true&type=...&page=1&limit=20`) + current `unreadCount` |
| `/api/notifications/unread-count` | `GET` | Lightweight `{ unreadCount }` badge endpoint |
| `/api/notifications/[id]/read` | `PATCH` | Marks an owned notification read/unread (`403` for non-owners, `404` if missing) |
| `/api/notifications/[id]` | `PATCH` / `DELETE` | Updates read state or deletes an owned notification (`403` / `404` checks) |
| `/api/notifications/read-all` | `PATCH` | Marks all unread notifications belonging to the user as read |

---

## 3. Centralized Event Triggers (`src/services/engagementEventHub.ts`)

Instead of scattering notification logic across route handlers, mutations emit `LearningEngagementEvent`s into `emitLearningEvent` (`src/server/services/defaultEngagementServices.ts`):

| Event | Notification Type | Dedupe Key Pattern | Link Sanitization |
| :--- | :--- | :--- | :--- |
| `USER_WELCOME` | `SYSTEM` | `welcome:${userId}` | `/library` |
| Achievement unlocked | `ACHIEVEMENT` *(if `inAppAchievementAlerts`)* | `ach:${achievement.id}` | `/achievements?highlight=...` |
| `LESSON_COMPLETED` *(first completion)* | `LESSON` | `lesson:${lesson.id}:completed` | `/library/${subjectSlug}/${lessonSlug}` |
| `QUIZ_SUBMITTED` | `QUIZ` | `quiz_attempt:${attemptId}:submitted` | `/library/${subjectSlug}/${lessonSlug}` |
| `PRACTICE_SUBMITTED` *(first solve)* | `PRACTICE` | `practice:${challenge.id}:solved` | `/practice?challenge=...` |
| `PROJECT_COMPLETED` | `PROJECT` | `project:${project.id}:completed` | `/projects/${project.slug}` |
| Streak milestones (`3, 7, 14, 30, 60, 100` days) | `STREAK` | `streak:${days}` | `/` |

All `linkUrl` values pass `sanitizeInternalNotificationLink`, allowing only internal `/` paths.
