# Phase 10: Centralized API Client & Data Flow

**Module:** `src/lib/apiClient.ts`

## 1. Design Goals

- Eliminate duplicated raw `fetch(...)`, status checking, and error-parsing boilerplate across client contexts, components, and pages.
- Always transmit same-origin `HttpOnly` session cookies (`credentials: "include"`) and bypass stale browser caches (`cache: "no-store"`) on authenticated or stateful requests.
- Enforce request timeouts (`15s` default via `AbortController`) with safe forwarding of React cleanup `AbortSignal`s.
- Support both Learn Rubi response conventions transparently:
  1. Standard backend envelope (`{ success: true, data, meta?, message? }` / `{ success: false, error: { code, message, details? } }`).
  2. Flat JSON payloads returned by `/api/auth/*` endpoints (`{ authenticated, user }`, `{ user, message }`, etc.).
- Store **zero** passwords, tokens, or secrets in client JavaScript state or `localStorage`.

---

## 2. Public API (`src/lib/apiClient.ts`)

| Export | Purpose |
|---|---|
| `apiClient.get<T>(url, options?)` | Unwraps and returns `T` for GET requests |
| `apiClient.getEnvelope<T, M>(url, options?)` | Returns `{ data, meta, message, status }` when pagination/metadata is needed |
| `apiClient.post<T>(url, body?, options?)` | JSON-serializes `body` and returns `T` |
| `apiClient.postEnvelope<T, M>(url, body?, options?)` | Returns `{ data, meta, message, status }` for POST mutations returning metadata |
| `apiClient.put / patch / delete` | Consistent mutation helpers |
| `ApiClientError` | Structured error with `status`, `code`, `details`, `isUnauthorized`, `isForbidden`, `isNetworkError`, `isTimeout` |
| `registerUnauthorizedHandler(fn)` | Global `401` hook registered by `AuthProvider` to immediately clear stale client session state when a session expires mid-navigation |
| `getApiErrorMessage(err, fallback)` | Safe user-facing error extractor |

---

## 3. Data Flow Architecture

```
React Page / Context / Component
        │
        ▼
   apiClient (src/lib/apiClient.ts)
     ├─ Adds credentials: "include", cache: "no-store", Content-Type: application/json
     ├─ Enforces timeout & AbortSignal cleanup
     ├─ Parses response envelope or flat auth response
     └─ On 401 -> notifies AuthProvider (registerUnauthorizedHandler) -> clears user state
        │
        ▼
Next.js Route Handlers (/api/*) -> Server Guards / CSRF / Services -> PostgreSQL (Prisma)
```
