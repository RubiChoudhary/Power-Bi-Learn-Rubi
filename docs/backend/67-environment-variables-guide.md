# Phase 11: Environment Variables Management Guide

**Template:** [`.env.example`](file:///c:/Users/Hp/Downloads/Data-Analyst/Data-Analyst/learning/.env.example)  
**Startup Validator:** [`src/server/config/env.ts`](file:///c:/Users/Hp/Downloads/Data-Analyst/Data-Analyst/learning/src/server/config/env.ts)

---

## 1. Environment Variable Classification

| Variable | Visibility | Local Dev | Vercel Preview | Vercel Production | Purpose & Notes |
|---|---|---|---|---|---|
| `DATABASE_URL` | Server-only | Local Postgres URL | Preview DB URL (pooled + `?sslmode=require`) | Production DB URL (pooled + `?sslmode=require`) | Required by Prisma runtime |
| `APP_URL` | Server-only | `http://localhost:3000` | Optional (`VERCEL_URL` auto-supported) | Canonical HTTPS URL (`https://your-domain.com`) | Verification/reset email links, CSRF checks, `robots.ts` & `sitemap.ts` |
| `REQUIRE_EMAIL_VERIFICATION` | Server-only | `"false"` | `"true"` (recommended) or `"false"` | `"true"` | Enforces verified email before sign-in |
| `RESEND_API_KEY` | Server-only | `""` (optional locally) | Resend test/sandbox key | Production Resend API key | Required whenever `REQUIRE_EMAIL_VERIFICATION="true"` |
| `EMAIL_FROM` | Server-only | `"Learn Rubi <onboarding@resend.dev>"` | Verified sender | Verified custom domain (`"Learn Rubi <noreply@yourdomain.com>"`) | Must match verified Resend domain in production |
| `ADMIN_EMAIL` | One-time CLI | Set only during bootstrap | Unset | **Unset after initial bootstrap** | Used solely by `npm run auth:bootstrap-admin` |
| `ADMIN_PASSWORD` | One-time CLI | Set only during bootstrap | Unset | **Unset after initial bootstrap** | Used solely by `npm run auth:bootstrap-admin` |
| `ADMIN_NAME` | One-time CLI | `"Learn Rubi Admin"` | Unset | Unset | Display name for initial admin bootstrap |

**System-provided Vercel variables (automatically set by Vercel, do not manually override):**
- `NODE_ENV` (`production` on deployed builds)
- `VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_PROJECT_PRODUCTION_URL` (used cleanly by CSRF origin checks and fallback sitemap/robots host resolution)

---

## 2. Security & Startup Validation

- Zero `NEXT_PUBLIC_*` environment variables are defined or read in `src/`, guaranteeing server configuration cannot leak into client JavaScript bundles.
- `validateServerEnv()` (`src/server/config/env.ts`) verifies `DATABASE_URL` scheme (`postgresql://` / `postgres://`), `APP_URL` syntax, and strict coupling between `REQUIRE_EMAIL_VERIFICATION="true"` and `RESEND_API_KEY` / `EMAIL_FROM`.
- `GET /api/health` surfaces safe boolean readiness (`database`, `emailConfigured`, `requireEmailVerification`, `envValid`) without ever returning secrets or connection strings.
