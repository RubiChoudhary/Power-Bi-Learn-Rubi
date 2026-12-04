# 06 – Database Relationship Design (PostgreSQL / Prisma)

This design maps directly onto Learn Rubi's existing `src/utils/types.ts` structures while supporting user accounts, server-side scoring, streaks, interactive project checklists, notifications, and admin CMS workflows. *(No Prisma schema file is created in Phase 1.)*

---

## 1. Evaluation of Proposed Models (Keep, Combine, or Simplify)

| Proposed Group | Decision & Justification |
| :--- | :--- |
| **User, UserProfile, Session, Tokens** | **Keep `User`, `UserProfile`, `Session`, `EmailVerificationToken`, `PasswordResetToken`**. Separating `UserProfile` (bio, targetRole, avatarUrl, timezone, dailyGoalMinutes) from `User` (auth credentials/status) keeps auth queries lean and avoids leaking `passwordHash` in profile responses. |
| **Role & UserRole** | **Combine into `Role` enum (`LEARNER`, `CONTENT_EDITOR`, `ADMIN`) on `User` initially** (or keep `Role`/`UserRole` only if multi-role/custom permissions are required). Based on Section 8's three clearly defined roles, a single `role Role @default(LEARNER)` column on `User` is simpler, faster to query in every session check, and avoids extra joins while remaining easy to expand later. |
| **Subject, Lesson, LessonSection, LessonResource** | **Keep `Subject`, `Lesson`, `LessonResource`. Combine `LessonSection` or keep structured JSONB columns on `Lesson` initially**: Currently every `Lesson` in `src/data/lessons/*.ts` has fixed typed blocks (`visual`, `stepByStep`, `practicalExample`, `commonMistakes`, `practiceExercise`, `interactiveActivity`, `keyTakeaways`). Storing those structured blocks as typed `Json` columns on `Lesson` (or normalized `LessonSection` rows when building a dynamic block-reordering CMS) preserves 1:1 compatibility with `Lesson` components without 8 joins per lesson load. `LessonResource` can be normalized (1:N from `Lesson`) to support downloadable files/diagrams/external links. |
| **LessonProgress, Bookmark, LearningActivity, LearningStreak** | **Keep all 4.** `LessonProgress` tracks status (`IN_PROGRESS`/`COMPLETED`), `startedAt`, `completedAt`, `lastVisitedAt`, `readingProgressPct`, `timeSpentSeconds`. `Bookmark` supports lessons (and optionally `targetType` for interview questions). `LearningActivity` logs daily activity counts (`activityDate`) powering the Activity Calendar. `LearningStreak` (1:1 with `User`) stores `currentStreak`, `longestStreak`, and `lastActivityDate`. |
| **Quiz, QuizQuestion, QuizOption, QuizAttempt, QuizResponse** | **Combine `Quiz` into `Lesson` (or keep 1:1 `Quiz` -> `Lesson`) + Keep `QuizQuestion`, `QuizOption`, `QuizAttempt`, `QuizResponse`.** Keeping a `Quiz` table (1:1 or 1:N with `Lesson`, `passingScorePct` default `60`) cleanly decouples quiz settings from lesson prose while keeping `QuizQuestion` -> `QuizOption` (`isCorrect` hidden from pre-submit DTOs) and immutable `QuizAttempt` / `QuizResponse` audit trails. |
| **PracticeChallenge, PracticeSubmission** | **Keep both.** `PracticeChallenge` holds `track`, `level`, `sampleTable` (Json), `acceptedAnswers` (String[] / Json), `hint`, `solutionCode`, `explanation`, `status`. `PracticeSubmission` records every attempt (`submittedAnswer`, `isCorrect`, `usedHint`, `submittedAt`). |
| **InterviewQuestion, InterviewOption, InterviewAttempt, InterviewResponse** | **Keep all 4.** Each `InterviewQuestion` links optionally to `Lesson` (N:1) and `Subject` (N:1), stores `quickCheckPrompt` + `quickCheckExplanation`, and owns `InterviewOption[]` (`isCorrect`) when `quickCheck` exists. `InterviewAttempt` covers both individual `"Mark Practised"` state (`practicedAt`, or a lightweight `UserInterviewPractice` table) AND Mock Interview Quiz rounds (`mode`, `subjectFilter`, `difficultyFilter`, `score`, `total`, `submittedAt`) with `InterviewResponse` rows per question. |
| **Project, ProjectChecklistItem, ProjectProgress, ProjectChecklistProgress, ProjectSubmission** | **Keep all 5.** `Project` stores overview, `datasetStructure` (Json), `kpis` (Json), `sampleCsvFilename`, `sampleCsvContent` (or storage URL), `status`. `ProjectChecklistItem` normalizes `cleaningSteps` / `dashboardRequirements` so `ProjectChecklistProgress` can track per-step checkboxes. `ProjectProgress` tracks overall completion (`%`, `status`, `completedAt`) and `ProjectSubmission` stores GitHub/Power BI URLs & notes. |
| **Achievement, UserAchievement** | **Keep both.** `Achievement` stores `slug` (`first-step`, etc.), `title`, `description`, `badgeColor`, `criteriaText`, `ruleType`, `threshold`, `isActive`. `UserAchievement` records `(userId, achievementId, unlockedAt)`. |
| **Notification, NotificationPreference, UserSetting, SystemSetting, AuditLog** | **Combine `NotificationPreference` & `UserSetting` into `UserPreference` (1:1 with `User`)** unless notification channels multiply later. Keep `Notification` (in-app alerts), `SystemSetting` (key-value platform config & `DATA_FACTS`), and `AuditLog` (immutable admin/security event log). |

