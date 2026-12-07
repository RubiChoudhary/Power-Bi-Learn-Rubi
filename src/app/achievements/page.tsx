"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useStudyTrack } from "@/context/StudyTrackContext";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { RoleCertificateCard } from "@/components/achievements/RoleCertificateCard";
import { apiClient, getApiErrorMessage } from "@/lib/apiClient";
import { ALL_LESSONS, getLessonBySlug } from "@/data/lessons";
import { ACHIEVEMENTS } from "@/data/factsAndAchievements";
import { parseLessonKey } from "@/utils/formatters";
import { IconAward, IconBookmark, IconCheck } from "@/components/common/Icons";
import type { MyAchievementsSummaryDto } from "@/types/engagement";
import type { DashboardStatsDto } from "@/types/learning";

function AchievementsContent() {
  const searchParams = useSearchParams();
  const highlightedSlug = searchParams.get("highlight");
  const { user } = useAuth();
  const { studyTrack } = useStudyTrack();
  const { progress, resetProgress } = useLearningProgress();

  const [serverState, setServerState] = useState<{
    userId: string;
    summary: MyAchievementsSummaryDto | null;
    stats: DashboardStatsDto | null;
    error: string | null;
    resolvedTick: number;
  } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!user) return;

    const controller = new AbortController();
    const targetUserId = user.id;

    Promise.all([
      apiClient.get<MyAchievementsSummaryDto>(
        "/api/achievements/my-achievements",
        { signal: controller.signal }
      ),
      apiClient
        .get<DashboardStatsDto>("/api/dashboard/stats", {
          signal: controller.signal,
        })
        .catch(() => null),
    ])
      .then(([achData, statsData]) => {
        if (controller.signal.aborted) return;
        setServerState({
          userId: targetUserId,
          summary: achData,
          stats: statsData,
          error: null,
          resolvedTick: reloadTick,
        });
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setServerState({
            userId: targetUserId,
            summary: null,
            stats: null,
            error: getApiErrorMessage(err, "Unable to load achievements."),
            resolvedTick: reloadTick,
          });
        }
      });

    return () => {
      controller.abort();
    };
  }, [user, reloadTick]);

  const activeForUser =
    user && serverState?.userId === user.id ? serverState : null;
  const serverSummary = activeForUser?.summary ?? null;
  const serverStats = activeForUser?.stats ?? null;
  const error = activeForUser?.error ?? null;
  const loading =
    Boolean(user) &&
    (activeForUser === null || activeForUser.resolvedTick !== reloadTick);

  // Guest fallback computation
  const guestCompletedCount = progress.completedLessons.length;
  const quizEntries = Object.entries(progress.quizScores);
  const guestQuizzesPassed = quizEntries.filter(([, q]) => q.passed).length;

  const guestUnlockedIds = useMemo(() => {
    const sqlDone = progress.completedLessons.filter((k) =>
      k.startsWith("sql/")
    ).length;
    const pbiDaxDone = progress.completedLessons.filter(
      (k) => k.startsWith("power-bi/") || k.startsWith("dax/")
    ).length;
    const set = new Set<string>();
    if (guestCompletedCount >= 1) set.add("first-step");
    if (guestCompletedCount >= 5) set.add("momentum-5");
    if (guestCompletedCount >= 15) set.add("scholar-15");
    if (guestQuizzesPassed >= 3) set.add("quiz-ace");
    if (progress.solvedChallenges.length >= 3) set.add("practice-pro");
    if (progress.completedProjects.length >= 1) set.add("portfolio-builder");
    if (pbiDaxDone >= 3) set.add("powerbi-explorer");
    if (sqlDone >= 3) set.add("sql-querier");
    if ((progress.practicedInterviews?.length ?? 0) >= 10)
      set.add("interview-ready");
    return set;
  }, [guestCompletedCount, guestQuizzesPassed, progress]);

  const savedLessonsList = useMemo(() => {
    return progress.savedLessons
      .map((key) => {
        const parsed = parseLessonKey(key);
        if (!parsed) return null;
        return getLessonBySlug(parsed.subjectId, parsed.slug) || null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [progress.savedLessons]);

  const activeServerSummary = user ? serverSummary : null;
  const categories = useMemo(() => {
    if (!activeServerSummary) return [];
    return ["All", ...activeServerSummary.categories];
  }, [activeServerSummary]);

  const displayedServerItems = useMemo(() => {
    if (!activeServerSummary) return [];
    if (selectedCategory === "All") return activeServerSummary.achievements;
    return activeServerSummary.achievements.filter(
      (a) => a.category === selectedCategory
    );
  }, [activeServerSummary, selectedCategory]);

  const completedCount =
    user && serverStats ? serverStats.completedLessons : guestCompletedCount;
  const totalLessonsCount =
    user && serverStats ? serverStats.totalPublishedLessons : ALL_LESSONS.length;
  const unlockedCount = activeServerSummary
    ? activeServerSummary.unlockedCount
    : guestUnlockedIds.size;
  const totalAchCount = activeServerSummary
    ? activeServerSummary.totalCount
    : ACHIEVEMENTS.length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Progress & Milestones
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
            Achievements & Saved Lessons
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {user
              ? "Milestones unlock automatically as your synced lessons, quizzes, practice challenges, interviews, and projects grow."
              : "Your progress is saved locally in your browser. Sign in to sync achievements and unlock cloud notifications."}
          </p>
        </div>

        {!user && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Reset all saved local learning progress?")) {
                resetProgress();
              }
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 text-slate-600 hover:bg-slate-100 self-start sm:self-auto"
          >
            Reset Progress
          </button>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Lessons Completed</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1">
            {completedCount}{" "}
            <span className="text-sm font-normal text-slate-400">
              / {totalLessonsCount}
            </span>
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Quizzes Passed</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {guestQuizzesPassed}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Practice Solved</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">
            {progress.solvedChallenges.length}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">
            Interview Practised
          </p>
          <p className="text-2xl font-bold text-violet-600 mt-1">
            {progress.practicedInterviews?.length ?? 0}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Projects Done</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {progress.completedProjects.length}
          </p>
        </div>
      </div>

      {user && serverStats && (
        <RoleCertificateCard
          learnerName={user.name}
          studyTrack={studyTrack}
          subjectProgress={serverStats.subjectProgress}
        />
      )}

      {/* Achievements Grid */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <IconAward className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              Milestones ({unlockedCount} / {totalAchCount})
            </h2>
          </div>

          {activeServerSummary && (
            <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              {activeServerSummary.totalPointsEarned} /{" "}
              {activeServerSummary.totalPointsPossible} Points Earned
            </div>
          )}
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? "bg-[#0B1F3A] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {user && error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3 text-xs text-rose-800">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setReloadTick((t) => t + 1)}
              className="font-bold underline shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {user && loading && !activeServerSummary ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse h-36"
              />
            ))}
          </div>
        ) : activeServerSummary ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {displayedServerItems.map((ach) => {
              const unlocked = Boolean(ach.unlocked);
              const isHighlighted = highlightedSlug === ach.slug;
              const pct = ach.progress?.percentage ?? (unlocked ? 100 : 0);
              return (
                <div
                  key={ach.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    unlocked
                      ? "bg-emerald-50/70 border-emerald-300"
                      : "bg-slate-50 border-slate-200"
                  } ${isHighlighted ? "ring-2 ring-emerald-500" : ""}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                        style={{
                          backgroundColor: unlocked
                            ? ach.badgeColor
                            : "#94A3B8",
                        }}
                      >
                        {unlocked ? <IconCheck className="w-4 h-4" /> : "★"}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {unlocked ? "Unlocked" : `${pct}%`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#0B1F3A]">
                        {ach.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {ach.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200/70">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-700 mb-1">
                      <span>{ach.criteriaText}</span>
                      {ach.progress && (
                        <span className="text-slate-500">
                          {ach.progress.current}/{ach.progress.target}
                        </span>
                      )}
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: unlocked
                            ? ach.badgeColor
                            : "#10B981",
                        }}
                      />
                    </div>
                    {unlocked && ach.unlockedAt && (
                      <p className="text-[10px] text-slate-500 mt-1.5">
                        Unlocked{" "}
                        {new Date(ach.unlockedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = guestUnlockedIds.has(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    unlocked
                      ? "bg-emerald-50/70 border-emerald-300"
                      : "bg-slate-50 border-slate-200 opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                      style={{
                        backgroundColor: unlocked ? ach.badgeColor : "#94A3B8",
                      }}
                    >
                      {unlocked ? <IconCheck className="w-4 h-4" /> : "★"}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {unlocked ? "Unlocked" : "Locked"}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">
                    {ach.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    {ach.description}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-2">
                    {ach.criteriaText}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Lessons */}
      <section className="card-surface p-6">
        <div className="flex items-center gap-2 mb-4">
          <IconBookmark className="w-4 h-4 text-amber-600" filled />
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            Saved Lessons ({savedLessonsList.length})
          </h2>
        </div>
        {savedLessonsList.length === 0 ? (
          <p className="text-sm text-slate-500">
            Click &ldquo;Save&rdquo; on any lesson page to bookmark it here for
            quick review.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedLessonsList.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/library/${lesson.subjectId}/${lesson.slug}`}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 flex items-center justify-between"
              >
                <span className="text-sm font-semibold text-[#0B1F3A]">
                  {lesson.title}
                </span>
                <span className="text-xs text-emerald-600 font-semibold">
                  Open →
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AchievementsPage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Loading achievements...
        </div>
      }
    >
      <AchievementsContent />
    </Suspense>
  );
}
