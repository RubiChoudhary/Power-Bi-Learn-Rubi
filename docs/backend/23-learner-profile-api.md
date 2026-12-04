# 23 — Learner Profile API

## 1. Overview & Authentication

Learner profile management reuses the `User`, `UserProfile`, and `UserPreference` tables already defined in [`prisma/schema.prisma`](../../prisma/schema.prisma), exposing dedicated `/api/profile` endpoints alongside existing account settings in `/api/users/me`.

- **Authentication:** Every endpoint calls `requireAuth()`, deriving `user.id` strictly from the verified HTTP-only session cookie (`learn_rubi_session`). Unauthenticated requests return `401 UNAUTHORIZED`.
- **CSRF Protection:** `PATCH /api/profile` calls `assertSameOrigin(request)`.
- **Mass-Assignment Protection:** [`UpdateProfileSchema`](../../src/lib/validations/profile.schema.ts) uses `.strict()`, rejecting `role`, `status`, `email`, `id`, or `permissions`.

---

## 2. Endpoints

### `GET /api/profile`
- **Handler:** [`src/app/api/profile/route.ts`](../../src/app/api/profile/route.ts)
- **Service:** [`src/services/profile.service.ts`](../../src/services/profile.service.ts)
- **Response (`200 OK`):**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Alice Analyst",
    "email": "alice@example.com",
    "role": "LEARNER",
    "emailVerifiedAt": "2026-12-01T10:00:00.000Z",
    "createdAt": "2026-11-01T00:00:00.000Z",
    "profile": {
      "bio": "Learning SQL and Power BI",
      "targetRole": "Data Analyst",
      "experienceLevel": "Beginner",
      "avatarUrl": "/images/avatar.png",
      "timezone": "Asia/Kolkata"
    },
    "preference": {
      "dailyGoalMinutes": 20,
      "preferredSqlDialect": "PostgreSQL",
      "preferredTrack": "SQL",
      "emailAchievementAlerts": true,
      "emailWeeklyDigest": false,
      "inAppToasts": true
    }
  }
}
```

### `PATCH /api/profile`
- **Allowed Fields:** `name`, `bio`, `targetRole`, `experienceLevel` (`Beginner` | `Intermediate` | `Advanced` | `null`), `avatarUrl`, `timezone` (validated via `Intl.DateTimeFormat`), `dailyGoalMinutes` (`5..240`), `preferredSqlDialect`, `preferredTrack`.
- **Preservation:** Uses conditional Prisma updates (`...(field !== undefined ? { field } : {})`) so omitted fields are never overwritten.
- **Validation Rules:**
  - Empty JSON body is rejected (`400 VALIDATION_ERROR`).
  - `avatarUrl` allows only safe relative `/` paths (rejecting `//`) or `http://`/`https://` URLs (blocking `javascript:` / `data:` URLs).
  - `timezone` validates real IANA timezones.

---

## 3. Frontend Integration

- [`src/app/profile/page.tsx`](../../src/app/profile/page.tsx) passes `createdAt` and `avatarUrl` into [`src/components/auth/ProfileClient.tsx`](../../src/components/auth/ProfileClient.tsx).
- `ProfileClient.tsx` displays member creation date (`Member since ...`), allows editing `avatarUrl` and IANA `timezone` (with one-click browser auto-detect), submits `PATCH /api/profile`, and calls `refreshSession()`.
