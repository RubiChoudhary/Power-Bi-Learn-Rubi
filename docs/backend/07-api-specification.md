# 07 – Complete Backend API Specification

**Base URL:** `/api`  
**Transport:** HTTPS + JSON (`Content-Type: application/json`)  
**Authentication:** HTTP-only, `Secure`, `SameSite=Lax` session cookie (`learn_rubi_session`).  
**Global Conventions:**
* Standard Error Envelope: `{ "error": { "code": string, "message": string, "details"?: Record<string, string[]> } }`
* Common Errors: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT`, `429 RATE_LIMITED`, `500 INTERNAL_ERROR`.
* **Security Invariants:** Never trust client-supplied `userId`; derive `userId` strictly from the verified session; strip quiz/interview `isCorrect` & practice `acceptedAnswers` before submission; score attempts strictly server-side; enforce `status = 'PUBLISHED'` on learner curriculum routes.

---

## 1. Authentication (`/api/auth/*`)

### `POST /api/auth/register`
* **Purpose:** Register a new learner account and send email verification token.
* **Auth / Role:** Public (`None`) — server forces `role = 'LEARNER'`.
* **Params:** None.
* **Body:** `{ "name": string, "email": string, "password": string }`
* **Response (`201`):** `{ "user": { "id", "name", "email", "role", "emailVerifiedAt" }, "message": "Verification email sent" }` + sets HTTP-only session cookie (or requires verification first per `SystemSetting`).
* **Validation:** `name` (2–80 chars), valid normalized `email`, `password` (min 8 chars, complexity check).
* **Errors:** `400` validation, `409 EMAIL_EXISTS`, `429` rate limit.
* **Models:** `User`, `UserProfile`, `UserPreference`, `LearningStreak`, `EmailVerificationToken`, `Session`, `AuditLog`.

### `POST /api/auth/login`
* **Purpose:** Authenticate credentials and issue a session cookie.
* **Auth / Role:** Public (`None`).
* **Params:** None.
* **Body:** `{ "email": string, "password": string }`
* **Response (`200`):** `{ "user": { "id", "name", "email", "role", "emailVerifiedAt" } }` + sets `learn_rubi_session`.
* **Validation:** Valid email + non-empty password.
* **Errors:** `400`, `401 INVALID_CREDENTIALS` (generic message to prevent email enumeration), `403 ACCOUNT_SUSPENDED`, `429`.
* **Models:** `User`, `Session`, `AuditLog`.

### `POST /api/auth/logout`
* **Purpose:** Revoke current session and clear cookie.
* **Auth / Role:** Authenticated (`Any`).
* **Params / Body:** None.
* **Response (`200`):** `{ "ok": true }`.
* **Validation:** Valid session cookie.
* **Errors:** `401`.
* **Models:** `Session`.

### `POST /api/auth/forgot-password`
* **Purpose:** Generate time-limited password reset token and email reset link.
* **Auth / Role:** Public (`None`).
* **Body:** `{ "email": string }`
* **Response (`200`):** `{ "message": "If an account exists, a reset link has been sent." }` (constant response prevents enumeration).
* **Validation:** Valid email.
* **Errors:** `400`, `429`.
* **Models:** `User`, `PasswordResetToken`, `AuditLog`.

### `POST /api/auth/reset-password`
* **Purpose:** Verify reset token, update `passwordHash`, and revoke active sessions.
* **Auth / Role:** Public (`None`).
* **Body:** `{ "token": string, "newPassword": string }`
* **Response (`200`):** `{ "ok": true }`.
* **Validation:** `token` non-empty; `newPassword` min 8 chars.
* **Errors:** `400 INVALID_OR_EXPIRED_TOKEN`, `429`.
* **Models:** `PasswordResetToken`, `User`, `Session`, `AuditLog`.

### `POST /api/auth/verify-email`
* **Purpose:** Verify user email via token.
* **Auth / Role:** Public (`None`).
* **Body:** `{ "token": string }`
* **Response (`200`):** `{ "verified": true, "emailVerifiedAt": string }`.
* **Validation:** `token` non-empty.
* **Errors:** `400 INVALID_OR_EXPIRED_TOKEN`.
* **Models:** `EmailVerificationToken`, `User`.

### `GET /api/auth/session`
* **Purpose:** Return currently authenticated user & role (or `{ user: null }`).
* **Auth / Role:** Optional (`None`).
* **Params / Body:** None.
* **Response (`200`):** `{ "authenticated": boolean, "user": { "id", "name", "email", "role", "emailVerifiedAt" } | null }`.
* **Validation:** Cookie presence/expiry check.
* **Errors:** `500`.
* **Models:** `Session`, `User`.

---

## 2. Users & Profile (`/api/users/*`, `/api/profile`)

### `GET /api/users/me`
* **Purpose:** Fetch account details, preferences, and high-level progress summary.
* **Auth / Role:** Required (`Any`).
* **Params / Body:** None.
* **Response (`200`):** `{ "user": { "id", "name", "email", "role", "emailVerifiedAt", "createdAt" }, "profile": {...}, "preferences": {...} }`.
* **Validation:** Session derived `userId`.
* **Errors:** `401`.
* **Models:** `User`, `UserProfile`, `UserPreference`.

### `PATCH /api/users/me`
* **Purpose:** Update account `name` or change password (when `currentPassword` provided).
* **Auth / Role:** Required (`Any`).
* **Body:** `{ "name"?: string, "currentPassword"?: string, "newPassword"?: string }` (`role`/`status` strictly rejected).
* **Response (`200`):** `{ "user": { "id", "name", "email" } }`.
* **Validation:** `name` 2–80 chars; if `newPassword` set, `currentPassword` required and verified.
* **Errors:** `400`, `401`, `403 WRONG_PASSWORD`.
* **Models:** `User`, `AuditLog`.

### `GET /api/users/me/export` *(Added for GDPR / data portability)*
* **Purpose:** Download complete personal progress, quiz/practice/interview history, and bookmarks as JSON.
* **Auth / Role:** Required (`Any`).
* **Response (`200`):** JSON attachment with `UserProfile`, `LessonProgress`, `QuizAttempt`, `PracticeSubmission`, `InterviewAttempt`, `ProjectProgress`, `UserAchievement`.
* **Validation / Errors:** `401`, `429`.
* **Models:** `User` + all user-owned progress tables.

### `DELETE /api/users/me`
* **Purpose:** Soft-delete / anonymize own account and revoke all sessions.
* **Auth / Role:** Required (`Any`).
* **Body:** `{ "password": string, "confirmation": "DELETE" }` (prevents deleting last `ADMIN`).
* **Response (`200`):** `{ "deleted": true }` + clears session cookie.
* **Validation:** Exact confirmation + password match.
* **Errors:** `400`, `401`, `403 LAST_ADMIN_PROTECTED`.
* **Models:** `User`, `Session`, `AuditLog`.

### `GET /api/profile`
* **Purpose:** Fetch learner profile & preferences (`bio`, `targetRole`, `experienceLevel`, `avatarUrl`, `timezone`, `dailyGoalMinutes`, `preferredSqlDialect`, `preferredTrack`).
* **Auth / Role:** Required (`Any`).
* **Response (`200`):** `{ "profile": {...}, "preferences": {...} }`.
* **Errors:** `401`.
* **Models:** `UserProfile`, `UserPreference`.

### `PATCH /api/profile`
* **Purpose:** Update profile and learning preferences.
* **Auth / Role:** Required (`Any`).
* **Body:** `{ "bio"?: string, "targetRole"?: string, "experienceLevel"?: "Beginner"|"Intermediate"|"Advanced", "avatarUrl"?: string, "timezone"?: string, "dailyGoalMinutes"?: number, "preferredSqlDialect"?: string, "preferredTrack"?: string }`
* **Response (`200`):** `{ "profile": {...}, "preferences": {...} }`.
* **Validation:** Max lengths (`bio` <= 500), valid IANA `timezone`, `dailyGoalMinutes` 5–240.
* **Errors:** `400`, `401`.
* **Models:** `UserProfile`, `UserPreference`.

---

## 3. Curriculum (`/api/subjects/*`, `/api/lessons/*`)

### `GET /api/subjects`
* **Purpose:** List published subjects ordered by `sortOrder`, with lesson counts (and user completion counts if authenticated).
* **Auth / Role:** Optional.
* **Query Params:** None (or `?includeProgress=true`).
* **Response (`200`):** `{ "subjects": [ { "id", "slug", "title", "shortTitle", "description", "levelRange", "accentColor", "bgTint", "iconName", "outcomes", "lessonCount", "completedCount"?: number } ] }`.
* **Validation:** Filters `status = 'PUBLISHED'`.
* **Errors:** `500`.
* **Models:** `Subject`, `Lesson`, `LessonProgress` (optional).

### `GET /api/subjects/[slug]`
* **Purpose:** Fetch single published subject metadata.
* **Auth / Role:** Optional.
* **Params:** `slug` (string).
* **Response (`200`):** `{ "subject": {...} }`.
* **Errors:** `404 SUBJECT_NOT_FOUND`.
* **Models:** `Subject`.

### `GET /api/subjects/[slug]/lessons`
* **Purpose:** List published lessons for a subject (filterable by `level`), plus user completion/quiz summary if authenticated.
* **Auth / Role:** Optional.
* **Params / Query:** `slug`, `?level=Beginner|Intermediate|Advanced`.
* **Response (`200`):** `{ "lessons": [ { "id", "slug", "title", "level", "estimatedMinutes", "simpleIntro", "completed"?: boolean, "bestQuizScore"?: { "score", "total", "passed" } } ] }`.
* **Validation:** Valid `DifficultyLevel` enum if `level` provided.
* **Errors:** `400`, `404`.
* **Models:** `Subject`, `Lesson`, `LessonProgress`, `QuizAttempt`.

### `GET /api/lessons/[slug]`
* **Purpose:** Fetch full published lesson content by `slug` (or `?subjectSlug=...` to disambiguate), **with quiz & interview answer keys stripped**.
* **Auth / Role:** Optional.
* **Params / Query:** `slug`, `?subjectSlug=sql`.
* **Response (`200`):** `{ "lesson": { ...all Lesson fields, "quiz": { "id", "questions": [{ "id", "prompt", "options": [{ "id", "label" }] }] }, "interviewQuestions": [...without correctIndex], "resources": [...] } }`.
* **Validation:** Must be `status = 'PUBLISHED'`.
* **Errors:** `404`.
* **Models:** `Lesson`, `Subject`, `LessonResource`, `Quiz`, `QuizQuestion`, `QuizOption`, `InterviewQuestion`, `InterviewOption`.

### `GET /api/lessons/search`
* **Purpose:** Global search across published lessons (used by `AppShell` search bar & `/library`).
* **Auth / Role:** Optional.
* **Query Params:** `?q=...&subject=...&level=...&status=completed|saved&limit=20&cursor=...`.
* **Response (`200`):** `{ "lessons": [...], "total": number }`.
* **Validation:** `q` <= 100 chars, `limit` 1–50.
* **Errors:** `400`.
* **Models:** `Lesson`, `Subject`, `LessonProgress`, `Bookmark`.

---

## 4. Learning Progress, Activity & Streaks (`/api/progress/*`, `/api/activity`, `/api/streaks`)

### `GET /api/progress`
* **Purpose:** Hydrate complete learner dashboard state (`completedLessons`, `inProgressLessons`, `savedLessons`, `recentLessons`, `quizScores`, `solvedChallenges`, `completedProjects`, `practicedInterviews`, `lastVisitedKey`, `streak`).
* **Auth / Role:** Required (`Any`).
* **Response (`200`):** `{ "progress": { ...LearnerProgress + streak + counts } }`.
* **Errors:** `401`.
* **Models:** `LessonProgress`, `Bookmark`, `QuizAttempt`, `PracticeSubmission`, `ProjectProgress`, `UserInterviewPractice`, `LearningStreak`.

### `POST /api/progress/migrate-local` *(Needed for Phase 2 seamless `localStorage` import)*
* **Purpose:** Idempotently merge `"datapath_learner_progress_v1"` into PostgreSQL on first login.
* **Auth / Role:** Required (`Any`).
* **Body:** `{ "completedLessons": string[], "inProgressLessons": string[], "savedLessons": string[], "recentLessons": { "key": string, "visitedAt": string }[], "quizScores": Record<string, { "score": number, "total": number, "passed": boolean }>, "solvedChallenges": string[], "completedProjects": string[], "practicedInterviews": string[], "lastVisitedKey": string | null }`.
* **Response (`200`):** `{ "merged": { "lessons": number, "bookmarks": number, "quizzes": number, "challenges": number, "projects": number, "interviews": number }, "progress": {...} }`.
* **Validation:** Array max bounds; ISO date checks; ignores unknown keys safely.
* **Errors:** `400`, `401`.
* **Models:** `LessonProgress`, `Bookmark`, `QuizAttempt`, `PracticeSubmission`, `ProjectProgress`, `UserInterviewPractice`, `UserAchievement`.

### `GET /api/progress/lessons/[lessonId]`
* **Purpose:** Get user's progress record for a specific lesson.
* **Auth / Role:** Required (`Any`).
* **Params:** `lessonId` (UUID or `subject/slug`).
* **Response (`200`):** `{ "progress": { "status", "readingProgressPct", "timeSpentSeconds", "startedAt", "lastVisitedAt", "completedAt" } | null }`.
* **Errors:** `401`, `404`.
* **Models:** `LessonProgress`, `Lesson`.

### `POST /api/progress/lessons/[lessonId]`
* **Purpose:** Record lesson visit (`markVisited`) — creates or updates `IN_PROGRESS`, updates `lastVisitedAt`, logs `LearningActivity`, updates `LearningStreak`.
* **Auth / Role:** Required (`Any`).
* **Params:** `lessonId`.
* **Body:** `{ "readingProgressPct"?: number }`.
* **Response (`200`):** `{ "progress": {...}, "streak": {...} }`.
* **Validation:** `readingProgressPct` 0–100; lesson must exist and be `PUBLISHED`.
* **Errors:** `400`, `401`, `404`.
* **Models:** `Lesson`, `LessonProgress`, `LearningActivity`, `LearningStreak`.

### `PATCH /api/progress/lessons/[lessonId]`
* **Purpose:** Toggle completion (`COMPLETED` / `IN_PROGRESS`), update reading progress bar %, or increment `timeSpentSeconds`. Triggers achievement evaluation.
* **Auth / Role:** Required (`Any`).
* **Params:** `lessonId`.
* **Body:** `{ "completed"?: boolean, "readingProgressPct"?: number, "addSeconds"?: number }`.
* **Response (`200`):** `{ "progress": {...}, "newlyUnlockedAchievements": [...] }`.
* **Validation:** `addSeconds` 0–3600 per ping; `readingProgressPct` 0–100.
* **Errors:** `400`, `401`, `404`.
* **Models:** `LessonProgress`, `LearningActivity`, `LearningStreak`, `UserAchievement`, `Notification`.

### `GET /api/activity`
* **Purpose:** Fetch daily activity counts for the Learning Activity Calendar & Learning History timeline.
* **Auth / Role:** Required (`Any`).
* **Query Params:** `?from=YYYY-MM-DD&to=YYYY-MM-DD` (default last 90 or 365 days).
* **Response (`200`):** `{ "days": [{ "activityDate", "lessonsVisited", "lessonsCompleted", "quizzesSubmitted", "practiceSubmitted", "interviewsPracticed", "minutesSpent" }], "recentEvents": [...] }`.
* **Validation:** Valid date range (max 366 days).
* **Errors:** `400`, `401`.
* **Models:** `LearningActivity`, `LessonProgress`, `QuizAttempt`, `PracticeSubmission`, `InterviewAttempt`.

### `GET /api/streaks`
* **Purpose:** Fetch current streak, longest streak, and whether today's goal is met.
* **Auth / Role:** Required (`Any`).
* **Response (`200`):** `{ "currentStreak": number, "longestStreak": number, "lastActivityDate": string | null, "activeToday": boolean }`.
* **Errors:** `401`.
* **Models:** `LearningStreak`, `UserPreference`.

---

## 5. Bookmarks (`/api/bookmarks/*`)

### `GET /api/bookmarks`
* **Purpose:** List user's bookmarked lessons.
* **Auth / Role:** Required (`Any`).
* **Response (`200`):** `{ "bookmarks": [{ "id", "lessonId", "lessonKey", "title", "subjectId", "slug", "level", "createdAt" }] }`.
* **Errors:** `401`.
* **Models:** `Bookmark`, `Lesson`, `Subject`.

### `POST /api/bookmarks`
* **Purpose:** Bookmark a lesson.
* **Auth / Role:** Required (`Any`).
* **Body:** `{ "lessonId": string }`.
* **Response (`201`):** `{ "bookmark": {...} }`.
* **Validation:** Lesson exists and is `PUBLISHED`. Idempotent if already bookmarked (`200`/`201`).
* **Errors:** `400`, `401`, `404`.
* **Models:** `Bookmark`, `Lesson`.

### `DELETE /api/bookmarks/[id]`
* **Purpose:** Remove a bookmark (by `bookmark.id` or `lessonId` owned by session user).
* **Auth / Role:** Required (`Any`).
* **Params:** `id`.
* **Response (`200`):** `{ "removed": true }`.
* **Errors:** `401`, `404` (also if owned by another user).
* **Models:** `Bookmark`.

---

## 6. Quizzes (`/api/quizzes/*`, `/api/quiz-attempts/*`)

### `GET /api/quizzes/[id]`
* **Purpose:** Fetch quiz questions and options **WITHOUT `isCorrect` or `explanation`** prior to submission, plus user's best/latest summary.
* **Auth / Role:** Required (`Any`).
* **Params:** `id` (`quiz.id`).
* **Response (`200`):** `{ "quiz": { "id", "lessonId", "passingScorePct", "questions": [{ "id", "prompt", "options": [{ "id", "label" }] }] }, "bestAttempt": { "score", "total", "passed" } | null }`.
* **Errors:** `401`, `404`.
* **Models:** `Quiz`, `QuizQuestion`, `QuizOption`, `QuizAttempt`.

### `POST /api/quizzes/[id]/attempts`
* **Purpose:** Start a new quiz attempt (or retry-incorrect attempt referencing a previous `attemptId`).
* **Auth / Role:** Required (`Any`).
* **Params:** `id` (`quiz.id`).
* **Body:** `{ "retryIncorrectFromAttemptId"?: string }` (optional).
* **Response (`201`):** `{ "attempt": { "id", "quizId", "status": "IN_PROGRESS", "startedAt", "questionIds": string[] } }`.
* **Validation:** If `retryIncorrectFromAttemptId` passed, verify ownership and `status = 'SUBMITTED'`.
* **Errors:** `400`, `401`, `404`.
* **Models:** `Quiz`, `QuizAttempt`, `QuizResponse`.

### `POST /api/quiz-attempts/[attemptId]/submit`
* **Purpose:** Submit selected answers, compute score **on the server**, reveal correct options + explanations, update streak/activity, and evaluate achievements.
* **Auth / Role:** Required (`Any`).
* **Params:** `attemptId`.
* **Body:** `{ "answers": [{ "questionId": string, "selectedOptionId": string }] }`.
* **Response (`200`):** `{ "attempt": { "id", "score", "total", "passed", "submittedAt" }, "results": [{ "questionId", "selectedOptionId", "correctOptionId", "isCorrect", "explanation" }], "bestScore": {...}, "newlyUnlockedAchievements": [...] }`.
* **Validation:** Attempt belongs to session user and is `IN_PROGRESS`; all required questions answered; option IDs belong to respective questions.
* **Errors:** `400`, `401`, `404`, `409 ALREADY_SUBMITTED`.
* **Models:** `QuizAttempt`, `QuizResponse`, `QuizQuestion`, `QuizOption`, `LearningActivity`, `LearningStreak`, `UserAchievement`.

### `GET /api/quiz-attempts`
* **Purpose:** Fetch user's quiz attempt history ("My Quiz Results").
* **Auth / Role:** Required (`Any`).
* **Query Params:** `?subjectSlug=...&passed=true|false&page=1&limit=20`.
* **Response (`200`):** `{ "attempts": [...], "total": number }`.
* **Errors:** `401`.
* **Models:** `QuizAttempt`, `Quiz`, `Lesson`, `Subject`.

### `GET /api/quiz-attempts/[attemptId]`
* **Purpose:** Inspect detailed review of a past submitted attempt (questions, user picks, correct answers, explanations).
* **Auth / Role:** Required (`Any`, owner only).
* **Params:** `attemptId`.
* **Response (`200`):** `{ "attempt": {...}, "responses": [...] }`.
* **Errors:** `401`, `404`.
* **Models:** `QuizAttempt`, `QuizResponse`, `QuizQuestion`, `QuizOption`.

---

## 7. Practice Zone (`/api/practice/*`)

### `GET /api/practice`
* **Purpose:** List published practice challenges (without `acceptedAnswers` or `solutionCode` unless user has solved or unlocked), filterable by `track` and `level`.
* **Auth / Role:** Optional.
* **Query Params:** `?track=SQL&level=Beginner`.
* **Response (`200`):** `{ "challenges": [{ "id", "slug", "track", "level", "title", "scenario", "sampleTable", "prompt", "placeholder", "hint", "solved"?: boolean }], "solvedCount"?: number }`.
* **Errors:** `400`.
* **Models:** `PracticeChallenge`, `PracticeSubmission`.

### `GET /api/practice/[id]`
* **Purpose:** Fetch single challenge details (revealing `solutionCode` and `explanation` if previously solved or explicitly requested via `?revealSolution=true` for authenticated learners, logged as hint/solution reveal).
* **Auth / Role:** Optional (solution reveal logged if authenticated).
* **Params:** `id`.
* **Response (`200`):** `{ "challenge": {...} }`.
* **Errors:** `404`.
* **Models:** `PracticeChallenge`, `PracticeSubmission`.

### `POST /api/practice/[id]/submissions`
* **Purpose:** Validate user's formula/SQL/Python/DAX input **on the server** using `normalizeAnswer()`, save submission, update streak/activity, and evaluate `Hands-On Practitioner` achievement.
* **Auth / Role:** Required (`Any`).
* **Params:** `id`.
* **Body:** `{ "answer": string, "usedHint"?: boolean }`.
* **Response (`200`):** `{ "isCorrect": boolean, "explanation": string, "solutionCode"?: string, "submissionId": string, "newlyUnlockedAchievements": [...] }`. *(Only sends `solutionCode` when `isCorrect === true`.)*
* **Validation:** `answer` non-empty, <= 2000 chars.
* **Errors:** `400`, `401`, `404`, `429`.
* **Models:** `PracticeChallenge`, `PracticeSubmission`, `LearningActivity`, `LearningStreak`, `UserAchievement`.

### `GET /api/practice/submissions`
* **Purpose:** Fetch user's practice submission history ("My Practice History").
* **Auth / Role:** Required (`Any`).
* **Query Params:** `?challengeId=...&track=...&page=1&limit=20`.
* **Response (`200`):** `{ "submissions": [...], "total": number }`.
* **Errors:** `401`.
* **Models:** `PracticeSubmission`, `PracticeChallenge`.

---

## 8. Interview Preparation (`/api/interviews/*`)

### `GET /api/interviews`
* **Purpose:** Summary stats for Interview Prep Hub (total questions, quick checks available, user's practiced count, subject breakdown).
* **Auth / Role:** Optional.
* **Response (`200`):** `{ "totalQuestions": number, "totalQuickChecks": number, "practicedCount": number, "bySubject": [...] }`.
* **Models:** `InterviewQuestion`, `Subject`, `UserInterviewPractice`.

### `GET /api/interviews/questions`
* **Purpose:** Paginated, filterable Q&A bank (**without `quickCheck.correctIndex`** prior to attempt).
* **Auth / Role:** Optional.
* **Query Params:** `?subject=...&difficulty=...&category=...&status=practiced|unpracticed&q=...&page=1&limit=20`.
* **Response (`200`):** `{ "items": [...], "total": number, "page": number, "limit": number }`.
* **Validation:** Valid enum filters; `limit` <= 50.
* **Errors:** `400`.
* **Models:** `InterviewQuestion`, `InterviewOption`, `Subject`, `Lesson`, `UserInterviewPractice`.

### `POST /api/interviews/questions/[id]/practice` *(Needed for `"Mark Practised"` toggle)*
* **Purpose:** Toggle practiced state on an interview question, update activity/streak, and check `Interview Ready` (`>= 10`) achievement.
* **Auth / Role:** Required (`Any`).
* **Params:** `id`.
* **Body:** `{ "practiced": boolean }`.
* **Response (`200`):** `{ "questionId": string, "practiced": boolean, "practicedCount": number, "newlyUnlockedAchievements": [...] }`.
* **Errors:** `401`, `404`.
* **Models:** `InterviewQuestion`, `UserInterviewPractice`, `LearningActivity`, `LearningStreak`, `UserAchievement`.

### `POST /api/interviews/attempts`
* **Purpose:** Start a randomized Mock Interview Quiz (5, 10, or 15 questions) or lesson quick-check round; returns questions without `isCorrect`.
* **Auth / Role:** Required (`Any`).
* **Body:** `{ "mode": "MOCK_QUIZ" | "LESSON_QUICK_CHECK", "subjectSlug"?: string, "difficulty"?: DifficultyLevel, "lessonId"?: string, "count"?: 5 | 10 | 15 }`.
* **Response (`201`):** `{ "attempt": { "id", "mode", "questions": [{ "id", "prompt", "difficulty", "subject", "lessonTitle", "options": [{ "id", "label" }] }] } }`.
* **Validation:** `count` in `[5, 10, 15]` for `MOCK_QUIZ`.
* **Errors:** `400 NO_MATCHING_QUESTIONS`, `401`.
* **Models:** `InterviewAttempt`, `InterviewQuestion`, `InterviewOption`, `InterviewResponse`.

### `POST /api/interviews/attempts/[id]/submit`
* **Purpose:** Grade Mock Interview / Lesson Quick Check **server-side** and return score, percentage, correct options, and explanations.
* **Auth / Role:** Required (`Any`, owner only).
* **Params:** `id` (`attempt.id`).
* **Body:** `{ "answers": [{ "questionId": string, "selectedOptionId": string }] }`.
* **Response (`200`):** `{ "attempt": { "id", "score", "total", "percentage", "submittedAt" }, "results": [{ "questionId", "selectedOptionId", "correctOptionId", "isCorrect", "explanation", "lessonUrl" }] }`.
* **Validation:** Attempt belongs to user and is unsubmitted; options match question.
* **Errors:** `400`, `401`, `404`, `409 ALREADY_SUBMITTED`.
* **Models:** `InterviewAttempt`, `InterviewResponse`, `InterviewOption`, `LearningActivity`, `LearningStreak`.

### `GET /api/interviews/history`
* **Purpose:** Fetch user's past Mock Interview Quiz rounds and practiced question stats.
* **Auth / Role:** Required (`Any`).
* **Query Params:** `?page=1&limit=20`.
* **Response (`200`):** `{ "attempts": [...], "practicedTotal": number }`.
* **Errors:** `401`.
* **Models:** `InterviewAttempt`, `UserInterviewPractice`.

---

## 9. Portfolio Projects (`/api/projects/*`)

### `GET /api/projects`
* **Purpose:** List published projects (supporting `?q=...&domain=...&level=...&status=completed|in_progress`).
* **Auth / Role:** Optional.
* **Response (`200`):** `{ "projects": [...with optional user completionPct/status] }`.
* **Models:** `Project`, `ProjectProgress`.

### `GET /api/projects/[slug]`
* **Purpose:** Fetch full project brief, schema, KPIs, checklist items, and user's checklist/submission progress.
* **Auth / Role:** Optional.
* **Params:** `slug`.
* **Response (`200`):** `{ "project": {...}, "checklistItems": [...], "progress"?: {...}, "submissions"?: [...] }`.
* **Errors:** `404`.
* **Models:** `Project`, `ProjectChecklistItem`, `ProjectProgress`, `ProjectChecklistProgress`, `ProjectSubmission`.

### `GET /api/projects/[slug]/dataset` *(Optional dedicated CSV download endpoint)*
* **Purpose:** Stream `sampleCsvContent` (or redirect to signed Cloud Storage URL) with `Content-Disposition: attachment`.
* **Auth / Role:** Optional.
* **Errors:** `404`.
* **Models:** `Project`.

### `GET /api/projects/[slug]/progress`
* **Purpose:** Fetch authenticated user's project completion status and ticked checklist items.
* **Auth / Role:** Required (`Any`).
* **Response (`200`):** `{ "status", "completionPct", "completedAt", "completedItemIds": string[] }`.
* **Errors:** `401`, `404`.
* **Models:** `Project`, `ProjectProgress`, `ProjectChecklistProgress`.

### `PATCH /api/projects/[slug]/progress`
* **Purpose:** Toggle overall completion or check/uncheck individual `checklistItemId`s; recalculates `completionPct` and evaluates `Portfolio Builder` achievement.
* **Auth / Role:** Required (`Any`).
* **Body:** `{ "completed"?: boolean, "checklistItemId"?: string, "itemCompleted"?: boolean }`.
* **Response (`200`):** `{ "progress": {...}, "newlyUnlockedAchievements": [...] }`.
* **Validation:** `checklistItemId` must belong to project `slug`.
* **Errors:** `400`, `401`, `404`.
* **Models:** `Project`, `ProjectProgress`, `ProjectChecklistItem`, `ProjectChecklistProgress`, `UserAchievement`.

### `POST /api/projects/[slug]/submissions`
* **Purpose:** Submit learner's GitHub repository URL, live Power BI dashboard link, optional uploaded artifact URL, and notes.
* **Auth / Role:** Required (`Any`).
* **Body:** `{ "githubUrl"?: string, "liveUrl"?: string, "attachmentUrl"?: string, "notes"?: string }`.
* **Response (`201`):** `{ "submission": {...} }`.
* **Validation:** Valid `https://` URLs; at least one link/attachment or note provided; `attachmentUrl` restricted to trusted Cloud Storage bucket domain.
* **Errors:** `400`, `401`, `404`.
* **Models:** `Project`, `ProjectSubmission`, `ProjectProgress`.

---

## 10. Achievements (`/api/achievements`, `/api/users/me/achievements`)

### `GET /api/achievements`
* **Purpose:** List all active achievement milestone definitions.
* **Auth / Role:** Optional.
* **Response (`200`):** `{ "achievements": [{ "id", "slug", "title", "description", "badgeColor", "criteriaText" }] }`.
* **Models:** `Achievement`.

### `GET /api/users/me/achievements`
* **Purpose:** List all achievements annotated with user's `unlocked: boolean` and `unlockedAt: string | null`.
* **Auth / Role:** Required (`Any`).
* **Response (`200`):** `{ "unlockedCount": number, "totalCount": number, "achievements": [...] }`.
* **Errors:** `401`.
* **Models:** `Achievement`, `UserAchievement`.

---

## 11. Notifications (`/api/notifications/*`, `/api/notification-preferences`)

### `GET /api/notifications`
* **Purpose:** Fetch paginated in-app notifications and unread count.
* **Auth / Role:** Required (`Any`).
* **Query Params:** `?unreadOnly=true&page=1&limit=20`.
* **Response (`200`):** `{ "unreadCount": number, "notifications": [...] }`.
* **Errors:** `401`.
* **Models:** `Notification`.

### `PATCH /api/notifications/[id]`
* **Purpose:** Mark one notification read (or `"all"` via `/api/notifications/read-all`).
* **Auth / Role:** Required (`Any`, owner only).
* **Body:** `{ "read": boolean }`.
* **Response (`200`):** `{ "notification": {...} }`.
* **Errors:** `401`, `404`.
* **Models:** `Notification`.

### `GET /api/notification-preferences` & `PATCH /api/notification-preferences`
* **Purpose:** Read/update `emailAchievementAlerts`, `emailWeeklyDigest`, `inAppToasts`.
* **Auth / Role:** Required (`Any`).
* **Body (`PATCH`):** `{ "emailAchievementAlerts"?: boolean, "emailWeeklyDigest"?: boolean, "inAppToasts"?: boolean }`.
* **Response (`200`):** `{ "preferences": {...} }`.
* **Errors:** `400`, `401`.
* **Models:** `UserPreference`.

---

## 12. Admin APIs (`/api/admin/*`)

*(All `/api/admin/*` endpoints require authenticated session AND strict server-side role checks. Every mutating admin action writes an `AuditLog` entry.)*

### Users & Analytics & Settings
* **`GET /api/admin/users`** (`ADMIN`): Paginated user search (`?q=...&role=...&status=...`). Models: `User`, `UserProfile`.
* **`GET /api/admin/users/[id]` / `PATCH /api/admin/users/[id]`** (`ADMIN`): Inspect learner progress or update `role`, `status` (`ACTIVE`/`SUSPENDED`), or trigger progress reset (`POST /api/admin/users/[id]/reset-progress`). Models: `User`, `AuditLog`.
* **`GET /api/admin/analytics`** (`ADMIN`): Aggregated platform KPIs, active learner trends, subject completion funnels, hardest quizzes, and practice failure patterns (`?from=...&to=...`). Models: `User`, `LessonProgress`, `QuizAttempt`, `PracticeSubmission`, `InterviewAttempt`, `ProjectProgress`, `LearningActivity`.
* **`GET /api/admin/audit-logs`** (`ADMIN`): Paginated security/CMS audit trail. Models: `AuditLog`, `User`.
* **`GET /api/admin/settings` / `PATCH /api/admin/settings`** (`ADMIN`): Read/update `SystemSetting` (`DATA_FACTS`, quiz pass %, feature flags). Models: `SystemSetting`, `AuditLog`.

### Subjects & Lessons CRUD
* **`GET /api/admin/subjects`**, **`POST /api/admin/subjects`**, **`PATCH /api/admin/subjects/[id]`**, **`DELETE /api/admin/subjects/[id]`**
  * Roles: `GET`/`POST`/`PATCH` -> `ADMIN` or `CONTENT_EDITOR` (with `status` restricted to `DRAFT`/`IN_REVIEW` for `CONTENT_EDITOR`); `PUBLISHED` transition & `DELETE` -> `ADMIN` only.
  * Validation: Valid `SubjectMeta` schema + hex colors; `DELETE` blocked (`409`) if lessons exist.
  * Models: `Subject`, `AuditLog`.
* **`GET /api/admin/lessons`**, **`POST /api/admin/lessons`**, **`PATCH /api/admin/lessons/[id]`**, **`DELETE /api/admin/lessons/[id]`**
  * Roles: `GET`/`POST`/`PATCH` -> `ADMIN` or `CONTENT_EDITOR`; `status = 'PUBLISHED'` & `DELETE` -> `ADMIN` only.
  * Validation: Full Zod validation of `visual`, `stepByStep`, `practicalExample`, `interactiveActivity`, unique `(subjectId, slug)`.
  * Models: `Lesson`, `LessonResource`, `AuditLog`.

### Additional Admin Endpoints Required by the Frontend Curriculum
* **Quizzes:** `GET /api/admin/quizzes`, `POST /api/admin/quizzes`, `PATCH /api/admin/quizzes/[id]`, `DELETE /api/admin/quizzes/[id]` (`CONTENT_EDITOR` draft/edit; `ADMIN` publish/delete). Models: `Quiz`, `QuizQuestion`, `QuizOption`, `AuditLog`.
* **Practice Challenges:** `GET /api/admin/practice`, `POST /api/admin/practice`, `PATCH /api/admin/practice/[id]`, `DELETE /api/admin/practice/[id]` (`CONTENT_EDITOR` draft/edit; `ADMIN` publish/delete). Models: `PracticeChallenge`, `AuditLog`.
* **Interview Questions:** `GET /api/admin/interviews`, `POST /api/admin/interviews`, `PATCH /api/admin/interviews/[id]`, `DELETE /api/admin/interviews/[id]` (`CONTENT_EDITOR` draft/edit; `ADMIN` publish/delete). Models: `InterviewQuestion`, `InterviewOption`, `AuditLog`.
* **Portfolio Projects:** `GET /api/admin/projects`, `POST /api/admin/projects`, `PATCH /api/admin/projects/[id]`, `DELETE /api/admin/projects/[id]` (`CONTENT_EDITOR` draft/edit; `ADMIN` publish/delete). Models: `Project`, `ProjectChecklistItem`, `AuditLog`.
* **Achievements:** `GET /api/admin/achievements`, `POST /api/admin/achievements`, `PATCH /api/admin/achievements/[id]` (`ADMIN` only). Models: `Achievement`, `AuditLog`.
* **Uploads:** `POST /api/admin/uploads/presign` (`ADMIN`/`CONTENT_EDITOR`) and `POST /api/uploads/presign` (`LEARNER` for avatars/project artifacts) -> validates MIME type + max file size and returns Cloud Storage presigned URL.
