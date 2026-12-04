# Phase 11: Post-Deployment Verification & Smoke Testing Plan

**Execution Status:** **Blocked / Pending Authorized Deployment**  
Live Vercel deployment has not been triggered in this environment because Vercel project access, production `DATABASE_URL`, and `RESEND_API_KEY` are not configured here.

Once deployed to **Preview** and **Production**, execute and sign off every item below using a dedicated QA test account (never real learner accounts):

## 1. Infrastructure & Security Smoke Checks
- [ ] `GET /api/health` returns HTTP `200` with `{ status: "ok", checks: { database: "ok", envValid: true } }`.
- [ ] Response headers on `/` include `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.
- [ ] HTTPS enforced across custom domain; session cookie `learn_rubi_session` carries `HttpOnly`, `Secure`, `SameSite=Lax`.
- [ ] `/robots.txt` allows `/library`, `/practice`, `/interviews`, `/projects` and disallows `/admin`, `/editor`, `/profile`, `/api/`, and `/login`.
- [ ] `/sitemap.xml` lists only public pages.

## 2. Public, Guest & Auth Workflows
- [ ] Public routes (`/`, `/library`, `/library/[subject]`, `/library/[subject]/[topic]`, `/practice`, `/interviews`, `/projects`, `/achievements`) render without console or server errors.
- [ ] Guest progress saves locally and migrates cleanly into a newly signed-in account with `Sync` banner + backup safety.
- [ ] Register -> receive verification email (when `REQUIRE_EMAIL_VERIFICATION="true"`) -> verify email -> sign in -> forgot password -> reset password -> change password -> logout cleans user state cleanly.

## 3. Role-Protected & Core Learner Workflows
- [ ] Unauthenticated access to `/profile`, `/editor`, `/admin` redirects cleanly to `/login?next=...`.
- [ ] `LEARNER` accessing `/admin` or `/editor` redirects to `/unauthorized` and API returns `403`.
- [ ] Quiz submission, practice submission, mock interview attempt, portfolio project checklist, notifications bell, and preference updates persist across reload/devices.
- [ ] `ADMIN` user management, content publish/unpublish, analytics, announcements, settings, and immutable audit logs operate without errors on desktop and mobile viewports.
