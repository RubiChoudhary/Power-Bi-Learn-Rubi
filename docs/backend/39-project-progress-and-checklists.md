# 39 — Project Progress & Checklist Synchronization

## 1. Endpoints

| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `POST /api/projects/[slug]/start` | Required (`CSRF`) | Starts (`IN_PROGRESS`, `startedAt = now`) or resumes a project (updates `lastAccessedAt` without ever downgrading `COMPLETED` status). |
| `GET /api/projects/[slug]/progress` | Required | Returns current `ProjectProgressDto` (`NOT_STARTED`, `IN_PROGRESS`, or `COMPLETED`, `completionPct`, `completedChecklistCount`, `totalChecklistCount`, `notes`, timestamps). |
| `PATCH /api/projects/[slug]/progress` | Required (`CSRF`) | Updates `completed` flag and/or `notes` (`UpdateProjectProgressSchema`, `.strict()`). |
| `GET /api/projects/[slug]/checklist` | Optional | Returns ordered `ProjectChecklistItemDto[]` (`CLEANING`, `DASHBOARD`, `PRESENTATION`) with per-user completion booleans when authenticated. |
| `PATCH /api/projects/[slug]/checklist/[itemId]` | Required (`CSRF`) | Toggles a checklist item (`ToggleChecklistItemSchema`: `{ completed: boolean }`) inside a transaction and recomputes overall project completion. |

---

## 2. Authoritative Server-Side Computation

- **Client Override Prevention:** `UpdateProjectProgressSchema` strictly rejects `completionPct`, `status`, or arbitrary keys (`.strict()`).
- **Checklist-Driven Percentage:** `computeCompletionPct(completedCount, totalItems)` computes `Math.round((completed / total) * 100)` bounded `[0, 100]`.
- **Automatic Transitions:** Checking all checklist items (`completionPct >= 100`) automatically sets `ProjectProgress.status = "COMPLETED"`, populates `completedAt`, and logs `LearningActivityType.PROJECT_COMPLETED` once (without duplicating events if already completed). Unchecking an item while `completionPct < 100` transitions `status` back to `IN_PROGRESS`.
- **Cross-Project Item Guard:** `toggleChecklistItem` verifies that `checklistItem.projectId === project.id`; cross-project item IDs fail with `404 NotFoundError`.

---

## 3. Frontend Integration

- **`src/app/projects/page.tsx`**: Fetches `/api/projects`, renders search, difficulty, and status filters (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED` for signed-in users), live completion progress bars, skeleton loading cards, and inline retry banner on network errors.
- **`src/app/projects/[slug]/page.tsx`**: Loads `/api/projects/[slug]`, persists Start/Resume via `POST /api/projects/[slug]/start`, syncs interactive checkboxes via `PATCH /api/projects/[slug]/checklist/[itemId]`, syncs project notes & completion toggle via `PATCH /api/projects/[slug]/progress`, downloads sample datasets via `/api/projects/[slug]/dataset`, and manages portfolio submissions.
- **`src/context/LearningContext.tsx`**: Hydrates `progress.completedProjects` from `/api/my-projects` on sign-in and persists `toggleProjectComplete` via `PATCH /api/projects/[slug]/progress`.
