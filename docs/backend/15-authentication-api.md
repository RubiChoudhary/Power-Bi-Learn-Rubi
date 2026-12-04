# 15 – Authentication & User API Reference

All endpoints validate inputs via **Zod** (`src/server/validators/auth.ts`), enforce same-origin checks (`assertSameOrigin`), and return safe JSON responses via `errorResponse()` (`src/server/errors/AppError.ts`) without leaking stack traces or `passwordHash`.

---

## Endpoints Summary

| Method & Path | Auth Required | Role | Rate Limited | Purpose |
| :--- | :---: | :--- | :---: | :--- |
| `POST /api/auth/register` | No | Public (creates `LEARNER`) | Yes (`5 / 15m` per IP) | Register new learner + create profile/preferences + verification token |
| `POST /api/auth/login` | No | Public | Yes (`10 / 15m` per IP+email) | Verify credentials + create DB session + set HTTP-only cookie |
| `POST /api/auth/logout` | Cookie | Any | No | Revoke current session in DB + clear session cookie |
| `POST /api/auth/verify-email` | No | Public | Yes (`15 / 15m` per IP) | Verify SHA-256 hashed token, mark `emailVerifiedAt`, invalidate token |
| `POST /api/auth/resend-verification` | No | Public | Yes (`5 / 15m` per IP+email) | Rotate verification token and re-send email (anti-enumeration response) |
| `POST /api/auth/forgot-password` | No | Public | Yes (`5 / 15m` per IP+email) | Create 1-hour hashed reset token for active user only; generic response |
| `POST /api/auth/reset-password` | No | Public | Yes (`10 / 15m` per IP) | Validate reset token, update `passwordHash`, revoke all sessions |
| `POST /api/auth/change-password` | Yes | Any | No | Verify current password, reject reuse, update hash, revoke other sessions |
| `GET /api/auth/session` | Optional | Any | No | Return `{ authenticated, user }` (safe projection) |
| `GET /api/users/me` | Yes | Any | No | Return authenticated user, profile, and learning preferences |
| `PATCH /api/users/me` | Yes | Any | No | Update own name, profile & preferences (`role`/`status` strictly rejected) |
| `GET /api/editor/overview` | Yes | `CONTENT_EDITOR`, `ADMIN` | No | Curriculum counts for Content Editor workspace |
| `GET /api/admin/users` | Yes | `ADMIN` | No | List active/suspended users (excluding `passwordHash`) |
| `PATCH /api/admin/users/[id]` | Yes | `ADMIN` | No | Update user `role` / `status`, protect last active Admin, write `AuditLog` |

---

## Error Envelope & Status Codes
Every error returns:
```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password.",
    "details": { "email": ["..."] }
  }
}
```
* `400 BAD_REQUEST` / `VALIDATION_ERROR`: Invalid payload, expired/reused token, or password reuse.
* `401 UNAUTHORIZED` / `INVALID_CREDENTIALS`: Missing/expired/revoked session or wrong email/password (generic message prevents account enumeration).
* `403 FORBIDDEN` / `ACCOUNT_SUSPENDED` / `EMAIL_NOT_VERIFIED` / `LAST_ADMIN_PROTECTED` / `CSRF_ORIGIN_MISMATCH`: Insufficient role, blocked account, or CSRF violation.
* `409 EMAIL_EXISTS`: Duplicate email on registration.
* `429 RATE_LIMITED`: Rate-limit window exceeded.