---

## 2. Core Entities, Relationships & Constraints

### User & Authentication
* **`User`** (1:1 `UserProfile`, 1:1 `UserPreference`, 1:1 `LearningStreak`, 1:N `Session`, `EmailVerificationToken`, `PasswordResetToken`, `LessonProgress`, `Bookmark`, `QuizAttempt`, `PracticeSubmission`, `InterviewAttempt`, `ProjectProgress`, `ProjectSubmission`, `UserAchievement`, `Notification`, `AuditLog`)
  * Fields: `id` (UUID PK), `email` (unique), `passwordHash`, `name`, `role` (`LEARNER | CONTENT_EDITOR | ADMIN`), `status` (`ACTIVE | SUSPENDED`), `emailVerifiedAt`, `lastLoginAt`, `deletedAt` (soft delete), `createdAt`, `updatedAt`.
  * Indexes: `unique(email)`, `index(role, status)`.
* **`UserProfile`**: `id`, `userId` (unique FK -> `User`), `bio`, `targetRole`, `experienceLevel`, `avatarUrl`, `timezone` (default `"UTC"`), `updatedAt`.
* **`Session`**: `id`, `userId` (FK -> `User`), `tokenHash` (unique), `ipAddress`, `userAgent`, `expiresAt`, `revokedAt`, `createdAt`. Index: `(userId, expiresAt)`.
* **`EmailVerificationToken` & `PasswordResetToken`**: `id`, `userId` (FK -> `User`), `tokenHash` (unique), `expiresAt`, `usedAt`, `createdAt`. Index: `(userId)`.

### Curriculum & Resources
* **`Subject`** (1:N `Lesson`, 1:N `InterviewQuestion`)
  * Fields: `id`, `slug` (unique, matching existing `SubjectId` e.g. `"power-bi"`), `title`, `shortTitle`, `description`, `levelRange`, `accentColor`, `bgTint`, `iconName`, `outcomes` (Json), `sortOrder`, `status` (`DRAFT | IN_REVIEW | PUBLISHED | ARCHIVED`), `publishedAt`, `createdAt`, `updatedAt`.
* **`Lesson`** (N:1 `Subject`, 1:1 `Quiz`, 1:N `LessonResource`, `InterviewQuestion`, `LessonProgress`, `Bookmark`)
  * Fields: `id`, `subjectId` (FK -> `Subject`), `slug`, `title`, `level`, `estimatedMinutes`, `sortOrder`, `simpleIntro`, `whyItMatters`, `realLifeExample` (Json), `visual` (Json), `stepByStep` (Json), `practicalExample` (Json), `commonMistakes` (Json), `practiceExercise` (Json), `interactiveActivity` (Json), `keyTakeaways` (Json), `relatedLessonKeys` (Json), `status`, `version` (int default 1), `publishedAt`, `deletedAt`, `createdAt`, `updatedAt`.
  * Constraints & Indexes: `unique(subjectId, slug)`, `index(subjectId, status, sortOrder)`, `index(level)`.
* **`LessonResource`** (N:1 `Lesson`): `id`, `lessonId` (FK -> `Lesson`), `title`, `resourceType` (`SVG | PDF | CSV | LINK`), `url`, `sortOrder`, `createdAt`.

