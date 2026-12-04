# 46 — Notification Preferences

## 1. Schema & Reused Model (`UserPreference`)

Phase 8 reuses the existing 1:1 `UserPreference` table rather than creating a separate settings table:

| Field | Default | Category | Editable by Learner? |
| :--- | :---: | :--- | :---: |
| `inAppToasts` | `true` | In-App achievement unlock popups | Yes |
| `inAppAchievementAlerts` | `true` | In-App notification feed items for unlocked achievements | Yes |
| `emailAchievementAlerts` | `true` | Email alerts when unlocking an achievement | Yes |
| `emailMilestoneAlerts` | `true` | Email alerts for streak/learning milestones | Yes |
| `emailStreakReminders` | `false` | Optional streak reminder emails | Yes |
| `emailWeeklyDigest` | `false` | Weekly learning summary digest | Yes |
| `emailProductAnnouncements` | `false` | Optional curriculum & platform announcements | Yes |
| Essential Security & Account Emails | Always `true` | Verification, password reset, security & welcome emails | **Locked** (`accountSecurityEmailsLocked: true`) |

---

## 2. API Endpoints & Behavior

- **`GET /api/notification-preferences`** (`requireAuth()`): Auto-initializes default preferences for new users if no row exists (`upsert`) and returns `NotificationPreferencesDto`.
- **`PATCH /api/notification-preferences`** (`requireAuth()`, `assertSameOrigin`):
  - Validates strictly via `UpdateNotificationPreferencesSchema` (`.strict()`, rejecting unknown fields like `role`, `userId`, or attempts to disable essential security emails).
  - Performs partial updates preserving `dailyGoalMinutes`, `preferredSqlDialect`, `preferredTrack`, and any omitted notification toggles.

---

## 3. UI Integration (`src/components/auth/ProfileClient.tsx`)

The `/profile#notifications` section loads preferences cleanly on mount, separates **In-App Notifications** from **Email Notifications**, clearly informs the user that essential security/account emails stay active, and saves changes via `PATCH /api/notification-preferences`.
