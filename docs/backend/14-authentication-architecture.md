# 14 – Authentication & Session Architecture

## 1. Selected Authentication Approach

Learn Rubi uses **server-side, database-backed opaque session authentication** built natively on **Next.js 16 App Router**, **PostgreSQL**, **Prisma 6**, **Zod v4**, and **bcryptjs** (cost factor `12`).

### Why Database-Backed Opaque Sessions (Over Stateless JWTs or Separate Library Tables)
1. **Already Aligned with Approved Schema (`prisma/schema.prisma`):** Phase 1 & Phase 2 implemented `User`, `UserProfile`, `UserPreference`, `Session`, `EmailVerificationToken`, `PasswordResetToken`, `RateLimitBucket`, and `AuditLog`.
2. **Instant Server-Side Revocation:** Logging out (`POST /api/auth/logout`), resetting a forgotten password (`POST /api/auth/reset-password`), changing passwords (`POST /api/auth/change-password`), or suspending an account (`PATCH /api/admin/users/[id]`) immediately marks `Session.revokedAt` in PostgreSQL—preventing stolen/old cookies from being reused.
3. **Zero Client Exposure:** Raw session tokens live exclusively in `HttpOnly` cookies (`learn_rubi_session`). Browser JavaScript (`localStorage`, `sessionStorage`, React state) never receives session tokens or `passwordHash`.
4. **Vercel Serverless & Next.js 16 `cacheComponents: true` Compatible:**
   - Sessions and rate-limit buckets are persisted in PostgreSQL (`Session`, `RateLimitBucket`)—zero in-memory Maps or local filesystem state.
   - Public pages (`/`, `/library`, `/login`, `/register`) remain prerenderable because `src/app/layout.tsx` does not read `cookies()` at the root level; `AuthProvider` (`src/context/AuthContext.tsx`) fetches `GET /api/auth/session` client-side, while server-protected pages (`/profile`, `/editor`, `/admin`) verify sessions inside `<Suspense>` boundaries (`requirePageAuth`, `requirePageRole`).
   - Optimistic navigation redirects run in Next.js 16 `src/proxy.ts` (`export function proxy`), paired with full cryptographic/DB validation in Server Components and Route Handlers.

---

## 2. Authentication Flow Diagrams

### Registration & Verification Flow
```text
Client (/register) ──POST /api/auth/register──► RegisterSchema (Zod)
  ──► Check rate limit (RateLimitBucket)
  ──► Check email uniqueness (409 on duplicate)
  ──► bcrypt.hash(password, 12)
  ──► $transaction: create User (role = LEARNER forced), UserProfile,
      UserPreference, LearningStreak, EmailVerificationToken (SHA-256 hash), AuditLog
  ──► emailService.sendVerificationEmail() (Resend if configured)
  ──► Set HttpOnly cookie (if REQUIRE_EMAIL_VERIFICATION !== "true")
```

### Login, Session Verification & Logout Flow
```text
Login:  POST /api/auth/login -> Zod -> RateLimit -> bcrypt.compare -> Check ACTIVE & verified
        -> Create Session (SHA-256 tokenHash in DB, 14-day TTL) -> Set HttpOnly Cookie

Check:  getSessionUser() -> Read cookie -> SHA-256(rawToken) -> DB Session lookup
        -> Verify revokedAt IS NULL, expiresAt > now(), deletedAt IS NULL, status === ACTIVE

Logout: POST /api/auth/logout -> Hash cookie -> Set Session.revokedAt = now() -> Clear cookie
```

---

## 3. Cookie & Security Configuration

| Setting | Value | Rationale |
| :--- | :--- | :--- |
| Cookie Name | `learn_rubi_session` | Opaque 32-byte hex random token (`crypto.randomBytes(32)`) |
| Stored in DB | `SHA-256(rawToken)` (`Session.tokenHash`) | DB leak cannot be replayed directly into cookies |
| `httpOnly` | `true` | Prevents XSS `document.cookie` exfiltration |
| `secure` | `process.env.NODE_ENV === "production"` | HTTPS-only in production; works on `http://localhost:3000` locally |
| `sameSite` | `"lax"` | Mitigates CSRF on cross-site requests while supporting top-level link navigation |
| `path` | `"/"` | Available across all App Router pages and `/api/*` routes |
| `maxAge` | `1,209,600` seconds (14 days) | Bounded session lifetime with DB `expiresAt` validation |
| CSRF Defense | `assertSameOrigin()` (`src/server/auth/csrf.ts`) | Verifies `Origin` matches `Host` / `APP_URL` on `POST`/`PATCH`/`DELETE` |
