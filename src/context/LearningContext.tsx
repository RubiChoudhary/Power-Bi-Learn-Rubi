"use client";

import React, {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { LearnerProgress } from "@/utils/types";
import {
  DEFAULT_PROGRESS,
  ServerAssessmentExtras,
  buildMigrationPayload,
  mergeServerOverviewState,
  progressService,
} from "@/services/progressService";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { apiClient, getApiErrorMessage } from "@/lib/apiClient";
import type {
  LearnerProgressOverviewDto,
  LessonProgressRecordDto,
  StreakDto,
} from "@/types/learning";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";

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
  migrationFailed: boolean;
  streak: StreakDto | null;
  progressRecordsByKey: Record<string, LessonProgressRecordDto>;
  bookmarkIdByKey: Record<string, string>;
  achievementToasts: UnlockedAchievementNoticeDto[];
  engagementRefreshTick: number;
  dismissSyncNotice: () => void;
  dismissAchievementToast: (achievementId: string) => void;
  pushUnlockedAchievements: (items?: UnlockedAchievementNoticeDto[]) => void;
  bumpEngagementRefresh: () => void;
  refreshServerProgress: () => Promise<void>;
  retryMigration: () => Promise<void>;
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
  migrationFailed: false,
  streak: null,
  progressRecordsByKey: {},
  bookmarkIdByKey: {},
  achievementToasts: [],
  engagementRefreshTick: 0,
  dismissSyncNotice: () => {},
  dismissAchievementToast: () => {},
  pushUnlockedAchievements: () => {},
  bumpEngagementRefresh: () => {},
  refreshServerProgress: async () => {},
  retryMigration: async () => {},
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
  const { user, isLoading: authLoading } = useAuth();
  const toast = useToast();

  const [progress, setProgress] = useState<LearnerProgress>(DEFAULT_PROGRESS);
  const [ownerKey, setOwnerKey] = useState<string>("__init__");
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [migrationFailed, setMigrationFailed] = useState(false);
  const [streak, setStreak] = useState<StreakDto | null>(null);
  const [progressRecordsByKey, setProgressRecordsByKey] = useState<
    Record<string, LessonProgressRecordDto>
  >({});
  const [bookmarkIdByKey, setBookmarkIdByKey] = useState<
    Record<string, string>
  >({});
  const [achievementToasts, setAchievementToasts] = useState<
    UnlockedAchievementNoticeDto[]
  >([]);
  const [engagementRefreshTick, setEngagementRefreshTick] = useState(0);

  // Refs to deduplicate concurrent requests and isolate per-account memory
  const prevUserIdRef = useRef<string | null>(null);
  const inFlightVisitKeysRef = useRef<Set<string>>(new Set());
  const inFlightCompleteKeysRef = useRef<Set<string>>(new Set());
  const inFlightBookmarkKeysRef = useRef<Set<string>>(new Set());
  const inFlightProjectSlugsRef = useRef<Set<string>>(new Set());
  const inFlightInterviewIdsRef = useRef<Set<string>>(new Set());
  const shownAchievementToastIdsRef = useRef<Set<string>>(new Set());
  const inAppToastsEnabledRef = useRef(true);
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

  const clearTransientUserState = useCallback(() => {
    inFlightVisitKeysRef.current.clear();
    inFlightCompleteKeysRef.current.clear();
    inFlightBookmarkKeysRef.current.clear();
    inFlightProjectSlugsRef.current.clear();
    inFlightInterviewIdsRef.current.clear();
    shownAchievementToastIdsRef.current.clear();
    inAppToastsEnabledRef.current = true;
    setStreak(null);
    setProgressRecordsByKey({});
    setBookmarkIdByKey({});
    setAchievementToasts([]);
    setSyncNotice(null);
    setSyncError(null);
    setMigrationFailed(false);
  }, []);

  useEffect(() => {
    if (!user) {
      inAppToastsEnabledRef.current = true;
      shownAchievementToastIdsRef.current.clear();
      return;
    }

    const controller = new AbortController();
    apiClient
      .get<{ inAppToasts?: boolean }>("/api/notification-preferences", {
        signal: controller.signal,
      })
      .then((prefs) => {
        if (
          !controller.signal.aborted &&
          typeof prefs?.inAppToasts === "boolean"
        ) {
          inAppToastsEnabledRef.current = prefs.inAppToasts;
        }
      })
      .catch(() => {});

    return () => {
      controller.abort();
    };
  }, [user]);

  const bumpEngagementRefresh = useCallback(() => {
    setEngagementRefreshTick((t) => t + 1);
  }, []);

  const pushUnlockedAchievements = useCallback(
    (items?: UnlockedAchievementNoticeDto[]) => {
      if (!items || items.length === 0) return;
      setEngagementRefreshTick((t) => t + 1);
      if (!inAppToastsEnabledRef.current) return;
      const fresh = items.filter((item) => {
        if (shownAchievementToastIdsRef.current.has(item.id)) return false;
        shownAchievementToastIdsRef.current.add(item.id);
        return true;
      });
      if (fresh.length > 0) {
        setAchievementToasts((prev) => [...prev, ...fresh]);
        for (const ach of fresh) {
          toast.success(
            `${ach.criteriaText} (+${ach.points} pts) — Keep up the great work!`,
            `Achievement Unlocked: ${ach.title}`
          );
        }
      }
    },
    [toast]
  );

  const dismissAchievementToast = useCallback((achievementId: string) => {
    setAchievementToasts((prev) => prev.filter((a) => a.id !== achievementId));
  }, []);

  const applyServerOverview = useCallback(
    (overview: LearnerProgressOverviewDto, extras?: ServerAssessmentExtras) => {
      const { recordsMap, bookmarkMap } = buildServerStateMaps(overview);
      setProgressRecordsByKey(recordsMap);
      setBookmarkIdByKey(bookmarkMap);
      setStreak(overview.streak);
      setProgress(mergeServerOverviewState(overview, extras));
    },
    []
  );

  const fetchAssessmentExtras = useCallback(
    async (signal?: AbortSignal): Promise<ServerAssessmentExtras> => {
      const quizScores: Record<
        string,
        { score: number; total: number; passed: boolean }
      > = {};
      let solvedChallenges: string[] | undefined;
      let completedProjects: string[] | undefined;
      let practicedInterviews: string[] | undefined;

      try {
        const [quizAttempts, practiceList, myProjects, practicedQuestions] =
          await Promise.all([
            apiClient
              .get<
                {
                  subjectSlug: string;
                  lessonSlug: string;
                  score: number;
                  maxScore: number;
                  passed: boolean;
                }[]
              >("/api/quiz-attempts?limit=50", { signal })
              .catch(() => null),
            apiClient
              .get<{ slug: string; solvedByCurrentUser?: boolean }[]>(
                "/api/practice?limit=50",
                { signal }
              )
              .catch(() => null),
            apiClient
              .get<
                {
                  slug: string;
                  userProgress?: { status?: string } | null;
                }[]
              >("/api/my-projects", { signal })
              .catch(() => null),
            apiClient
              .get<{ slug: string; practiced?: boolean }[]>(
                "/api/interviews/questions?status=practiced&limit=50",
                { signal }
              )
              .catch(() => null),
          ]);

        if (Array.isArray(quizAttempts)) {
          for (const att of quizAttempts) {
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

        if (Array.isArray(practiceList)) {
          solvedChallenges = practiceList
            .filter((c) => c.solvedByCurrentUser)
            .map((c) => c.slug);
        }

        if (Array.isArray(myProjects)) {
          completedProjects = myProjects
            .filter((p) => p.userProgress?.status === "COMPLETED")
            .map((p) => p.slug);
        }

        if (Array.isArray(practicedQuestions)) {
          practicedInterviews = practicedQuestions
            .filter((q) => q.practiced !== false)
            .map((q) => q.slug);
        }
      } catch {
        // Non-blocking enrichment
      }

      return {
        quizScores,
        solvedChallenges,
        completedProjects,
        practicedInterviews,
      };
    },
    []
  );

  const fetchServerOverview = useCallback(
    async (signal?: AbortSignal): Promise<LearnerProgressOverviewDto> => {
      return apiClient.get<LearnerProgressOverviewDto>("/api/progress", {
        signal,
      });
    },
    []
  );

  const syncSignedInAccount = useCallback(
    async (userId: string, signal?: AbortSignal) => {
      setIsSyncing(true);
      setSyncError(null);
      setMigrationFailed(false);

      try {
        const local = progressService.load();
        const backup = progressService.loadBackup()?.progress;
        const candidateLocal = progressService.hasMeaningfulLocalProgress(local)
          ? local
          : backup && progressService.hasMeaningfulLocalProgress(backup)
          ? backup
          : null;

        if (candidateLocal && !progressService.hasCompletedMigration(userId)) {
          progressService.backupLocalProgress(candidateLocal);

          try {
            const migrateRes = await apiClient.post<{
              importedCompleted?: number;
              importedInProgress?: number;
              importedBookmarks?: number;
            }>("/api/progress/migrate-local", buildMigrationPayload(candidateLocal), {
              signal,
            });

            // Verify persisted server records before removing temporary local state
            const [verifiedOverview, extras] = await Promise.all([
              fetchServerOverview(signal),
              fetchAssessmentExtras(signal),
            ]);

            if (!signal?.aborted) {
              applyServerOverview(verifiedOverview, extras);
              progressService.markMigrationVerified(userId);
              progressService.reset();
              setMigrationFailed(false);
              bumpEngagementRefresh();

              const importedTotal =
                (migrateRes?.importedCompleted ?? 0) +
                (migrateRes?.importedInProgress ?? 0) +
                (migrateRes?.importedBookmarks ?? 0);
              if (importedTotal > 0) {
                setSyncNotice(
                  `Synced ${importedTotal} local progress item(s) into your account.`
                );
              }
              return;
            }
          } catch (migErr) {
            if (signal?.aborted) return;
            // Preserve localStorage & backup cleanly on failure so user can retry safely
            setMigrationFailed(true);
            setSyncError(
              `${getApiErrorMessage(
                migErr,
                "Could not migrate local progress to your account."
              )} Your local progress is safely preserved.`
            );
          }
        }

        const [overview, extras] = await Promise.all([
          fetchServerOverview(signal),
          fetchAssessmentExtras(signal),
        ]);
        if (!signal?.aborted) {
          applyServerOverview(overview, extras);
        }
      } catch (err) {
        if (!signal?.aborted) {
          setSyncError(
            getApiErrorMessage(err, "Could not sync progress with the server.")
          );
        }
      } finally {
        if (!signal?.aborted) {
          setIsSyncing(false);
          setIsHydrated(true);
        }
      }
    },
    [
      fetchServerOverview,
      fetchAssessmentExtras,
      applyServerOverview,
      bumpEngagementRefresh,
    ]
  );

  const refreshServerProgress = useCallback(async () => {
    if (!user) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const [overview, extras] = await Promise.all([
        fetchServerOverview(),
        fetchAssessmentExtras(),
      ]);
      applyServerOverview(overview, extras);
    } catch (err) {
      setSyncError(getApiErrorMessage(err, "Unable to sync progress."));
    } finally {
      setIsSyncing(false);
    }
  }, [user, fetchServerOverview, fetchAssessmentExtras, applyServerOverview]);

  const retryMigration = useCallback(async () => {
    if (!user) return;
    await syncSignedInAccount(user.id);
  }, [user, syncSignedInAccount]);

  const activeOwnerKey = user?.id ?? "__guest__";

  // Hydrate either from localStorage (guest) or PostgreSQL + verified migration (signed-in)
  useEffect(() => {
    if (authLoading) return;

    const controller = new AbortController();

    async function hydrateForActiveOwner() {
      // Yield one microtask so transient resets run outside synchronous effect body
      await Promise.resolve();
      if (controller.signal.aborted) return;

      const currentUserId = user?.id ?? null;
      if (prevUserIdRef.current !== currentUserId) {
        clearTransientUserState();
        prevUserIdRef.current = currentUserId;
        if (currentUserId) {
          setProgress(DEFAULT_PROGRESS);
        }
      }

      setOwnerKey(activeOwnerKey);

      if (!user) {
        const local = progressService.load();
        if (!controller.signal.aborted) {
          setProgress(local);
          setIsHydrated(true);
        }
        return;
      }

      await syncSignedInAccount(user.id, controller.signal);
    }

    void hydrateForActiveOwner();

    return () => {
      controller.abort();
    };
  }, [
    authLoading,
    user,
    activeOwnerKey,
    clearTransientUserState,
    syncSignedInAccount,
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

      // Optimistic client state only (signed-in persists via API, never guest localStorage)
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
      apiClient
        .post<{ record?: LessonProgressRecordDto }>(
          `/api/progress/${encodeURIComponent(resolvedLessonId)}`,
          {}
        )
        .then((data) => {
          if (data?.record) {
            const rec = data.record;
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
    [user, updateGuestLocal]
  );

  const updateReadingProgress = useCallback(
    async (
      lessonKey: string,
      lessonId: string,
      payload: UpdateReadingPayload
    ) => {
      if (!user || !lessonId) return;

      try {
        const data = await apiClient.patch<{
          record?: LessonProgressRecordDto;
        }>(`/api/progress/${encodeURIComponent(lessonId)}`, {
          ...payload,
          clientUpdatedAt: new Date().toISOString(),
        });

        if (data?.record) {
          const rec = data.record;
          setProgressRecordsByKey((prev) => ({
            ...prev,
            [rec.lessonKey]: rec,
          }));
        }
      } catch {
        // Non-blocking background reading-progress update
      }
    },
    [user]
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
        if (!progressRef.current.completedLessons.includes(lessonKey)) {
          toast.success(
            "Lesson completed! Your progress is saved in this browser.",
            "Well Done!"
          );
        }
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

      apiClient
        .patch<{
          record?: LessonProgressRecordDto;
          newlyUnlockedAchievements?: UnlockedAchievementNoticeDto[];
        }>(`/api/progress/${encodeURIComponent(resolvedLessonId)}`, {
          completed: nextCompleted,
        })
        .then((data) => {
          if (data?.record) {
            const rec = data.record;
            setProgressRecordsByKey((prev) => ({
              ...prev,
              [rec.lessonKey]: rec,
            }));
          }
          pushUnlockedAchievements(data?.newlyUnlockedAchievements);
          if (nextCompleted) {
            bumpEngagementRefresh();
            toast.success(
              "Lesson completed and saved to your account. Ready for the next one!",
              "Well Done!"
            );
          }
          setSyncNotice(
            nextCompleted
              ? "Lesson marked complete and saved."
              : "Lesson moved back to in progress."
          );
          void apiClient
            .get<StreakDto>("/api/streak")
            .then((s) => {
              if (s) setStreak(s);
            })
            .catch(() => {});
        })
        .catch((err) => {
          setProgress(snapshot);
          setSyncError(
            getApiErrorMessage(err, "Failed to save completion status.")
          );
        })
        .finally(() => {
          inFlightCompleteKeysRef.current.delete(resolvedLessonId);
        });
    },
    [
      user,
      updateGuestLocal,
      pushUnlockedAchievements,
      bumpEngagementRefresh,
      toast,
    ]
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
        ? apiClient.post<{ id?: string }>("/api/bookmarks", {
            lessonId: resolvedLessonId,
          })
        : apiClient.delete<unknown>(
            `/api/bookmarks/${encodeURIComponent(existingBookmarkId)}`
          );

      req
        .then((data) => {
          if (
            nextSaved &&
            data &&
            typeof data === "object" &&
            "id" in data &&
            typeof data.id === "string"
          ) {
            const newId = data.id;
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
        .catch((err) => {
          setProgress(snapshot);
          setSyncError(getApiErrorMessage(err, "Failed to update bookmark."));
        })
        .finally(() => {
          inFlightBookmarkKeysRef.current.delete(lessonKey);
        });
    },
    [user, updateGuestLocal, refreshServerProgress]
  );

  // Quiz/Practice endpoints persist directly from Lesson/Quiz/Practice UIs;
  // signed-in updates state in memory without writing to guest localStorage.
  const recordQuizScore = useCallback(
    (lessonKey: string, score: number, total: number) => {
      const updater = (prev: LearnerProgress): LearnerProgress => ({
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [lessonKey]: {
            score,
            total,
            passed: total > 0 && score / total >= 0.6,
          },
        },
      });
      if (!user) {
        updateGuestLocal(updater);
      } else {
        setProgress(updater);
      }
    },
    [user, updateGuestLocal]
  );

  const markChallengeSolved = useCallback(
    (challengeId: string) => {
      const updater = (prev: LearnerProgress): LearnerProgress => {
        if (prev.solvedChallenges.includes(challengeId)) return prev;
        return {
          ...prev,
          solvedChallenges: [...prev.solvedChallenges, challengeId],
        };
      };
      if (!user) {
        updateGuestLocal(updater);
      } else {
        setProgress(updater);
      }
    },
    [user, updateGuestLocal]
  );

  const toggleProjectComplete = useCallback(
    (slug: string) => {
      if (!user) {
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
        return;
      }

      if (inFlightProjectSlugsRef.current.has(slug)) return;
      const snapshot = progressRef.current;
      const wasCompleted = snapshot.completedProjects.includes(slug);
      const nextCompleted = !wasCompleted;

      setProgress((prev) => ({
        ...prev,
        completedProjects: nextCompleted
          ? Array.from(new Set([...prev.completedProjects, slug]))
          : prev.completedProjects.filter((s) => s !== slug),
      }));

      inFlightProjectSlugsRef.current.add(slug);
      setSyncError(null);

      apiClient
        .patch<{ newlyUnlockedAchievements?: UnlockedAchievementNoticeDto[] }>(
          `/api/projects/${encodeURIComponent(slug)}/progress`,
          { completed: nextCompleted }
        )
        .then((data) => {
          pushUnlockedAchievements(data?.newlyUnlockedAchievements);
          if (nextCompleted) {
            bumpEngagementRefresh();
            toast.success(
              "Lesson completed and saved to your account. Ready for the next one!",
              "Well Done!"
            );
          }
          setSyncNotice(
            nextCompleted
              ? "Project marked as completed."
              : "Project marked in progress."
          );
        })
        .catch((err) => {
          setProgress(snapshot);
          setSyncError(
            getApiErrorMessage(err, "Failed to update project status.")
          );
        })
        .finally(() => {
          inFlightProjectSlugsRef.current.delete(slug);
        });
    },
    [
      user,
      updateGuestLocal,
      pushUnlockedAchievements,
      bumpEngagementRefresh,
      toast,
    ]
  );

  const toggleInterviewPracticed = useCallback(
    (questionId: string) => {
      if (!user) {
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
        return;
      }

      if (inFlightInterviewIdsRef.current.has(questionId)) return;
      const snapshot = progressRef.current;
      const current = snapshot.practicedInterviews || [];
      const wasPracticed = current.includes(questionId);
      const nextPracticed = !wasPracticed;

      setProgress((prev) => {
        const cur = prev.practicedInterviews || [];
        return {
          ...prev,
          practicedInterviews: nextPracticed
            ? Array.from(new Set([...cur, questionId]))
            : cur.filter((id) => id !== questionId),
        };
      });

      inFlightInterviewIdsRef.current.add(questionId);
      setSyncError(null);

      apiClient
        .post<{ newlyUnlockedAchievements?: UnlockedAchievementNoticeDto[] }>(
          `/api/interviews/questions/${encodeURIComponent(questionId)}/practice`,
          { practiced: nextPracticed }
        )
        .then((data) => {
          pushUnlockedAchievements(data?.newlyUnlockedAchievements);
        })
        .catch((err) => {
          setProgress(snapshot);
          setSyncError(
            getApiErrorMessage(err, "Failed to update practiced status.")
          );
        })
        .finally(() => {
          inFlightInterviewIdsRef.current.delete(questionId);
        });
    },
    [user, updateGuestLocal, pushUnlockedAchievements]
  );

  const resetProgress = useCallback(() => {
    const fresh = progressService.reset();
    setProgress(fresh);
  }, []);

  const isCurrentOwner = ownerKey === activeOwnerKey;

  return (
    <LearningContext.Provider
      value={{
        progress: isCurrentOwner ? progress : DEFAULT_PROGRESS,
        isHydrated: isCurrentOwner && isHydrated,
        isSyncing,
        syncError: isCurrentOwner ? syncError : null,
        syncNotice: isCurrentOwner ? syncNotice : null,
        migrationFailed: isCurrentOwner ? migrationFailed : false,
        streak: user && isCurrentOwner ? streak : null,
        progressRecordsByKey: user && isCurrentOwner ? progressRecordsByKey : {},
        bookmarkIdByKey: user && isCurrentOwner ? bookmarkIdByKey : {},
        achievementToasts: user && isCurrentOwner ? achievementToasts : [],
        engagementRefreshTick,
        dismissSyncNotice,
        dismissAchievementToast,
        pushUnlockedAchievements,
        bumpEngagementRefresh,
        refreshServerProgress,
        retryMigration,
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
