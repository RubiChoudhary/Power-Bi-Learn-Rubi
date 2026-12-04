# 53 — Admin Achievement, Notification & Announcement Management

## 1. Achievement Administration (`/api/admin/achievements/**`)

- **`GET /api/admin/achievements`** (`ADMIN`): Lists all active and inactive rules with `ruleType`, `threshold`, `subjectSlug`, `points`, and `unlockedCount`.
- **`POST /api/admin/achievements`** (`ADMIN`, `CSRF`): Validates rule parameters (`CreateAdminAchievementSchema`), checks slug uniqueness (`409 ACHIEVEMENT_SLUG_EXISTS`), and writes `ACHIEVEMENT_CREATED` audit log.
- **`PATCH /api/admin/achievements/[id]`** (`ADMIN`, `CSRF`): Updates metadata or `isActive`. Changing `ruleType`, `threshold`, or `subjectSlug` when `unlockedCount > 0` returns `409 ACHIEVEMENT_LOCKED_BY_UNLOCKS` to protect historical badges.
- **`DELETE /api/admin/achievements/[id]`** (`ADMIN`, `CSRF`): Deletes unused rules only; returns `409 ACHIEVEMENT_HAS_UNLOCKS` when learners already unlocked the achievement.

---

## 2. Notification Logs, Email Deliveries & Platform Announcements

| Endpoint | Method | Role | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/admin/notifications` | `GET` | `ADMIN` | Lists platform notifications (`type`, `unreadOnly`, pagination) with safe user summary (`userId`, `userName`, `userRole`) and no private tokens |
| `/api/admin/email-deliveries` | `GET` | `ADMIN` | Lists `EmailDeliveryLog` entries (`status=PENDING\|SENT\|FAILED\|SKIPPED`, `templateKey`, `attempts`, sanitized `lastError`, `sentAt`) |
| `/api/admin/announcements` | `POST` | `ADMIN` (`CSRF`) | Broadcasts deduplicated notifications to `ALL`, `LEARNERS`, `EDITORS`, or `VERIFIED_ONLY` active users |

### Bulk Communication Safeguards (`src/services/adminNotification.service.ts`)
- Requires explicit `confirmed: true` (`CreateAdminAnnouncementSchema`).
- Deduplicates per user with `dedupeKey: announcement:${announcementKey}` (`createMany(..., { skipDuplicates: true })`).
- Bulk emails run **only** when `sendEmail: true`, `NODE_ENV === "production"`, Resend credentials are configured, AND the recipient opted into `emailProductAnnouncements`. Real bulk emails are never triggered during tests or unconfigured development runs.
- Logs `ANNOUNCEMENT_CREATED` into `AuditLog`.
