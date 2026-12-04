# 43 — Achievement Rules, Evaluation Engine & Idempotent Unlocking

## 1. Schema Updates (`prisma/schema.prisma`)

- Extended `AchievementRuleType` enum with `STREAK_DAYS` and `SUBJECT_COMPLETED`.
- Extended `Achievement` with `iconName`, `category`, `points`, `@@index([isActive, sortOrder])`, and `@@index([category])`.
- Preserved `UserAchievement` uniqueness (`@@unique([userId, achievementId])`) to guarantee at most one unlock record per user per achievement.

---

## 2. Centralized Rule Engine (`src/services/achievement.service.ts`)

1. **Published-Only Authoritative Metrics (`getUserLearningMetrics`):**
   Counts are queried exclusively on `PUBLISHED`, non-deleted content inside PostgreSQL:
   - Completed lessons (`LessonProgress.status = COMPLETED` where `lesson.deletedAt IS NULL`, `lesson.status = PUBLISHED`, `subject.status = PUBLISHED`)
   - Distinct passed quizzes (`QuizAttempt.passed = true` on `PUBLISHED` quizzes)
   - Distinct solved practice challenges (`PracticeSubmission.isCorrect = true` on `PUBLISHED` challenges)
   - Completed portfolio projects (`ProjectProgress.status = COMPLETED` on `PUBLISHED` projects)
   - Practised interview questions (`UserInterviewPractice` on `PUBLISHED` questions)
   - Streak metrics (`LearningStreak.currentStreak`, `longestStreak`)
2. **Targeted Trigger Evaluation (`TRIGGER_RULE_MAP`):**
   - `LESSON` trigger checks `COMPLETED_LESSONS`, `SUBJECT_LESSONS_COMPLETED`, `SUBJECT_COMPLETED`, `STREAK_DAYS`.
   - `QUIZ` trigger checks `PASSED_QUIZZES`, `STREAK_DAYS`.
   - `PRACTICE` trigger checks `SOLVED_CHALLENGES`, `STREAK_DAYS`.
   - `INTERVIEW` trigger checks `PRACTICED_INTERVIEWS`, `STREAK_DAYS`.
   - `PROJECT` trigger checks `COMPLETED_PROJECTS`, `STREAK_DAYS`.
   - `ALL` trigger evaluates all locked active achievements (used on `/api/progress/migrate-local` sync recovery).
3. **Atomic Idempotency (`unlockAchievementIfNew`):**
   Uses a unique constraint `(userId, achievementId)` insert catching PostgreSQL `P2002` conflicts so concurrent requests or retries never create duplicate unlocks, notifications, or emails.
4. **Immediate UI Feedback:**
   Services return optional `newlyUnlockedAchievements` so `AppShell` and `LearningContext` display unlock toasts once per session (respecting `inAppToasts`) and refresh header notification counts immediately.
