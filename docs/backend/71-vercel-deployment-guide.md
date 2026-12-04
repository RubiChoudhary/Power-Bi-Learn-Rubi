# Phase 11: Vercel Production Deployment & Environment Separation Guide

**Repository Branch:** `main`  
**Framework Preset:** Next.js (`16.4.6` App Router + Turbopack)  
**Build & Install Integration:**
- Install Command: `npm install` (triggers `"postinstall": "prisma generate"`)
- Build Command: `npm run build` (`next build`)
- Note: Do **not** embed `prisma migrate deploy` or `db:seed` inside the automatic Vercel Build Command, so Preview deployments never accidentally mutate or contend on the Production database.

---

## 1. Three-Environment Separation Architecture

| Environment | Git Trigger | PostgreSQL DB | `REQUIRE_EMAIL_VERIFICATION` | Notes |
|---|---|---|---|---|
| **Local Dev** | Working tree | Local `learn_rubi_dev` | `"false"` | Safe for iterative `migrate dev`, seeding, and tests |
| **Vercel Preview** | Feature PRs / non-`main` branches | Dedicated `learn_rubi_preview` | `"true"` or `"false"` | Never shares credentials or data with Production |
| **Vercel Production** | `main` branch (approved release) | Dedicated `learn_rubi_prod` (SSL + PITR) | `"true"` | Custom domain HTTPS + verified `EMAIL_FROM` + security headers active |

---

## 2. Step-by-Step Vercel Deployment Procedure

1. **Connect Git Repository:** Import this repository into Vercel, confirm Framework = Next.js, Root Directory = project root (`learning`), and Production Branch = `main`.
2. **Provision Separate Databases:** Create separate PostgreSQL databases/branches for **Preview** and **Production** (e.g., Neon/Supabase with connection pooling).
3. **Configure Vercel Environment Variables (`Settings -> Environment Variables`):**
   - Scope `DATABASE_URL`, `APP_URL`, `REQUIRE_EMAIL_VERIFICATION`, `RESEND_API_KEY`, and `EMAIL_FROM` strictly per environment (**Preview** vs **Production**).
   - Never add `NEXT_PUBLIC_` prefixes to server variables.
4. **Deploy Preview First:** Trigger a Preview deployment, apply migrations manually against Preview (`DATABASE_URL="$PREVIEW_DIRECT_URL" npx prisma migrate deploy`), seed sample curriculum (`npm run db:seed`), and test Preview `/api/health` and core flows.
5. **Back Up Production DB:** Create an initial snapshot before applying production migrations.
6. **Apply Production Migration Safely:**
   ```bash
   # Using Production direct Postgres URL in a controlled shell (approval required):
   npx prisma migrate deploy
   ```
7. **Seed Initial Curriculum & Bootstrap Admin (Empty Initial DB Only):**
   ```bash
   npx prisma db seed
   # With temporary ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME set:
   npm run auth:bootstrap-admin
   # Immediately clear ADMIN_EMAIL / ADMIN_PASSWORD afterward
   ```
8. **Deploy Production & Configure Domain:** Promote/deploy `main` to Production, verify custom HTTPS domain DNS in Vercel (`APP_URL="https://your-domain.com"`), and inspect `GET /api/health`.
9. **Execute Post-Deployment Smoke Tests:** Complete the checklist in `72-post-deployment-testing.md` using a dedicated test account without modifying real learner records.

> **Disclosure:** Automated Vercel deployment was **NOT executed** by the agent because no Vercel account credentials, live PostgreSQL database, or explicit deployment approval are present in this workspace.