### Learning Progress, Bookmarks & Streaks
* **`LessonProgress`** (N:1 `User`, N:1 `Lesson`)
  * Fields: `id`, `userId`, `lessonId`, `status` (`IN_PROGRESS | COMPLETED`), `readingProgressPct` (int 0–100), `timeSpentSeconds` (int default 0), `startedAt`, `lastVisitedAt`, `completedAt`, `updatedAt`.
  * Constraints: `unique(userId, lessonId)`, `index(userId, lastVisitedAt desc)`, `index(userId, status)`.
* **`Bookmark`** (N:1 `User`, N:1 `Lesson`)
  * Fields: `id`, `userId`, `lessonId`, `createdAt`.
  * Constraints: `unique(userId, lessonId)`, `index(userId, createdAt desc)`.
* **`LearningActivity`** (N:1 `User`)
  * Fields: `id`, `userId`, `activityDate` (DATE, normalized in user's timezone), `lessonsVisited` (int), `lessonsCompleted` (int), `quizzesSubmitted` (int), `practiceSubmitted` (int), `interviewsPracticed` (int), `minutesSpent` (int), `updatedAt`.
  * Constraints: `unique(userId, activityDate)`, `index(userId, activityDate)`.
* **`LearningStreak`** (1:1 `User`)
  * Fields: `id`, `userId` (unique FK), `currentStreak` (int), `longestStreak` (int), `lastActivityDate` (DATE nullable), `updatedAt`.

### Quiz System
* **`Quiz`** (1:1 `Lesson`)
  * Fields: `id`, `lessonId` (unique FK -> `Lesson`), `title`, `passingScorePct` (int default 60), `status`, `createdAt`, `updatedAt`.
* **`QuizQuestion`** (N:1 `Quiz`, 1:N `QuizOption`, `QuizResponse`)
  * Fields: `id`, `quizId` (FK), `prompt`, `explanation`, `sortOrder`, `createdAt`, `updatedAt`.
* **`QuizOption`** (N:1 `QuizQuestion`)
  * Fields: `id`, `questionId` (FK), `label`, `isCorrect` (boolean — **never returned before attempt submission**), `sortOrder`.
* **`QuizAttempt`** (N:1 `User`, N:1 `Quiz`, 1:N `QuizResponse`)
  * Fields: `id`, `userId`, `quizId`, `status` (`IN_PROGRESS | SUBMITTED`), `score` (int), `total` (int), `passed` (boolean), `source` (`WEB | LOCAL_MIGRATION`), `startedAt`, `submittedAt`.
  * Indexes: `index(userId, quizId, submittedAt desc)`.
* **`QuizResponse`** (N:1 `QuizAttempt`, N:1 `QuizQuestion`, N:1 `QuizOption`)
  * Fields: `id`, `attemptId`, `questionId`, `selectedOptionId` (nullable), `isCorrect` (boolean).
  * Constraints: `unique(attemptId, questionId)`.

### Practice Zone
* **`PracticeChallenge`** (1:N `PracticeSubmission`)
  * Fields: `id`, `slug` (unique, matching existing IDs e.g. `prac-excel-1`), `track`, `level`, `title`, `scenario`, `sampleTable` (Json nullable), `prompt`, `acceptedAnswers` (Json — server-only), `placeholder`, `hint`, `solutionCode` (server-revealed), `explanation`, `status`, `sortOrder`, `createdAt`, `updatedAt`.
* **`PracticeSubmission`** (N:1 `User`, N:1 `PracticeChallenge`)
  * Fields: `id`, `userId`, `challengeId`, `submittedAnswer`, `isCorrect` (boolean), `usedHint` (boolean), `source` (`WEB | LOCAL_MIGRATION`), `submittedAt`.
  * Indexes: `index(userId, challengeId, submittedAt desc)`, `index(userId, isCorrect)`.

### Interview Preparation
* **`InterviewQuestion`** (N:1 `Lesson`, N:1 `Subject`, 1:N `InterviewOption`, `InterviewResponse`, `UserInterviewPractice`)
  * Fields: `id`, `slug` (unique, matching existing e.g. `iq-sql-1-1`), `subjectId` (FK), `lessonId` (FK), `question`, `difficulty`, `category`, `whatInterviewerLooksFor`, `sampleAnswer`, `keyPoints` (Json), `followUpTip`, `quickCheckPrompt` (nullable), `quickCheckExplanation` (nullable), `status`, `createdAt`, `updatedAt`.
  * Indexes: `index(subjectId, difficulty, category)`, `index(lessonId)`.
* **`InterviewOption`** (N:1 `InterviewQuestion`): `id`, `questionId`, `label`, `isCorrect` (boolean), `sortOrder`.
* **`UserInterviewPractice`** (N:1 `User`, N:1 `InterviewQuestion`): `id`, `userId`, `questionId`, `practicedAt`. Constraints: `unique(userId, questionId)`. *(Cleanly models the existing `"Mark Practised"` toggle separately from timed/mock quiz attempts!)*
* **`InterviewAttempt`** (N:1 `User`, 1:N `InterviewResponse`): `id`, `userId`, `mode` (`LESSON_QUICK_CHECK | MOCK_QUIZ`), `subjectFilter`, `difficultyFilter`, `score`, `total`, `startedAt`, `submittedAt`. Index: `index(userId, submittedAt desc)`.
* **`InterviewResponse`** (N:1 `InterviewAttempt`, N:1 `InterviewQuestion`): `id`, `attemptId`, `questionId`, `selectedOptionId`, `isCorrect`. Constraints: `unique(attemptId, questionId)`.

### Portfolio Projects
* **`Project`** (1:N `ProjectChecklistItem`, `ProjectProgress`, `ProjectSubmission`)
  * Fields: `id`, `slug` (unique), `title`, `domain`, `level`, `duration`, `tools` (Json), `businessProblem`, `objective`, `datasetStructure` (Json), `sampleCsvFilename`, `sampleCsvContent` (or `datasetUrl`), `cleaningSteps` (Json), `analysisProcess` (Json), `kpis` (Json), `dashboardRequirements` (Json), `expectedInsights` (Json), `presentationTips` (Json), `status`, `sortOrder`, `createdAt`, `updatedAt`.
* **`ProjectChecklistItem`** (N:1 `Project`): `id`, `projectId`, `section` (`CLEANING | DASHBOARD | PRESENTATION`), `label`, `sortOrder`.
* **`ProjectProgress`** (N:1 `User`, N:1 `Project`): `id`, `userId`, `projectId`, `status` (`NOT_STARTED | IN_PROGRESS | COMPLETED`), `completionPct` (int), `completedAt`, `updatedAt`. Constraints: `unique(userId, projectId)`.
* **`ProjectChecklistProgress`** (N:1 `User`, N:1 `ProjectChecklistItem`): `id`, `userId`, `checklistItemId`, `completed` (boolean), `completedAt`. Constraints: `unique(userId, checklistItemId)`.
* **`ProjectSubmission`** (N:1 `User`, N:1 `Project`): `id`, `userId`, `projectId`, `githubUrl`, `liveUrl`, `attachmentUrl`, `notes`, `status` (`SUBMITTED | REVIEWED`), `submittedAt`, `updatedAt`.

### Achievements & Platform Management
* **`Achievement`** (1:N `UserAchievement`): `id`, `slug` (unique), `title`, `description`, `badgeColor`, `criteriaText`, `ruleType`, `threshold` (int), `isActive` (boolean), `createdAt`, `updatedAt`.
* **`UserAchievement`** (N:1 `User`, N:1 `Achievement`): `id`, `userId`, `achievementId`, `unlockedAt`. Constraints: `unique(userId, achievementId)`.
* **`Notification`** (N:1 `User`): `id`, `userId`, `type` (`ACHIEVEMENT | STREAK | SYSTEM | CONTENT`), `title`, `body`, `linkUrl`, `readAt` (nullable), `createdAt`. Index: `index(userId, readAt, createdAt desc)`.
* **`UserPreference`** (1:1 `User` — combines `UserSetting` + `NotificationPreference`): `id`, `userId` (unique FK), `dailyGoalMinutes` (int default 20), `preferredSqlDialect`, `preferredTrack`, `emailAchievementAlerts` (boolean), `emailWeeklyDigest` (boolean), `inAppToasts` (boolean), `updatedAt`.
* **`SystemSetting`**: `key` (PK), `value` (Json), `updatedById`, `updatedAt`.
* **`AuditLog`** (N:1 `User` actor): `id`, `actorUserId` (FK nullable), `action` (e.g. `LESSON_PUBLISHED`, `USER_ROLE_CHANGED`, `LOGIN_FAILED`), `entityType`, `entityId`, `metadata` (Json), `ipAddress`, `createdAt`. Index: `index(entityType, entityId)`, `index(createdAt desc)`.
