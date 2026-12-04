# 49 — Admin User Management APIs

## 1. Endpoints (`/api/admin/users/**`)

| Endpoint | Method | Role | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/admin/users` | `GET` | `ADMIN` | Searchable, filterable, sortable, paginated list (`search`/`q`, `role`, `status`, `verified`, `from`, `to`, `sort=createdAt\|name\|lastLoginAt`, `order`, `page`, `limit <= 50`) including per-user learning/quiz/project/achievement/streak summaries |
| `/api/admin/users/[id]` | `GET` | `ADMIN` | Full learner overview (profile, lesson completions & time spent, quiz average/passes, practice solved count, interview practice/mocks, portfolio progress/submissions, achievement summary, recent activity) |
| `/api/admin/users/[id]` | `PATCH` | `ADMIN` (`CSRF`) | Updates permitted profile fields (`name`, `bio`, `targetRole`, `experienceLevel`, `timezone`), `role`, and/or `status` |
| `/api/admin/users/[id]/status` | `PATCH` | `ADMIN` (`CSRF`) | Updates account status (`ACTIVE` / `SUSPENDED`) |
| `/api/admin/users/[id]/role` | `PATCH` | `ADMIN` (`CSRF`) | Assigns or changes user role (`LEARNER` / `CONTENT_EDITOR` / `ADMIN`) |

---

## 2. Security & Integrity Rules (`src/services/adminUser.service.ts`)

1. **Zero Sensitive Field Exposure:** Queries explicitly project safe identity/learning fields—never `passwordHash`, session tokens, verification tokens, or password reset tokens.
2. **Last-Admin Protection (`LAST_ADMIN_PROTECTED`):** Prevents demoting or suspending the final remaining `ACTIVE` `ADMIN` account.
3. **Self-Modification Prevention (`SELF_ROLE_CHANGE_FORBIDDEN` / `SELF_SUSPEND_FORBIDDEN`):** Blocks administrators from changing their own role or suspending their own account via user management.
4. **Automatic Session Revocation:** Suspending a user or changing a user's role revokes all active `Session` rows inside the update transaction.
5. **Non-Destructive Lifecycle & Audit Trail:** Accounts use status suspension / `deletedAt` soft deletion rather than destructive row removal, and every change appends an immutable `AuditLog` (`ADMIN_USER_UPDATED`, `ADMIN_USER_SUSPENDED`, `ADMIN_USER_REACTIVATED`, or `ADMIN_USER_ROLE_CHANGED`).
