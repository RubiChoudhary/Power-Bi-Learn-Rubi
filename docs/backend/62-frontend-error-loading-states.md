# Phase 10: Frontend Loading, Error, Empty, Retry & Unauthorized States

## 1. Global Application Banners (`AppShell.tsx`)

| State | Trigger | UI Behavior |
|---|---|---|
| **Session Expired** | Any `apiClient` call receives HTTP `401` while signed in | `AuthProvider` clears `user` and displays an amber alert banner (`sessionExpiredNotice`) with direct **Sign In** (`/login`) and **Dismiss** links |
| **Sync Success** | Completion toggle, bookmark update, or verified local migration | Emerald status banner (`syncNotice`) with Dismiss button |
| **Sync / Migration Error** | Network, timeout, validation, or server failure | Rose error banner (`syncError`) retaining optimistic rollback snapshot; shows **Retry Sync** button when `migrationFailed` is true |
| **Achievement Unlocked** | Lesson/quiz/practice/interview/project unlock event (when `inAppToasts` preference is enabled) | Non-intrusive toast strip linking to `/achievements?highlight=<slug>` |

## 2. Page-Level State Coverage

- **Authentication (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`):** Disabled submit buttons during flight, field validation error mapping (`details`), resend verification action on `EMAIL_NOT_VERIFIED`, and clear success/error feedback.
- **Protected Workspaces (`/profile`, `/admin`, `/editor`, `/unauthorized`):** Server proxy + `requirePageRole` redirects; `/unauthorized` presents clear `403 • Access Restricted` guidance and safe navigation links back to `/` or `/profile`.
- **Curriculum (`/library`, `/library/[subject]`, `/library/[subject]/[topic]`):** Loading skeletons, API failure retry controls, and empty-filter reset messages.
- **Dashboard (`/`) & Achievements (`/achievements`):** Explicit `statsError` / `error` alert boxes with `Retry` buttons and loading states (`loading`, `!isHydrated`), plus full guest-mode fallback when unauthenticated.
- **Notifications (`NotificationBell`):** Loading spinner while opening dropdown, `listError` with retry button, and optimistic/safe state updates for mark-read, mark-all-read, and delete.
