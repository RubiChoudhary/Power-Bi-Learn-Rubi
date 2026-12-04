# 05 – Backend Architecture Design

## 1. Architecture Evaluation Against the Existing Project

The proposed stack—**Next.js App Router + Route Handlers + PostgreSQL + Prisma ORM + Zod + Service/Repository layers + Cookie Sessions + RBAC + Cloud Storage + Email Service**—is a strong fit for Learn Rubi, with four specific project-grounded caveats we must account for:

1. **Next.js 16 `cacheComponents: true` & `partialPrefetching: true` (`next.config.ts`):**
   - Route Handlers (`src/app/api/**/route.ts`) work normally and are always dynamic on mutations (`POST`/`PATCH`/`DELETE`), while `GET` Route Handlers and Server Components reading cookies (`cookies()`) or session state must be kept inside `<Suspense>` boundaries or explicit request-time paths so prerendering never fails (just as we already wrapped `usePathname()`, `useParams()`, and `useSearchParams()` in `<Suspense>`).
2. **Existing `progressService.ts` Abstraction:**
   - `src/services/progressService.ts` already isolates persistence behind `load()`, `save()`, and `reset()`. In Phase 2, it can stay as a guest fallback while an authenticated API client (`apiProgressService`) syncs with Route Handlers.
3. **Server-Side Scoring & Content Hiding:**
   - Currently `src/data/lessons/*.ts`, `practiceChallenges.ts`, and `interviewQuestions/*.ts` export answer keys (`correctIndex`, `acceptedAnswers`, `solutionCode`) directly to client components. Moving scoring to Route Handlers (`POST /api/quiz-attempts/[attemptId]/submit`, `POST /api/practice/[id]/submissions`, `POST /api/interviews/attempts/[id]/submit`) requires curriculum reads to pass through server-side DTO mappers that strip answer keys before sending questions to the browser.
4. **Limitations to Plan For:**
   - **Cold starts & DB connections:** In serverless deployments (e.g., Vercel), Prisma requires a singleton client (`globalThis`) plus connection pooling (e.g., PgBouncer / Prisma Accelerate / Neon pooler) to avoid exhausting PostgreSQL connections.
   - **SQL/Python live execution:** Evaluating Practice Zone code by `normalizeAnswer()` works cleanly in Next.js Route Handlers. If true live SQL/Python sandboxing is added later, do **not** run untrusted user Python/SQL inside Next.js API routes—offload to browser WebAssembly (`sql.js` / Pyodide) or an isolated sandbox worker.
   - **Long-running tasks:** Email sending and large CSV/analytics exports should not block HTTP responses on timeouts; use resilient async provider calls or background jobs if volume grows.

---

## 2. Layered Backend Architecture Diagram

