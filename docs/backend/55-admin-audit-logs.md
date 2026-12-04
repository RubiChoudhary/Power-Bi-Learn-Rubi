# 55 — Administrative Audit Logs

## 1. Storage & Immutability

Audit events reuse the `AuditLog` model (`prisma/schema.prisma`):
- `id` (UUID)
- `actorUserId` (nullable FK to `User` with `onDelete: SetNull`, preserving records even if an actor account is archived)
- `action` (e.g., `ADMIN_USER_UPDATED`, `ADMIN_USER_SUSPENDED`, `ADMIN_USER_REACTIVATED`, `ADMIN_USER_ROLE_CHANGED`, `SUBJECT_CREATED`, `LESSON_PUBLISHED`, `QUIZ_UPDATED`, `INTERVIEW_PUBLISHED`, `PROJECT_CREATED`, `ACHIEVEMENT_CREATED`, `ANNOUNCEMENT_CREATED`, `SYSTEM_SETTINGS_UPDATED`)
- `entityType` & `entityId`
- `metadata` (JSON; scrubbed via `scrubAuditMetadata` to redact `password`, `token`, `secret`, `apiKey`, `authorization`, `cookie` keys)
- `ipAddress` & `createdAt`

Audit records are strictly **append-only**: no `PATCH` or `DELETE` routes exist on `/api/admin/audit-logs`.

---

## 2. Retrieval Endpoint (`GET /api/admin/audit-logs`)

- **Role Guard:** `ADMIN` only (`requireRole(["ADMIN"])` + service-level role check).
- **Query Validation (`AdminAuditLogsQuerySchema`):** Supports `action`, `entityType`, `entityId`, `actorUserId`, `from`, `to`, `page`, and `limit <= 50`.
- **Ordering:** Sorted newest first (`createdAt DESC`).
- **Actor Projection:** Joins only safe actor metadata (`id`, `name`, `email`, `role`).
