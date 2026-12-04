# 48 — Admin Authentication & Permission Architecture

## 1. Roles & Permissions (`src/server/auth/permissions.ts`)

Learn Rubi enforces server-side RBAC across three roles:

| Role | Access Scope |
| :--- | :--- |
| `LEARNER` | Published content consumption (`content:read:published`), self profile/preferences (`user:self:manage`). **Zero** access to `/editor` or `/admin` routes/APIs. |
| `CONTENT_EDITOR` | Published & draft content reads (`content:read:published`, `content:read:draft`) and draft/in-review authoring (`content:write:draft`). Cannot publish (`content:publish`), delete (`content:delete`), manage users/achievements/announcements, or view analytics/audit logs/settings. |
| `ADMIN` | Full governance including `content:publish`, `content:delete`, `admin:users:read`, `admin:users:manage`, `admin:roles:manage`, `admin:analytics:read`, `admin:audit:read`, `admin:settings:manage`, `admin:achievements:manage`, `admin:notifications:read`, and `admin:announcements:manage`. |

---

## 2. Server-Side Guards & Defense-in-Depth

1. **Page Gates (`src/server/auth/guards.ts`):** `/admin` enforces `requirePageRole([Role.ADMIN], "/admin")`; `/editor` enforces `requirePageRole([Role.CONTENT_EDITOR, Role.ADMIN], "/editor")`.
2. **API Guards & CSRF:** Every `/api/admin/**` Route Handler calls `requireRole(...)` strictly from the verified session (`getSessionUser`), ignoring any client-supplied role/userId claims, and validates `assertSameOrigin(request)` on all `POST`, `PATCH`, and `DELETE` mutations.
3. **Service-Layer Role Checks:** `adminUserService`, `adminAuditService`, `adminSettingsService`, `adminAnalyticsService`, `adminNotificationService`, `achievementService`, and content services re-verify `actorRole` independently.
4. **Account Suspension:** Suspending a user immediately revokes all active `Session` rows so compromised or suspended accounts cannot reuse existing cookies.