```text
+------------------------------------------------------------------------------+
|                  FRONTEND (Next.js App Router + React 19 + Tailwind)         |
|  Pages (/, /library, /practice, /interviews, /projects, /achievements, /admin) |
|  State: LearningContext (Hydrated from API for logged-in users / local guest) |
+---------------------------------------+--------------------------------------+
                                        | HTTPS / JSON (HTTP-only Session Cookie)
                                        ▼
+------------------------------------------------------------------------------+
|                API / ROUTE HANDLERS (src/app/api/**/route.ts)                |
|  • Parses request & query params   • Maps domain errors -> HTTP 4xx / 5xx    |
|  • Calls Auth/RBAC + Zod           • Sets/clears HTTP-only session cookies   |
+------------------+----------------------------------+------------------------+
                   |                                  |
                   ▼                                  ▼
+----------------------------------+   +---------------------------------------+
|  AUTHENTICATION & AUTHORIZATION  |   |         VALIDATION LAYER (Zod)        |
|  • Verifies HTTP-only session    |   |  • Validates params, query, JSON body |
|  • Resolves userId from session  |   |  • Strips unknown fields              |
|  • Enforces Role (LEARNER/       |   |  • Enforces pagination & length caps  |
|    CONTENT_EDITOR/ADMIN)         |   |                                       |
+------------------+---------------+   +------------------+--------------------+
                   |                                      |
                   +------------------+-------------------+
                                      ▼
+------------------------------------------------------------------------------+
|               BUSINESS LOGIC / SERVICE LAYER (src/server/services/)          |
|  • AuthService          • ProgressService (streaks, localStorage migration)  |
|  • CurriculumService    • QuizService (server-side scoring & DTO stripping)  |
|  • PracticeService      • InterviewService (mock shuffle & grading)          |
|  • ProjectService       • AchievementService (rule evaluation & unlocking)   |
|  • NotificationService  • AdminAnalyticsService & AuditLogService            |
+-------+-------------------------+-------------------------+------------------+
        |                         |                         |
        ▼                         ▼                         ▼
+-------------------+   +-------------------+   +------------------------------+
|  EXTERNAL / INFRA |   | DATABASE ACCESS / |   |    LOGGING & MONITORING      |
|  INTEGRATIONS     |   | REPOSITORY LAYER  |   |  • Structured JSON logger    |
|  • Email Service  |   | (src/server/repos)|   |    (pino) with requestId     |
|    (Resend/SES/   |   |  • Prisma Client  |   |  • Error tracking (Sentry)   |
|    Postmark)      |   |    queries only   |   |  • AuditLog DB writes for    |
|  • Cloud Storage  |   |  • Transactions   |   |    admin/auth security events|
|    (S3/R2/Vercel  |   +---------+---------+   +------------------------------+
|    Blob) for      |             |
|    project files/ |             ▼
|    avatars        |   +-------------------+
+-------------------+   |    POSTGRESQL     |
                        |  (Primary Store)  |
                        +-------------------+
```

---

## 3. Layer Responsibilities

| Layer | Directory (Planned) | Responsibility | Strict Boundary Rule |
| :--- | :--- | :--- | :--- |
| **Frontend** | `src/app/`, `src/components/`, `src/context/` | UI rendering, optimistic UX, form state, guest fallback | Never receives unsubmitted quiz `correctIndex` or `acceptedAnswers`; never sends trusted `userId` for writes. |
| **Route Handlers** | `src/app/api/**/route.ts` | HTTP boundary: method routing, cookie handling, status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `429`) | No raw SQL/Prisma queries inside route files; delegates immediately after auth + Zod parsing. |
| **Auth & RBAC** | `src/server/auth/` | Session token hashing/lookup, CSRF origin check, role guard helpers (`requireAuth`, `requireRole`) | Always derives `actorUserId` from the verified server session cookie, never from request body/params. |
| **Validation** | `src/server/validators/` | Zod schemas per endpoint for params, query strings, and JSON payloads | Rejects malformed payloads early with structured field errors (`400 Bad Request`). |
| **Service Layer** | `src/server/services/` | Domain logic: quiz grading, `normalizeAnswer()` validation, streak updates, achievement evaluation, `localStorage` merge, transaction orchestration | Contains all business rules; throws typed `AppError` subclasses (`UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ValidationError`). |
| **Repository / Data Access** | `src/server/repositories/` | Encapsulated Prisma queries, `select`/`include` projections (stripping secrets), pagination, `$transaction` helpers | No HTTP concepts (`Request`/`Response`) inside repositories. |
| **Database** | `prisma/schema.prisma` + PostgreSQL | Persistent relational store with foreign keys, unique constraints, and indexes | Single source of truth for users, progress, attempts, and CMS content. |
| **External Integrations** | `src/server/integrations/` | **Email** (verification, password reset, optional streak/digest alerts), **Cloud Storage** (signed URL uploads for project screenshots/PBIX/avatars & downloadable datasets), **Logging/Monitoring** (structured logs + Sentry + `AuditLog` persistence). | Swappable behind small provider interfaces (`EmailProvider`, `StorageProvider`). |
