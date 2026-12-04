# 08 – Role & Permission Matrix

This document defines the Role-Based Access Control (RBAC) model for **Learner**, **Content Editor**, and **Admin**.

---

## 1. Role Definitions

1. **Learner (`LEARNER`)**: Default role upon registration. Consumes published curriculum content and owns personal progress, attempts, bookmarks, project submissions, notifications, and preferences.
2. **Content Editor (`CONTENT_EDITOR`)**: Curriculum author role. Can view, create, edit, and submit curriculum/assessment content (`Subject`, `Lesson`, `Quiz`, `PracticeChallenge`, `InterviewQuestion`, `Project`) for review (`DRAFT` / `IN_REVIEW`), **without** access to user management, role assignment, audit logs, or system-wide settings. *(Publishing to `PUBLISHED` can either be restricted to `ADMIN` for editorial review or allowed per team policy; this matrix defaults to Admin approval for final publishing/deletion.)*
3. **Admin (`ADMIN`)**: Full platform governance, user/role management, final publish/unpublish/delete authority, achievement rule management, platform analytics, audit log inspection, and system settings.

---

## 2. Permission Matrix

| Resource / Action | Unauthenticated Guest | Learner (`LEARNER`) | Content Editor (`CONTENT_EDITOR`) | Admin (`ADMIN`) | Server-Enforced? |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Register / Login / Forgot & Reset Password / Verify Email | ✅ | ✅ (logout/session) | ✅ | ✅ | **Yes** |
| View Published Subjects, Lessons, Projects, Practice & Interview Questions | ✅ *(optional)* or ❌ | ✅ | ✅ | ✅ | **Yes** (filter `status = PUBLISHED`) |
| View Draft / In-Review / Archived Content | ❌ | ❌ | ✅ | ✅ | **Yes** |
| View Pre-Submit Quiz/Interview Correct Answers & Practice `acceptedAnswers` | ❌ | ❌ | ✅ (in CMS only) | ✅ (in CMS only) | **Yes** (DTO stripping on learner APIs) |
| Read/Write Personal Progress, Bookmarks, Streaks, Activity | ❌ *(local guest only)* | ✅ (own `userId` only) | ✅ (own `userId` only) | ✅ (own `userId` only) | **Yes** (derive `userId` from session) |
| Attempt Quizzes, Practice Challenges, Mock Interviews & View Own History | ❌ | ✅ (own only) | ✅ (own only) | ✅ (own only) | **Yes** |
| Track Project Progress & Submit Portfolio Links/Files | ❌ | ✅ (own only) | ✅ (own only) | ✅ (own only) | **Yes** |
| View Own Profile, Preferences, Notifications, Achievements | ❌ | ✅ (own only) | ✅ (own only) | ✅ (own only) | **Yes** |
| Export Own Data / Delete Own Account | ❌ | ✅ (own only) | ✅ (own only) | ✅ (own only) | **Yes** |
| Create & Edit Subjects, Lessons, Resources, Quizzes, Practice, Interviews, Projects | ❌ | ❌ | ✅ (`DRAFT` / `IN_REVIEW`) | ✅ (Any status) | **Yes** |
| Publish / Unpublish / Archive Content | ❌ | ❌ | ❌ *(Submit for review)* | ✅ | **Yes** |
| Soft-Delete / Hard-Delete Curriculum Items | ❌ | ❌ | ❌ | ✅ | **Yes** |
| Manage Achievement Definitions & Rules | ❌ | ❌ | ❌ | ✅ | **Yes** |
| View All Users & Individual Learner Progress | ❌ | ❌ | ❌ | ✅ | **Yes** |
| Change User Roles / Suspend Accounts / Reset Learner Progress | ❌ | ❌ | ❌ | ✅ | **Yes** |
| View Platform-Wide Analytics & Reports | ❌ | ❌ | ❌ (content stats optional) | ✅ | **Yes** |
| View Audit Logs & Manage System Settings | ❌ | ❌ | ❌ | ✅ | **Yes** |

---

## 3. Mandatory Server-Side Enforcement Rules

Frontend route guards and hidden UI buttons are convenience UX only. Every Route Handler **must** enforce the following on the server:

1. **Session-Derived Identity (`userId`):** Never accept `userId`, `authorId`, or `learnerId` from request bodies, headers, or query params for personal operations (`GET /api/progress`, `POST /api/bookmarks`, `POST /api/quiz-attempts/...`, etc.). Always read `session.user.id`.
2. **Ownership Checks (IDOR Prevention):** Endpoints taking an attempt/bookmark/submission ID (e.g., `GET /api/quiz-attempts/[attemptId]`, `DELETE /api/bookmarks/[id]`, `PATCH /api/notifications/[id]`) must filter by `WHERE id = :id AND userId = :sessionUserId` (returning `404` or `403` if owned by another user).
3. **Published-Content Filter:** All public/learner curriculum endpoints (`GET /api/subjects`, `GET /api/lessons/[slug]`, `GET /api/projects`, etc.) must enforce `status = 'PUBLISHED' AND deletedAt IS NULL`.
4. **Role Guard Middleware:** Every `/api/admin/**` route must call `requireRole(['ADMIN'])` (or `requireRole(['ADMIN', 'CONTENT_EDITOR'])` strictly on content authoring endpoints), returning `401 Unauthorized` when unauthenticated and `403 Forbidden` when role check fails.
5. **Privilege Escalation Prevention:** `POST /api/auth/register` and `PATCH /api/users/me` must ignore or reject any `role` or `status` field in the request body (`role` is always initialized to `LEARNER`). An Admin cannot accidentally demote or delete the last active `ADMIN` account.
6. **Server-Side Scoring & Validation:** Quiz grades, Practice Challenge correctness (`normalizeAnswer()`), Mock Interview scores, and Achievement unlocks are computed exclusively inside server services—never accepted from the client.
