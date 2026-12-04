# 45 — Transactional Email Notification System

## 1. Existing Provider Reuse & Templates (`src/server/integrations/email.ts`)

Phase 3 already configured **Resend** (`resend`) using server-only environment variables (`RESEND_API_KEY`, `EMAIL_FROM`, `APP_URL`). Phase 8 reuses this provider without introducing any new queue or email dependency.

### Supported Templates (HTML + Plain-Text Fallback)
- Verification, Password Reset, and Password Changed *(Phase 3 auth flows)*
- `WELCOME` (`buildWelcomeEmail`) — sent once after registration (when verification is optional) or upon email verification completion
- `ACHIEVEMENT_UNLOCKED` (`buildAchievementUnlockedEmail`)
- `STREAK_MILESTONE` (`buildStreakMilestoneEmail`)
- `LEARNING_MILESTONE` (`buildLearningMilestoneEmail`)

All user-supplied values are escaped via `escapeHtml`, and links are restricted to safe internal paths prefixed with `APP_URL`.

---

## 2. Delivery Tracking, Deduplication & Reliability (`EmailDeliveryLog` & `emailDelivery.service.ts`)

Added `EmailDeliveryLog` (`status: PENDING | SENT | FAILED | SKIPPED`, `attempts`, `templateKey`, `dedupeKey @unique`, `provider`, `lastError`, `sentAt`):
- **No Sensitive Data Logged:** Logs store `userId` and template keys—never recipient emails, message bodies, API keys, or bearer tokens (`sanitizeDeliveryError` scrubs accidental `re_*` / `Bearer *` strings).
- **Preference Enforcement:** Optional templates check `UserPreference` before sending; disabled templates record `SKIPPED`.
- **Event Retry Safety:** Duplicate events sharing the same `dedupeKey` return `SKIPPED_DUPLICATE` once `SENT` or `SKIPPED`. Failed deliveries log `FAILED` cleanly and can be safely retried via `retryDelivery`.
- **Non-Blocking Dispatch:** In production (`defaultEngagementServices.ts`), email dispatches run via detached microtask (`scheduleEmailTask`) so core learning API responses do not block on external provider latency.

### Limitation
Because Learn Rubi runs without an external Redis/worker queue infrastructure in Phase 8, if the serverless/Node process terminates mid-request during an external Resend call, `EmailDeliveryLog` preserves the `PENDING`/`FAILED` state for inspection or manual/cron retry, rather than retrying automatically on an external broker.
