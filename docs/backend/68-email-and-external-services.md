# Phase 11: Email & External Services Verification

## 1. Configured External Services

| Service | Integration Module | Purpose | Current Workspace Status |
|---|---|---|---|
| **Resend** (`resend@^6.41.0`) | `src/server/integrations/email.ts`, `src/services/emailDelivery.service.ts` | Verification emails, password reset links, password-changed notices, welcome/achievement/streak/milestone emails | **Implemented in code**; live sending **Blocked** locally until `RESEND_API_KEY` and custom `EMAIL_FROM` domain are configured |
| **Google Fonts** (`fonts.googleapis.com`) | `src/app/layout.tsx` | Typography (`Plus Jakarta Sans`, `Outfit`, `JetBrains Mono`) | Active stylesheet link |

---

## 2. Email Production Readiness Checklist

1. **Sender Domain Verification (Resend):**
   - Resend's default `onboarding@resend.dev` sender only delivers to the Resend account owner's email address.
   - Before setting `REQUIRE_EMAIL_VERIFICATION="true"` in Production, verify your custom domain (SPF, DKIM, and DMARC DNS records) in Resend and set `EMAIL_FROM="Learn Rubi <noreply@yourdomain.com>"`.
2. **HTML & URL Safety:**
   - User display names and dynamic strings pass through `escapeHtml()` inside `email.ts`.
   - Verification and reset links encode tokens with `encodeURIComponent(rawToken)` and resolve origins strictly via `APP_URL` (internal link paths check `startsWith("/") && !startsWith("//")`).
3. **Failure Handling & Deduplication:**
   - Provider rejections or network failures catch cleanly inside `sendRawEmail()`, log a non-sensitive error string, record `EmailDeliveryLog` status, and avoid returning raw provider errors to learners.
   - Notification triggers respect `UserPreference` opt-outs (`emailAchievementAlerts`, `emailMilestoneAlerts`, `emailStreakReminders`, `emailWeeklyDigest`, `emailProductAnnouncements`) and `engagementEventHub` deduplication.

---

## 3. Non-Production Testing Guidance

- Keep `RESEND_API_KEY` unset (or use Resend test addresses like `delivered@resend.dev` during staging QA) so automated or preview tests never email real learners.
- Do not run bulk announcement emails during QA without filtering/targeting a test user group.
