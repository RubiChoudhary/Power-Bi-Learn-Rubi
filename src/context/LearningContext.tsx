"use client";

import React, {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { LearnerProgress } from "@/utils/types";
import { DEFAULT_PROGRESS, progressService } from "@/services/progressService";
import { useAuth } from "@/context/AuthContext";
import type {
  LearnerProgressOverviewDto,
  LessonProgressRecordDto,
  StreakDto,
} from "@/types/learning";

interface UpdateReadingPayload {
  readingProgressPct?: number;
  lastSectionKey?: string;
  activeHeartbeat?: boolean;
}

interface LearningContextValue {
  progress: LearnerProgress;
  isHydrated: boolean;
  isSyncing: boolean;
  syncError: string | null;
  syncNotice: string | null;
  streak: StreakDto | null;
  progressRecordsByKey: Record<string, LessonProgressRecordDto>;
  bookmarkIdByKey: Record<string, string>;
  dismissSyncNotice: () => void;
  refreshServerProgress: () => Promise<void>;
  markVisited: (lessonKey: string, lessonId?: string) => void;
  updateReadingProgress: (
    lessonKey: string,
    lessonId: string,
    payload: UpdateReadingPayload
  ) => Promise<void>;
  toggleComplete: (lessonKey: string, lessonId?: string) => void;
  toggleSaved: (lessonKey: string, lessonId?: string) => void;
  recordQuizScore: (lessonKey: string, score: number, total: number) => void;
  markChallengeSolved: (challengeId: string) => void;
  toggleProjectComplete: (slug: string) => void;
  toggleInterviewPracticed: (questionId: string) => void;
  resetProgress: () => void;
}

export const LearningContext = createContext<LearningContextValue>({
  progress: DEFAULT_PROGRESS,
  isHydrated: false,
  isSyncing: false,
  syncError: null,
  syncNotice: null,
  streak: null,
  progressRecordsByKey: {},
  bookmarkIdByKey: {},
  dismissSyncNotice: () => {},
  refreshServerProgress: async () => {},
  markVisited: () => {},
  updateReadingProgress: async () => {},
  toggleComplete: () => {},
  toggleSaved: () => {},
  recordQuizScore: () => {},
  markChallengeSolved: () => {},
  toggleProjectComplete: () => {},
  toggleInterviewPracticed: () => {},
  resetProgress: () => {},
});

function buildServerStateMaps(overview: LearnerProgressOverviewDto) {
  const recordsMap: Record<string, LessonProgressRecordDto> = {};
  for (const r of overview.records) {
    recordsMap[r.lessonKey] = r;
  }

  const bookmarkMap: Record<string, string> = {};
  for (const b of overview.bookmarks) {
    bookmarkMap[b.lessonKey] = b.id;
  }

  return { recordsMap, bookmarkMap };
}

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading, refreshSession } = useAuth();

  const [progress, setProgress] = useState<LearnerProgress>(DEFAULT_PROGRESS);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [streak, setStreak] = useState<StreakDto | null>(null);
  const [progressRecordsByKey, setProgressRecordsByKey] = useState<
    Record<string, LessonProgressRecordDto>
  >({});
  const [bookmarkIdByKey, setBookmarkIdByKey] = useState<
    Record<string, string>
  >({});

  // Refs to deduplicate concurrent requests
  const inFlightVisitKeysRef = useRef<Set<string>>(new Set());
  const inFlightCompleteKeysRef = useRef<Set<string>>(new Set());
  const inFlightBookmarkKeysRef = useRef<Set<string>>(new Set());
  const progressRef = useRef<LearnerProgress>(progress);
  const bookmarkIdMapRef = useRef<Record<string, string>>(bookmarkIdByKey);
  const recordsMapRef = useRef<Record<string, LessonProgressRecordDto>>(
    progressRecordsByKey
  );

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    bookmarkIdMapRef.current = bookmarkIdByKey;
  }, [bookmarkIdByKey]);

  useEffect(() => {
    recordsMapRef.current = progressRecordsByKey;
  }, [progressRecordsByKey]);

  const applyServerOverview = useCallback(
    (
      overview: LearnerProgressOverviewDto,
      extras?: {
        quizScores?: Record<
          string,
          { score: number; total: number; passed: boolean }
        >;
        solvedChallenges?: string[];
      }
    ) => {
      const localStored = progressService.load();
      const { recordsMap, bookmarkMap } = buildServerStateMaps(overview);
      setProgressRecordsByKey(recordsMap);
      setBookmarkIdByKey(bookmarkMap);
      setStreak(overview.streak);
      setProgress({
        ...localStored,
        completedLessons: overview.completedLessons,
        inProgressLessons: overview.inProgressLessons,
        savedLessons: overview.savedLessons,
        recentLessons: overview.recentLessons,
        lastVisitedKey: overview.lastVisitedKey,
        ...(extras?.quizScores ? { quizScores: extras.quizScores } : {}),
        ...(extras?.solvedChallenges
          ? { solvedChallenges: extras.solvedChallenges }
          : {}),
      });
    },
    []
  );

  const fetchAssessmentExtras = useCallback(async () => {
    const quizScores: Record<
      string,
      { score: number; total: number; passed: boolean }
    > = {};
    let solvedChallenges: string[] | undefined;

    try {
      const [quizRes, pracRes] = await Promise.all([
        fetch("/api/quiz-attempts?limit=50", {
          credentials: "include",
          cache: "no-store",
        }),
        fetch("/api/practice?limit=50", {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      if (quizRes.ok) {
        const qJson = await quizRes.json();
        if (qJson.success && Array.isArray(qJson.data)) {
          for (const att of qJson.data as {
            subjectSlug: string;
            lessonSlug: string;
            score: number;
            maxScore: number;
            passed: boolean;
          }[]) {
            const k = `${att.subjectSlug}/${att.lessonSlug}`;
            const existing = quizScores[k];
            if (!existing || att.score > existing.score) {
              quizScores[k] = {
                score: att.score,
                total: att.maxScore,
                passed: att.passed,
              };
            }
          }
        }
      }

      if (pracRes.ok) {
        const pJson = await pracRes.json();
        if (pJson.success && Array.isArray(pJson.data)) {
          solvedChallenges = (
            pJson.data as { slug: string; solvedByCurrentUser?: boolean }[]
          )
            .filter((c) => c.solvedByCurrentUser)
            .map((c) => c.slug);
        }
      }
    } catch {
      // Non-blocking enrichment
    }

    return { quizScores, solvedChallenges };
  }, []);

  const fetchServerOverview = useCallback(async (): Promise<
    LearnerProgressOverviewDto | null
  > => {
    const res = await fetch("/api/progress", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (res.status === 401) {
      await refreshSession();
      return null;
    }

    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json?.error?.message || "Failed to load cloud progress.");
    }

    return json.data as LearnerProgressOverviewDto;
  }, [refreshSession]);

  const refreshServerProgress = useCallback(async () => {
    if (!user) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const overview = await fetchServerOverview();
      if (overview) {
        applyServerOverview(overview);
      }
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : "Unable to sync progress."
      );
    } finally {
      setIsSyncing(false);
    }
  }, [user, fetchServerOverview, applyServerOverview]);

  // Hydrate either from localStorage (guest) or PostgreSQL + one-time safe migration (signed-in)
  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    async function hydrate() {
      if (!user) {
        const local = progressService.load();
        if (!cancelled) {
          setProgress(local);
          setStreak(null);
          setProgressRecordsByKey({});
          setBookmarkIdByKey({});
          setSyncError(null);
          setIsHydrated(true);
        }
        return;
      }

      if (!cancelled) {
        setIsSyncing(true);
        setSyncError(null);
      }

      try {
        const local = progressService.load();

        // Check if browser has un-migrated local progress for this user
        if (
          progressService.hasMeaningfulLocalProgress(local) &&
          !progressService.hasCompletedMigration(user.id)
        ) {
          progressService.backupLocalProgress(local);

          const migrateRes = await fetch("/api/progress/migrate-local", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              completedLessons: local.completedLessons,
              inProgressLessons: local.inProgressLessons,
              savedLessons: local.savedLessons,
              recentLessons: local.recentLessons,
              lastVisitedKey: local.lastVisitedKey,
            }),
          });

          if (migrateRes.status === 401) {
            await refreshSession();
            return;
          }

          if (migrateRes.ok) {
            const migrateJson = await migrateRes.json();
            const verifiedOverview = await fetchServerOverview();
            if (!cancelled && verifiedOverview) {
              applyServerOverview(verifiedOverview);
              progressService.markMigrationVerified(user.id);
              const d = migrateJson?.data;
              const importedTotal =
                (d?.importedCompleted ?? 0) +
                (d?.importedInProgress ?? 0) +
                (d?.importedBookmarks ?? 0);
              if (importedTotal > 0) {
                setSyncNotice(
                  `Synced ${importedTotal} local progress item(s) into your account.`
                );
              }
              return;
            }
          }
        }

        const [overview, extras] = await Promise.all([
          fetchServerOverview(),
          fetchAssessmentExtras(),
        ]);
        if (!cancelled && overview) {
          applyServerOverview(overview, extras);
        }
      } catch (err) {
        if (!cancelled) {
          setSyncError(
            err instanceof Error
              ? err.message
              : "Could not sync progress with the server."
          );
          setProgress(progressService.load());
        }
      } finally {
        if (!cancelled) {
          setIsSyncing(false);
          setIsHydrated(true);
        }
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [
    authLoading,
    user,
    fetchServerOverview,
    fetchAssessmentExtras,
    applyServerOverview,
    refreshSession,
  ]);

  const updateGuestLocal = useCallback(
    (updater: (prev: LearnerProgress) => LearnerProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        progressService.save(next);
        return next;
      });
    },
    []
  );

  const dismissSyncNotice = useCallback(() => {
    setSyncNotice(null);
    setSyncError(null);
  }, []);

  const markVisited = useCallback(
    (lessonKey: string, lessonId?: string) => {
      const applyLocalVisit = (prev: LearnerProgress): LearnerProgress => {
        const filteredRecent = prev.recentLessons.filter(
          (item) => item.key !== lessonKey
        );
        const recentLessons = [
          { key: lessonKey, visitedAt: new Date().toISOString() },
          ...filteredRecent,
        ].slice(0, 12);
        const isCompleted = prev.completedLessons.includes(lessonKey);
        const inProgressLessons =
          isCompleted || prev.inProgressLessons.includes(lessonKey)
            ? prev.inProgressLessons
            : [lessonKey, ...prev.inProgressLessons];
        return {
          ...prev,
          lastVisitedKey: lessonKey,
          recentLessons,
          inProgressLessons,
        };
      };

      if (!user) {
        updateGuestLocal(applyLocalVisit);
        return;
      }

      // Optimistic client update
      setProgress(applyLocalVisit);

      const resolvedLessonId =
        lessonId ?? recordsMapRef.current[lessonKey]?.lessonId;
      if (
        !resolvedLessonId ||
        inFlightVisitKeysRef.current.has(resolvedLessonId)
      ) {
        return;
      }

      inFlightVisitKeysRef.current.add(resolvedLessonId);
      fetch(`/api/progress/${encodeURIComponent(resolvedLessonId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({}),
      })
        .then(async (res) => {
          if (res.status === 401) {
            await refreshSession();
            return;
          }
          const json = await res.json();
          if (res.ok && json.success && json.data?.record) {
            const rec = json.data.record as LessonProgressRecordDto;
            setProgressRecordsByKey((prev) => ({
              ...prev,
              [rec.lessonKey]: rec,
            }));
          }
        })
        .catch(() => {
          // Non-blocking on initial visit
        })
        .finally(() => {
          inFlightVisitKeysRef.current.delete(resolvedLessonId);
        });
    },
    [user, updateGuestLocal, refreshSession]
  );

  const updateReadingProgress = useCallback(
    async (
      lessonKey: string,
      lessonId: string,
      payload: UpdateReadingPayload
    ) => {
      if (!user || !lessonId) return;

      try {
        const res = await fetch(
          `/api/progress/${encodeURIComponent(lessonId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              ...payload,
              clientUpdatedAt: new Date().toISOString(),
            }),
          }
        );

        if (res.status === 401) {
          await refreshSession();
          return;
        }

        const json = await res.json();
        if (res.ok && json.success && json.data?.record) {
          const rec = json.data.record as LessonProgressRecordDto;
          setProgressRecordsByKey((prev) => ({
            ...prev,
            [rec.lessonKey]: rec,
          }));
        }
      } catch {
        // Silent fallback on background reading-progress ping
      }
    },
    [user, refreshSession]
  );

  const toggleComplete = useCallback(
    (lessonKey: string, lessonId?: string) => {
      if (!user) {
        updateGuestLocal((prev) => {
          const exists = prev.completedLessons.includes(lessonKey);
          const completedLessons = exists
            ? prev.completedLessons.filter((k) => k !== lessonKey)
            : [...prev.completedLessons, lessonKey];
          const inProgressLessons = exists
            ? prev.inProgressLessons
            : prev.inProgressLessons.filter((k) => k !== lessonKey);
          return {
            ...prev,
            completedLessons,
            inProgressLessons,
          };
        });
        return;
      }

      const resolvedLessonId =
        lessonId ?? recordsMapRef.current[lessonKey]?.lessonId;
      if (!resolvedLessonId) return;
      if (inFlightCompleteKeysRef.current.has(resolvedLessonId)) return;

      const snapshot = progressRef.current;
      const wasCompleted = snapshot.completedLessons.includes(lessonKey);
      const nextCompleted = !wasCompleted;

      setProgress((prev) => ({
        ...prev,
        completedLessons: nextCompleted
          ? Array.from(new Set([...prev.completedLessons, lessonKey]))
          : prev.completedLessons.filter((k) => k !== lessonKey),
        inProgressLessons: nextCompleted
          ? prev.inProgressLessons.filter((k) => k !== lessonKey)
          : Array.from(new Set([lessonKey, ...prev.inProgressLessons])),
      }));

      inFlightCompleteKeysRef.current.add(resolvedLessonId);
      setSyncError(null);

      fetch(`/api/progress/${encodeURIComponent(resolvedLessonId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ completed: nextCompleted }),
      })
        .then(async (res) => {
          if (res.status === 401) {
            setProgress(snapshot);
            setSyncError("Your session expired. Please sign in again.");
            await refreshSession();
            return;
          }
          const json = await res.json();
          if (!res.ok || !json.success) {
            setProgress(snapshot);
            setSyncError(
              json?.error?.message || "Failed to save completion status."
            );
            return;
          }
          const rec = json.data?.record as LessonProgressRecordDto | undefined;
          if (rec) {
            setProgressRecordsByKey((prev) => ({
              ...prev,
              [rec.lessonKey]: rec,
            }));
          }
          setSyncNotice(
            nextCompleted
              ? "Lesson marked complete and saved."
              : "Lesson moved back to in progress."
          );
          // Refresh streak smoothly after completion
          void fetch("/api/streak", { credentials: "include" })
            .then((r) => (r.ok ? r.json() : null))
            .then((s) => {
              if (s?.success && s.data) setStreak(s.data as StreakDto);
            })
            .catch(() => {});
        })
        .catch(() => {
          setProgress(snapshot);
          setSyncError("Network error while saving completion status.");
        })
        .finally(() => {
          inFlightCompleteKeysRef.current.delete(resolvedLessonId);
        });
    },
    [user, updateGuestLocal, refreshSession]
  );

  const toggleSaved = useCallback(
    (lessonKey: string, lessonId?: string) => {
      if (!user) {
        updateGuestLocal((prev) => {
          const exists = prev.savedLessons.includes(lessonKey);
          const savedLessons = exists
            ? prev.savedLessons.filter((k) => k !== lessonKey)
            : [...prev.savedLessons, lessonKey];
          return {
            ...prev,
            savedLessons,
          };
        });
        return;
      }

      const resolvedLessonId =
        lessonId ?? recordsMapRef.current[lessonKey]?.lessonId;
      const existingBookmarkId = bookmarkIdMapRef.current[lessonKey];
      const wasSaved = progressRef.current.savedLessons.includes(lessonKey);

      if (wasSaved && !existingBookmarkId) {
        void refreshServerProgress();
        return;
      }
      if (!wasSaved && !resolvedLessonId) return;
      if (inFlightBookmarkKeysRef.current.has(lessonKey)) return;

      const snapshot = progressRef.current;
      const nextSaved = !wasSaved;

      setProgress((prev) => ({
        ...prev,
        savedLessons: nextSaved
          ? Array.from(new Set([...prev.savedLessons, lessonKey]))
          : prev.savedLessons.filter((k) => k !== lessonKey),
      }));

      inFlightBookmarkKeysRef.current.add(lessonKey);
      setSyncError(null);

      const req = nextSaved
        ? fetch("/api/bookmarks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ lessonId: resolvedLessonId }),
          })
        : fetch(`/api/bookmarks/${encodeURIComponent(existingBookmarkId)}`, {
            method: "DELETE",
            credentials: "include",
          });

      req
        .then(async (res) => {
          if (res.status === 401) {
            setProgress(snapshot);
            setSyncError("Your session expired. Please sign in again.");
            await refreshSession();
            return;
          }
          const json = await res.json();
          if (!res.ok || !json.success) {
            setProgress(snapshot);
            setSyncError(json?.error?.message || "Failed to update bookmark.");
            return;
          }
          if (nextSaved && json.data?.id) {
            const newId = json.data.id as string;
            setBookmarkIdByKey((prev) => ({ ...prev, [lessonKey]: newId }));
            setSyncNotice("Added to bookmarks.");
          } else {
            setBookmarkIdByKey((prev) => {
              const next = { ...prev };
              delete next[lessonKey];
              return next;
            });
            setSyncNotice("Removed from bookmarks.");
          }
        })
        .catch(() => {
          setProgress(snapshot);
          setSyncError("Network error while updating bookmark.");
        })
        .finally(() => {
          inFlightBookmarkKeysRef.current.delete(lessonKey);
        });
    },
    [user, updateGuestLocal, refreshSession, refreshServerProgress]
  );

  // Kept locally in Phase 5 until Phase 6–8 implement Quiz/Practice/Project/Interview DB APIs
  const recordQuizScore = useCallback(
    (lessonKey: string, score: number, total: number) => {
      updateGuestLocal((prev) => ({
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [lessonKey]: {
            score,
            total,
            passed: total > 0 && score / total >= 0.6,
          },
        },
      }));
    },
    [updateGuestLocal]
  );

  const markChallengeSolved = useCallback(
    (challengeId: string) => {
      updateGuestLocal((prev) => {
        if (prev.solvedChallenges.includes(challengeId)) return prev;
        return {
          ...prev,
          solvedChallenges: [...prev.solvedChallenges, challengeId],
        };
      });
    },
    [updateGuestLocal]
  );

  const toggleProjectComplete = useCallback(
    (slug: string) => {
      updateGuestLocal((prev) => {
        const exists = prev.completedProjects.includes(slug);
        const completedProjects = exists
          ? prev.completedProjects.filter((s) => s !== slug)
          : [...prev.completedProjects, slug];
        return {
          ...prev,
          completedProjects,
        };
      });
    },
    [updateGuestLocal]
  );

  const toggleInterviewPracticed = useCallback(
    (questionId: string) => {
      updateGuestLocal((prev) => {
        const current = prev.practicedInterviews || [];
        const exists = current.includes(questionId);
        const practicedInterviews = exists
          ? current.filter((id) => id !== questionId)
          : [...current, questionId];
        return {
          ...prev,
          practicedInterviews,
        };
      });
    },
    [updateGuestLocal]
  );

  const resetProgress = useCallback(() => {
    const fresh = progressService.reset();
    setProgress(fresh);
  }, []);

  return (
    <LearningContext.Provider
      value={{
        progress,
        isHydrated,
        isSyncing,
        syncError,
        syncNotice,
        streak,
        progressRecordsByKey,
        bookmarkIdByKey,
        dismissSyncNotice,
        refreshServerProgress,
        markVisited,
        updateReadingProgress,
        toggleComplete,
        toggleSaved,
        recordQuizScore,
        markChallengeSolved,
        toggleProjectComplete,
        toggleInterviewPracticed,
        resetProgress,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}
