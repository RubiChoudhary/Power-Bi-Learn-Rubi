# 16 – Role-Based Access Control (RBAC) & Route Protection

Permissions are defined centrally in `src/server/auth/permissions.ts` and enforced server-side in `src/server/auth/guards.ts`.

---

## 1. Roles & Permissions

| Role | Granted Permissions | Restricted From |
| :--- | :--- | :--- |
| **`LEARNER`** | `content:read:published`, `user:self:manage` | Draft content, publishing/deleting curriculum, user/role management, audit logs, system settings |
| **`CONTENT_EDITOR`** | `content:read:published`, `content:read:draft`, `content:write:draft`, `user:self:manage` | Final content publishing/deletion, user management, role assignment, audit logs, platform settings |
| **`ADMIN`** | All content permissions (`read`, `write`, `publish`, `delete`), `user:self:manage`, `admin:users:read`, `admin:users:manage`, `admin:roles:manage`, `admin:analytics:read`, `admin:audit:read`, `admin:settings:manage` | Cannot demote or suspend the last active `ADMIN` account (`LAST_ADMIN_PROTECTED`) |

---

## 2. Protected Pages (Next.js App Router)

1. **Optimistic Edge/Proxy Redirect (`src/proxy.ts`):**
   - Checks cookie presence on `/profile`, `/editor`, `/admin` and redirects unauthenticated visitors to `/login?next=<path>`.
2. **Server-Side Cryptographic & Role Enforcement (`src/server/auth/guards.ts`):**
   - `/profile` (`src/app/profile/page.tsx`): Calls `requirePageAuth("/profile")` inside `<Suspense>`. Redirects to `/login` if session is invalid, expired, revoked, or suspended.
   - `/editor` (`src/app/editor/page.tsx`): Calls `requirePageRole(["CONTENT_EDITOR", "ADMIN"], "/editor")` inside `<Suspense>`. Redirects Learners to `/unauthorized` (`403` page).
   - `/admin` (`src/app/admin/page.tsx`): Calls `requirePageRole(["ADMIN"], "/admin")` inside `<Suspense>`. Redirects Learners and Content Editors to `/unauthorized`.
3. **Public Pages:**
   - `/`, `/library`, `/library/[subject]`, `/library/[subject]/[topic]`, `/practice`, `/interviews`, `/projects`, `/projects/[slug]`, `/achievements`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/unauthorized`.

---

## 3. Protected API Routes

* **User-Scoped (`requireAuth()`):** `GET/PATCH /api/users/me`, `POST /api/auth/change-password`. Identity (`user.id`) comes strictly from the verified `Session` cookie—never from request payloads. `UpdateMeSchema` uses `.strict()` to reject `role` or `status` tampering.
* **Editor & Admin (`requireRole(["CONTENT_EDITOR", "ADMIN"])`):** `GET /api/editor/overview`.
* **Admin Only (`requireRole(["ADMIN"])`):** `GET /api/admin/users`, `PATCH /api/admin/users/[id]` (every role/status change writes an `AuditLog` entry and revokes sessions upon suspension).
