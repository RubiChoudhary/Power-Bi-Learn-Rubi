import test from "node:test";
import assert from "node:assert/strict";
import {
  ApiClientError,
  apiClient,
  getApiErrorMessage,
  registerUnauthorizedHandler,
} from "../src/lib/apiClient";
import {
  DEFAULT_PROGRESS,
  buildMigrationPayload,
  mergeServerOverviewState,
  progressService,
  sanitizeLearnerProgress,
} from "../src/services/progressService";
import type { LearnerProgressOverviewDto } from "../src/types/learning";

function installMockLocalStorage() {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };

  (globalThis as unknown as { window?: { localStorage: typeof mockStorage } }).window =
    { localStorage: mockStorage };

  return {
    store,
    cleanup() {
      delete (globalThis as unknown as { window?: unknown }).window;
    },
  };
}

test("apiClient unwraps standard envelopes, flat auth JSON, and sends secure defaults", async () => {
  const originalFetch = globalThis.fetch;
  const captured: Array<{ url: string; init?: RequestInit }> = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    captured.push({ url, init });

    if (url.startsWith("/api/subjects")) {
      return new Response(
        JSON.stringify({
          success: true,
          data: [{ id: "sub_1", slug: "sql", title: "SQL" }],
          meta: { page: 1, total: 1 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (url === "/api/auth/session") {
      return new Response(
        JSON.stringify({
          authenticated: true,
          user: { id: "u_1", email: "ada@example.com", role: "LEARNER" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (url === "/api/bookmarks") {
      return new Response(
        JSON.stringify({
          success: true,
          data: { id: "bm_1" },
          message: "Bookmark added",
        }),
        { status: 201, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response("Not Found", { status: 404 });
  }) as typeof fetch;

  try {
    const envelope = await apiClient.getEnvelope<{ id: string; slug: string }[]>(
      "/api/subjects?limit=10"
    );
    assert.equal(envelope.data.length, 1);
    assert.equal(envelope.data[0].slug, "sql");
    assert.equal(envelope.meta?.total, 1);
    assert.equal(captured[0].init?.credentials, "include");
    assert.equal(captured[0].init?.cache, "no-store");

    const session = await apiClient.get<{
      authenticated: boolean;
      user: { id: string } | null;
    }>("/api/auth/session");
    assert.equal(session.authenticated, true);
    assert.equal(session.user?.id, "u_1");

    const bm = await apiClient.post<{ id: string }>("/api/bookmarks", {
      lessonId: "les_1",
    });
    assert.equal(bm.id, "bm_1");
    assert.equal(captured[2].init?.method, "POST");
    assert.equal(
      new Headers(captured[2].init?.headers).get("Content-Type"),
      "application/json"
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("apiClient normalizes validation errors, fires global 401 handler, and supports skipUnauthorizedHandler", async () => {
  const originalFetch = globalThis.fetch;
  let unauthorizedCount = 0;
  const unregister = registerUnauthorizedHandler(() => {
    unauthorizedCount += 1;
  });

  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url === "/api/auth/register") {
      return new Response(
        JSON.stringify({
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid input",
            details: { email: ["Email is already registered."] },
          },
        }),
        { status: 422, headers: { "Content-Type": "application/json" } }
      );
    }
    if (url === "/api/progress") {
      return new Response(
        JSON.stringify({
          success: false,
          error: { code: "UNAUTHORIZED", message: "Session expired" },
        }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }
    throw new TypeError("Failed to fetch");
  }) as typeof fetch;

  try {
    await assert.rejects(
      () => apiClient.post("/api/auth/register", { email: "bad" }),
      (err: unknown) => {
        assert.ok(err instanceof ApiClientError);
        assert.equal(err.status, 422);
        assert.equal(err.code, "VALIDATION_ERROR");
        assert.deepEqual(err.details?.email, ["Email is already registered."]);
        return true;
      }
    );

    await assert.rejects(
      () => apiClient.get("/api/progress"),
      (err: unknown) => err instanceof ApiClientError && err.isUnauthorized
    );
    assert.equal(unauthorizedCount, 1);

    await assert.rejects(
      () =>
        apiClient.get("/api/progress", {
          skipUnauthorizedHandler: true,
        }),
      (err: unknown) => err instanceof ApiClientError && err.isUnauthorized
    );
    assert.equal(unauthorizedCount, 1);

    await assert.rejects(
      () => apiClient.get("/api/unreachable"),
      (err: unknown) => {
        assert.ok(err instanceof ApiClientError);
        assert.equal(err.isNetworkError, true);
        assert.match(getApiErrorMessage(err), /Network error/i);
        return true;
      }
    );
  } finally {
    unregister();
    globalThis.fetch = originalFetch;
  }
});

test("progressService preserves backup on failed migration, enforces per-user markers, and sanitizes corrupt local data", () => {
  const ls = installMockLocalStorage();
  try {
    const dirty = sanitizeLearnerProgress({
      completedLessons: ["sql/select", "sql/select", 123 as unknown as string],
      inProgressLessons: ["excel/xlookup"],
      savedLessons: ["sql/select"],
      quizScores: {
        "sql/select": { score: 3, total: 4, passed: true },
        "bad-entry": null as unknown as {
          score: number;
          total: number;
          passed: boolean;
        },
      },
      lastVisitedKey: "excel/xlookup",
    });

    assert.deepEqual(dirty.completedLessons, ["sql/select"]);
    assert.equal(Object.keys(dirty.quizScores).length, 1);

    progressService.save(dirty);
    assert.equal(progressService.hasMeaningfulLocalProgress(dirty), true);

    progressService.backupLocalProgress(dirty);
    const backup1 = progressService.loadBackup();
    assert.ok(backup1);
    assert.deepEqual(backup1.progress.completedLessons, ["sql/select"]);

    // Existing backup must not be clobbered by subsequent empty/different states
    progressService.backupLocalProgress({
      ...DEFAULT_PROGRESS,
      completedLessons: ["dax/calculate"],
    });
    assert.deepEqual(
      progressService.loadBackup()?.progress.completedLessons,
      ["sql/select"]
    );

    const payload = buildMigrationPayload(dirty);
    assert.deepEqual(payload.completedLessons, ["sql/select"]);
    assert.equal(payload.lastVisitedKey, "excel/xlookup");

    // Per-user migration marker isolation
    assert.equal(progressService.hasCompletedMigration("user_a"), false);
    assert.equal(progressService.hasCompletedMigration("user_b"), false);

    progressService.markMigrationVerified("user_a");
    assert.equal(progressService.hasCompletedMigration("user_a"), true);
    assert.equal(progressService.hasCompletedMigration("user_b"), false);

    // Resetting active guest cache still leaves safety backup intact for recovery
    const resetState = progressService.reset();
    assert.deepEqual(resetState, DEFAULT_PROGRESS);
    assert.deepEqual(progressService.load(), DEFAULT_PROGRESS);
    assert.deepEqual(
      progressService.loadBackup()?.progress.completedLessons,
      ["sql/select"]
    );
  } finally {
    ls.cleanup();
  }
});

test("mergeServerOverviewState prevents cross-user and guest-to-signed-in data leakage", () => {
  const ls = installMockLocalStorage();
  try {
    // Guest accumulated local quiz score, challenge, and project before User A signs in
    progressService.save({
      ...DEFAULT_PROGRESS,
      completedLessons: ["fundamentals/what-is-data"],
      quizScores: { "sql/joins": { score: 5, total: 5, passed: true } },
      solvedChallenges: ["guest-challenge-1"],
      completedProjects: ["guest-project-1"],
      practicedInterviews: ["guest-iq-1"],
    });

    const userAOverview: LearnerProgressOverviewDto = {
      completedLessons: ["sql/select"],
      inProgressLessons: ["sql/where"],
      savedLessons: ["sql/select"],
      recentLessons: [
        { key: "sql/select", visitedAt: "2026-12-01T10:00:00.000Z" },
      ],
      lastVisitedKey: "sql/select",
      records: [],
      bookmarks: [],
      streak: {
        currentStreak: 3,
        longestStreak: 5,
        lastActiveDate: "2026-12-01",
        todayDate: "2026-12-01",
        activeToday: true,
        timezone: "UTC",
        totalActiveDays: 4,
      },
      summary: {
        completedCount: 1,
        inProgressCount: 1,
        bookmarkCount: 1,
        totalTimeSpentSeconds: 320,
      },
    };

    const userAState = mergeServerOverviewState(userAOverview, {
      quizScores: { "sql/select": { score: 4, total: 4, passed: true } },
      solvedChallenges: ["sql-basic-select"],
      completedProjects: ["sales-kpi-project"],
      practicedInterviews: ["iq-sql-1"],
    });

    // User A strictly sees User A server records — zero guest quizScores/challenges/projects leak
    assert.deepEqual(userAState.completedLessons, ["sql/select"]);
    assert.equal(userAState.quizScores["sql/joins"], undefined);
    assert.deepEqual(userAState.solvedChallenges, ["sql-basic-select"]);
    assert.deepEqual(userAState.completedProjects, ["sales-kpi-project"]);
    assert.deepEqual(userAState.practicedInterviews, ["iq-sql-1"]);

    // User A logs out and User B (brand new user) logs in on same browser
    const userBOverview: LearnerProgressOverviewDto = {
      completedLessons: [],
      inProgressLessons: [],
      savedLessons: [],
      recentLessons: [],
      lastVisitedKey: null,
      records: [],
      bookmarks: [],
      streak: {
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: null,
        todayDate: "2026-12-01",
        activeToday: false,
        timezone: "UTC",
        totalActiveDays: 0,
      },
      summary: {
        completedCount: 0,
        inProgressCount: 0,
        bookmarkCount: 0,
        totalTimeSpentSeconds: 0,
      },
    };

    const userBState = mergeServerOverviewState(userBOverview);
    assert.deepEqual(userBState.completedLessons, []);
    assert.deepEqual(userBState.quizScores, {});
    assert.deepEqual(userBState.solvedChallenges, []);
    assert.deepEqual(userBState.completedProjects, []);
    assert.deepEqual(userBState.practicedInterviews, []);
  } finally {
    ls.cleanup();
  }
});
