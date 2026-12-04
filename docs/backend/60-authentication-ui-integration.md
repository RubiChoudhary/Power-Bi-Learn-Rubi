# Phase 10: Authentication UI & Role Navigation Integration

## 1. Centralized Session & Auth Integration

All authentication client views now route through `src/lib/apiClient.ts` and `src/context/AuthContext.tsx`:

- **Session Hydration (`AuthProvider`):** Calls `GET /api/auth/session` with `credentials: "include"` and `cache: "no-store"` on mount and exposes `user`, `isLoading`, `sessionExpiredNotice`, `dismissSessionExpiredNotice`, `refreshSession`, and `logout`.
- **Automatic 401 Session Expiration Handling:** `AuthProvider` registers a listener via `registerUnauthorizedHandler()`. Whenever an authenticated session receives a `401 Unauthorized` response on any API call, client `user` state clears immediately and `sessionExpiredNotice` surfaces in `AppShell` with a direct link to `/login`.
- **Duplicate Submission & Validation Protection:**
  - `src/app/login/page.tsx`: Guards repeated form submissions, handles `EMAIL_NOT_VERIFIED` codes cleanly to reveal the verification resend control, and redirects safely to validated internal `?next=` targets.
  - `src/app/register/page.tsx`: Displays server field validation errors (`err.details`) and email verification instructions.
  - `src/app/forgot-password/page.tsx`, `src/app/reset-password/page.tsx`, `src/app/verify-email/page.tsx`: Standardized `apiClient` integration with network/timeout error handling.
  - `src/components/auth/ProfileClient.tsx`: Uses `apiClient` across profile/preference updates, notification preferences (`PATCH /api/notification-preferences`), password change, and verification email resending.

## 2. Role-Based Navigation & Route Guards

- **Middleware Proxy (`src/proxy.ts`):** Enforces presence of `learn_rubi_session` on `/profile`, `/admin`, and `/editor`, redirecting unauthenticated visitors to `/login?next=<path>`.
- **Server Page Role Enforcement:**
  - `/admin` (`src/app/admin/page.tsx`): `requirePageRole([Role.ADMIN], "/admin")` redirects non-admin authenticated users to `/unauthorized`.
  - `/editor` (`src/app/editor/page.tsx`): `requirePageRole([Role.CONTENT_EDITOR, Role.ADMIN], "/editor")` restricts access to content editors and administrators.
- **Navigation Visibility (`src/components/layout/AppShell.tsx`):**
  - Renders `Editor` / `Editor Workspace` only for `CONTENT_EDITOR` or `ADMIN`.
  - Renders `Admin` / `Admin Console` only for `ADMIN`.
  - Renders `NotificationBell` and account controls only for authenticated users; shows guest `Sign In` / `Sign Up` otherwise.
