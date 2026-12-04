# 56 — Platform System Settings Management

## 1. Endpoints & Model (`SystemSetting`)

Reuses the `SystemSetting` table (`key: "platform_config"`, `value: Json`, `updatedById`, `updatedAt`).

| Endpoint | Method | Role | Behavior |
| :--- | :--- | :--- | :--- |
| `/api/admin/settings` | `GET` | `ADMIN` | Returns validated `PlatformSettingsDto` merged with safe defaults |
| `/api/admin/settings` | `PATCH` | `ADMIN` (`CSRF`) | Validates partial updates via strict `UpdateSystemSettingsSchema`, merges omitted fields cleanly, and writes `SYSTEM_SETTINGS_UPDATED` into `AuditLog` |

---

## 2. Managed Configuration Fields

- `platformName` (2–80 chars, default `"Learn Rubi"`)
- `platformDescription` (5–300 chars)
- `supportEmail` (validated email address)
- `maintenanceMode` (`boolean`, default `false`)
- `publicRegistrationEnabled` (`boolean`, default `true` — enforced inside `authService.registerUser` to reject new public signups with `403 REGISTRATION_DISABLED` when `false`)
- `defaultDailyGoalMinutes` (`5..240`, default `20`)
- `defaultQuizPassPct` (`30..100`, default `60`)
- `defaultInAppToasts` (`boolean`, default `true`)
- `defaultEmailAchievementAlerts` (`boolean`, default `true`)

Environment credentials (`DATABASE_URL`, `SESSION_SECRET`, `RESEND_API_KEY`) are never stored in `SystemSetting` or returned from `/api/admin/settings`.
