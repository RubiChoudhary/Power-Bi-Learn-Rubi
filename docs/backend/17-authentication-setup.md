# 17 – Authentication Setup, Email Provider & Vercel Deployment Guide

## 1. Installed Packages (`package.json`)
* `zod` (`^4.x`) — Strict request/schema validation
* `bcryptjs` + `@types/bcryptjs` — Bcrypt password hashing (cost 12, pure JS for Vercel/Turbopack compatibility)
* `resend` — Transactional email SDK (verification, password reset, password-changed notices)
* `server-only` — Compile-time guard preventing server auth/DB modules from entering client bundles

---

## 2. Environment Variables (`.env.example`)

Copy `.env.example` to `.env` (never commit `.env`):

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/learn_rubi_dev?sslmode=require"
APP_URL="http://localhost:3000"
REQUIRE_EMAIL_VERIFICATION="false"
RESEND_API_KEY=""
EMAIL_FROM="Learn Rubi <onboarding@resend.dev>"
ADMIN_EMAIL=""
ADMIN_PASSWORD=""
ADMIN_NAME="Learn Rubi Admin"
```

* **Local Dev:** Keep `REQUIRE_EMAIL_VERIFICATION="false"` until you add a `RESEND_API_KEY` if you want immediate login after registration; set `"true"` once Resend is configured.
* **Production / Vercel:** Set `DATABASE_URL`, `APP_URL="https://your-domain.vercel.app"`, `REQUIRE_EMAIL_VERIFICATION="true"`, `RESEND_API_KEY`, and `EMAIL_FROM` (using your verified sending domain in Resend) in **Vercel Project Settings → Environment Variables**.

---

## 3. Email Provider Setup (Resend)
1. Create a Resend account and verify a sending domain (or use Resend's sandbox sender for testing to your own email).
2. Generate an API key and set `RESEND_API_KEY` + `EMAIL_FROM` in `.env`.
3. If `RESEND_API_KEY` is blank, `emailService` (`src/server/integrations/email.ts`) explicitly returns `{ delivered: false, configured: false }` and never logs raw verification/reset tokens.

---

## 4. Bootstrapping the First Admin Account (Secure CLI)
Public `/register` **always** assigns `LEARNER`. To create or promote the first `ADMIN`:
1. Ensure migrations are applied (`npx prisma migrate dev --name init`).
2. Temporarily set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (min 12 chars, upper, lower, number, symbol), and `ADMIN_NAME` in `.env` or shell environment.
3. Run:
   ```powershell
   npm run auth:bootstrap-admin
   ```
4. Remove `ADMIN_PASSWORD` from `.env` after bootstrapping.

---

## 5. Troubleshooting
* **Cookies not saved on localhost:** Ensure you access `http://localhost:3000` (not mixed HTTP/HTTPS origins) and `APP_URL` matches.
* **`EMAIL_NOT_VERIFIED` on login:** Either verify via `/verify-email?token=...` or set `REQUIRE_EMAIL_VERIFICATION="false"` in local dev without an email key.
* **403 `CSRF_ORIGIN_MISMATCH`:** Confirm `APP_URL` matches your deployed Vercel URL / custom domain.
