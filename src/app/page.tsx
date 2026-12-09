"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { useAuth } from "@/context/AuthContext";
import { useStudyTrack } from "@/context/StudyTrackContext";
import { apiClient, getApiErrorMessage } from "@/lib/apiClient";
import { STUDY_TRACKS, partitionSubjectsByTrack } from "@/lib/studyTracks";
import { ALL_LESSONS, getLessonBySlug } from "@/data/lessons";
import { SUBJECTS } from "@/data/subjects";
import { ACHIEVEMENTS, DATA_FACTS } from "@/data/factsAndAchievements";
import { makeLessonKey, parseLessonKey } from "@/utils/formatters";
import { ProgressRing } from "@/components/common/ProgressRing";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconArrowRight, IconAward, IconCheck, SubjectIcon } from "@/components/common/Icons";
import { DifficultyLevel } from "@/utils/types";
import type { DashboardStatsDto } from "@/types/learning";
import type { MyAchievementsSummaryDto } from "@/types/engagement";

const LEARNING_STAGES = [
  {
    stage: "Stage 1",
    title: "Think Like an Analyst",
    desc: "Understand what data is, how businesses measure success, and how to clean messy tables.",
    subjects: [
      { id: "fundamentals", label: "Fundamentals" },
      { id: "data-cleaning", label: "Data Cleaning" },
    ],
  },
  {
    stage: "Stage 2",
    title: "Core Analyst Toolkit",
    desc: "Work confidently with Excel formulas, SQL database queries, Statistics, and Python.",
    subjects: [
      { id: "excel", label: "Excel" },
      { id: "sql", label: "SQL" },
      { id: "statistics", label: "Statistics" },
      { id: "python", label: "Python" },
    ],
  },
  {
    stage: "Stage 3",
    title: "Power BI & DAX Mastery",
    desc: "Model Star Schemas, write dynamic DAX KPIs, and design executive dashboards.",
    subjects: [
      { id: "power-bi", label: "Power BI" },
      { id: "dax", label: "DAX" },
      { id: "storytelling", label: "Storytelling" },
    ],
  },
  {
    stage: "Stage 4",
    title: "Senior Decision Making",
    desc: "Optimise models, run A/B tests, and build 8 real-world portfolio projects.",
    subjects: [{ id: "advanced-analytics", label: "Advanced Analytics" }],
  },
];

const JS_LEARNING_STAGES = [
  {
    stage: "Stage 1",
    title: "JavaScript Foundations",
    desc: "Learn syntax, variables, operators, loops, and functions from scratch.",
    subjects: [
      { id: "javascript/javascript-fundamentals", label: "Fundamentals" },
      { id: "javascript/variables-and-data-types", label: "Variables & Types" },
      { id: "javascript/operators-and-conditions", label: "Operators" },
      { id: "javascript/loops", label: "Loops" },
      { id: "javascript/functions-and-scope", label: "Functions & Scope" },
    ],
  },
  {
    stage: "Stage 2",
    title: "Intermediate Core",
    desc: "Master arrays, objects, destructuring, closures, hoisting, promises, and DOM events.",
    subjects: [
      { id: "javascript/arrays-and-array-methods", label: "Arrays" },
      { id: "javascript/objects-and-destructuring", label: "Objects" },
      { id: "javascript/closures-and-hoisting", label: "Closures & Hoisting" },
      { id: "javascript/promises-and-async-await", label: "Async/Await" },
      { id: "javascript/dom-manipulation-and-events", label: "DOM & Events" },
    ],
  },
  {
    stage: "Stage 3",
    title: "Advanced & Interviews",
    desc: "Level up with ES6+ patterns, Fetch API error handling, and the Event Loop.",
    subjects: [
      { id: "javascript/es6-plus-features", label: "ES6+ Features" },
      { id: "javascript/fetch-api-and-error-handling", label: "Fetch API" },
      { id: "javascript/event-loop-and-advanced-concepts", label: "Event Loop" },
    ],
  },
];

const ACTIVITY_LABELS: Record<string, string> = {
  LESSON_STARTED: "Started",
  LESSON_RESUMED: "Visited",
  LESSON_COMPLETED: "Completed",
  BOOKMARK_ADDED: "Bookmarked",
  BOOKMARK_REMOVED: "Unbookmarked",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { studyTrack } = useStudyTrack();
  const { progress, isHydrated } = useLearningProgress();
  const [factIdx, setFactIdx] = useState(0);

  const [statsState, setStatsState] = useState<{
    userId: string;
    stats: DashboardStatsDto | null;
    achievements: MyAchievementsSummaryDto | null;
    error: string | null;
  } | null>(null);
  const [statsReloadTick, setStatsReloadTick] = useState(0);

  useEffect(() => {
    if (!user) return;

    const controller = new AbortController();
    const targetUserId = user.id;

    async function loadStats() {
      try {
        const [statsData, achData] = await Promise.all([
          apiClient.get<DashboardStatsDto>("/api/dashboard/stats", {
            signal: controller.signal,
          }),
          apiClient
            .get<MyAchievementsSummaryDto>(
              "/api/achievements/my-achievements",
              { signal: controller.signal }
            )
            .catch(() => null),
        ]);
        if (controller.signal.aborted) return;
        setStatsState({
          userId: targetUserId,
          stats: statsData,
          achievements: achData,
          error: null,
        });
      } catch (err) {
        if (!controller.signal.aborted) {
          setStatsState({
            userId: targetUserId,
            stats: null,
            achievements: null,
            error: getApiErrorMessage(
              err,
              "Unable to load synced dashboard statistics."
            ),
          });
        }
      }
    }

    void loadStats();
    return () => {
      controller.abort();
    };
  }, [
    user,
    progress.completedLessons.length,
    progress.savedLessons.length,
    statsReloadTick,
  ]);

  const activeStatsForUser =
    user && statsState?.userId === user.id ? statsState : null;
  const dbStats = activeStatsForUser?.stats ?? null;
  const dbAchievements = activeStatsForUser?.achievements ?? null;
  const statsError = activeStatsForUser?.error ?? null;

  // Guest fallback computations
  const guestTotalTopics = ALL_LESSONS.length;
  const guestCompletedCount = progress.completedLessons.length;
  const guestRemainingCount = Math.max(0, guestTotalTopics - guestCompletedCount);
  const guestOverallPct =
    guestTotalTopics > 0
      ? Math.round((guestCompletedCount / guestTotalTopics) * 100)
      : 0;

  const quizStats = useMemo(() => {
    const entries = Object.values(progress.quizScores);
    if (entries.length === 0) return { taken: 0, passed: 0 };
    return {
      taken: entries.length,
      passed: entries.filter((e) => e.passed).length,
    };
  }, [progress.quizScores]);

  const guestContinueLesson = useMemo(() => {
    if (progress.lastVisitedKey) {
      const parsed = parseLessonKey(progress.lastVisitedKey);
      if (parsed) {
        const found = getLessonBySlug(parsed.subjectId, parsed.slug);
        if (found) return found;
      }
    }
    const firstIncomplete = ALL_LESSONS.find(
      (l) => !progress.completedLessons.includes(makeLessonKey(l.subjectId, l.slug))
    );
    return firstIncomplete || ALL_LESSONS[0];
  }, [progress.lastVisitedKey, progress.completedLessons]);

  const guestRecommendedLessons = useMemo(() => {
    return ALL_LESSONS.filter(
      (l) => !progress.completedLessons.includes(makeLessonKey(l.subjectId, l.slug))
    ).slice(0, 4);
  }, [progress.completedLessons]);

  const guestRecentLessonsList = useMemo(() => {
    return progress.recentLessons
      .map((item) => {
        const parsed = parseLessonKey(item.key);
        if (!parsed) return null;
        return getLessonBySlug(parsed.subjectId, parsed.slug) || null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 4);
  }, [progress.recentLessons]);

  const guestLevelProgress = useMemo(() => {
    const levels: DifficultyLevel[] = ["Beginner", "Intermediate", "Advanced"];
    return levels.map((lvl) => {
      const items = ALL_LESSONS.filter((l) => l.level === lvl);
      const done = items.filter((l) =>
        progress.completedLessons.includes(makeLessonKey(l.subjectId, l.slug))
      ).length;
      const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
      return { level: lvl, done, total: items.length, pct };
    });
  }, [progress.completedLessons]);

  const unlockedAchievements = useMemo(() => {
    const sqlDone = progress.completedLessons.filter((k) => k.startsWith("sql/")).length;
    const pbiDaxDone = progress.completedLessons.filter(
      (k) => k.startsWith("power-bi/") || k.startsWith("dax/")
    ).length;
    const completedForAch = dbStats?.completedLessons ?? guestCompletedCount;
    const unlockedIds = new Set<string>();
    if (completedForAch >= 1) unlockedIds.add("first-step");
    if (completedForAch >= 5) unlockedIds.add("momentum-5");
    if (completedForAch >= 15) unlockedIds.add("scholar-15");
    if (quizStats.passed >= 3) unlockedIds.add("quiz-ace");
    if (progress.solvedChallenges.length >= 3) unlockedIds.add("practice-pro");
    if (progress.completedProjects.length >= 1) unlockedIds.add("portfolio-builder");
    if (pbiDaxDone >= 3) unlockedIds.add("powerbi-explorer");
    if (sqlDone >= 3) unlockedIds.add("sql-querier");
    if ((progress.practicedInterviews?.length ?? 0) >= 10) unlockedIds.add("interview-ready");
    return unlockedIds;
  }, [
    dbStats?.completedLessons,
    guestCompletedCount,
    quizStats.passed,
    progress.solvedChallenges.length,
    progress.completedProjects.length,
    progress.completedLessons,
    progress.practicedInterviews?.length,
  ]);

  const activeDbStats = user ? dbStats : null;
  const totalSubjects = activeDbStats?.totalSubjects ?? SUBJECTS.length;
  const totalTopics = activeDbStats?.totalPublishedLessons ?? guestTotalTopics;
  const completedCount = activeDbStats?.completedLessons ?? guestCompletedCount;
  const remainingCount = activeDbStats
    ? activeDbStats.notStartedLessons + activeDbStats.inProgressLessons
    : guestRemainingCount;
  const overallPct = activeDbStats?.overallCompletionPct ?? guestOverallPct;

  const heroTarget = useMemo(() => {
    if (activeDbStats?.lastVisitedLesson) {
      return {
        isResume: true,
        subjectSlug: activeDbStats.lastVisitedLesson.subjectSlug,
        subjectTitle: activeDbStats.lastVisitedLesson.subjectTitle,
        slug: activeDbStats.lastVisitedLesson.lessonSlug,
        title: activeDbStats.lastVisitedLesson.lessonTitle,
        estimatedMinutes: activeDbStats.lastVisitedLesson.estimatedMinutes,
        level: activeDbStats.lastVisitedLesson.level,
      };
    }
    if (activeDbStats?.recommendedLessons[0]) {
      const rec = activeDbStats.recommendedLessons[0];
      return {
        isResume: false,
        subjectSlug: rec.subjectSlug,
        subjectTitle: rec.subjectTitle,
        slug: rec.slug,
        title: rec.title,
        estimatedMinutes: rec.estimatedMinutes,
        level: rec.level,
      };
    }
    const continueSubject = SUBJECTS.find((s) => s.id === guestContinueLesson.subjectId);
    return {
      isResume: Boolean(progress.lastVisitedKey),
      subjectSlug: guestContinueLesson.subjectId,
      subjectTitle: continueSubject?.title ?? guestContinueLesson.subjectId,
      slug: guestContinueLesson.slug,
      title: guestContinueLesson.title,
      estimatedMinutes: guestContinueLesson.estimatedMinutes,
      level: guestContinueLesson.level,
    };
  }, [activeDbStats, guestContinueLesson, progress.lastVisitedKey]);

  const currentFact = DATA_FACTS[factIdx % DATA_FACTS.length];
  const levelItems = activeDbStats
    ? activeDbStats.levelProgress.map((l) => ({
        level: l.level,
        done: l.completedLessons,
        total: l.totalLessons,
        pct: l.pct,
      }))
    : guestLevelProgress;

  return (
    <div className="space-y-7 animate-fade-in">
      {user && statsError && (
        <div className="p-3.5 rounded-2xl border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center justify-between gap-3">
          <span>{statsError}</span>
          <button
            type="button"
            onClick={() => setStatsReloadTick((t) => t + 1)}
            className="px-3 py-1 rounded-lg bg-[#0B1F3A] text-white font-semibold shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Premium Hero Banner + Live Progress Card */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl bg-[#0B1F3A] hero-grid-bg text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden shadow-xl">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col xl:flex-row xl:items-start justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Zero to Job-Ready • Learn at Your Own Pace
              </span>
              <h1 className="page-heading mt-4 text-white">
                Learn Data Analytics & Power BI in Plain English
              </h1>
              <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
                No confusing jargon, no rigid daily timetables. Every topic walks you through simple everyday examples, visual diagrams, hands-on practice, and real business projects.
              </p>
            </div>

            <div className="hidden sm:block shrink-0 w-56 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-4">
              <div className="flex items-center justify-between text-[11px] text-slate-300 mb-2">
                <span>Curriculum Depth</span>
                <span className="text-emerald-300 font-bold">{totalSubjects} Subjects</span>
              </div>
              <p className="text-2xl font-bold text-white">{totalTopics} Lessons</p>
              <p className="text-[11px] text-slate-300 mt-0.5">
                + 8 Projects, Quizzes &amp; Interview Prep
              </p>
              <svg viewBox="0 0 180 44" className="w-full h-11 mt-3 overflow-visible">
                <defs>
                  <linearGradient id="heroSpark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 36 L30 30 L60 32 L90 20 L120 23 L150 11 L180 4 L180 44 L0 44 Z"
                  fill="url(#heroSpark)"
                />
                <path
                  d="M0 36 L30 30 L60 32 L90 20 L120 23 L150 11 L180 4"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="180" cy="4" r="3.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          {/* Continue Learning Action Bar */}
          <div className="relative z-10 mt-6 p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">
                {heroTarget.isResume ? "Pick Up Where You Left Off" : "Recommended Starting Lesson"}
              </p>
              <p className="text-base sm:text-lg font-bold text-white truncate mt-0.5">
                {heroTarget.title}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {heroTarget.subjectTitle} • {heroTarget.estimatedMinutes} min • {heroTarget.level}
              </p>
            </div>
            <Link
              href={`/library/${heroTarget.subjectSlug}/${heroTarget.slug}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#061326] font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all shrink-0"
            >
              <span>{heroTarget.isResume ? "Continue Learning" : "Start First Lesson"}</span>
              <IconArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Overall Progress Card */}
        <div className="card-surface p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">Your Learning Progress</h2>
              <p className="text-xs text-slate-500">
                {user ? "Synced across your devices" : "Tracked automatically as you go"}
              </p>
            </div>
            <Link href="/library" className="text-xs font-semibold text-emerald-600 hover:underline">
              All Topics →
            </Link>
          </div>

          {!isHydrated || (user && !activeDbStats && !statsError) ? (
            <div className="my-6 flex flex-col items-center gap-3 animate-pulse">
              <div className="w-32 h-32 rounded-full bg-slate-100" />
              <div className="w-full h-14 rounded-xl bg-slate-100" />
            </div>
          ) : (
            <>
              <div className="my-4 flex items-center justify-center">
                <ProgressRing percentage={overallPct} size={130} strokeWidth={11} />
              </div>

              {activeDbStats && (
                <div className="mb-3 px-3 py-2 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-amber-800">
                      {activeDbStats.streak.currentStreak} day streak
                    </span>
                    <span className="text-amber-700/80 ml-1.5">
                      (Best: {activeDbStats.streak.longestStreak}d)
                    </span>
                  </div>
                  <span className="font-semibold text-slate-600">
                    {activeDbStats.todayActivity.minutesSpent}m today
                  </span>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-slate-100 text-center">
                <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-100">
                  <p className="text-lg font-bold text-emerald-700">{completedCount}</p>
                  <p className="text-[11px] font-medium text-slate-600">Completed</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100/80 border border-slate-200/70">
                  <p className="text-lg font-bold text-[#0B1F3A]">{remainingCount}</p>
                  <p className="text-[11px] font-medium text-slate-600">Remaining</p>
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-50/80 border border-indigo-100">
                  <p className="text-lg font-bold text-indigo-700">
                    {activeDbStats ? activeDbStats.bookmarkCount : quizStats.passed}
                  </p>
                  <p className="text-[11px] font-medium text-slate-600">
                    {activeDbStats ? "Bookmarked" : "Quizzes Passed"}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Daily Study, Streak & Next Lesson Summary */}
      {activeDbStats && (
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="card-surface p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Daily Streak
            </p>
            <p className="text-2xl font-extrabold text-[#0B1F3A] mt-1">
              {activeDbStats.streak.currentStreak} day
              {activeDbStats.streak.currentStreak === 1 ? "" : "s"}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {activeDbStats.streak.activeToday
                ? "Active today — streak secured!"
                : "Complete a lesson or quiz today to extend your streak."}
            </p>
          </div>

          <div className="card-surface p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
              Studied Today
            </p>
            <p className="text-2xl font-extrabold text-[#0B1F3A] mt-1">
              {activeDbStats.todayActivity.minutesSpent}m
              <span className="text-sm font-semibold text-slate-400 ml-1">
                / {activeDbStats.dailyGoalMinutes}m goal
              </span>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {activeDbStats.todayActivity.lessonsCompleted} lesson
              {activeDbStats.todayActivity.lessonsCompleted === 1 ? "" : "s"}{" "}
              completed today ({activeDbStats.totalLearningMinutes}m total)
            </p>
          </div>

          <div className="card-surface p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Course Completed
            </p>
            <p className="text-2xl font-extrabold text-[#0B1F3A] mt-1">
              {overallPct}%
              <span className="text-sm font-semibold text-slate-400 ml-1.5">
                ({completedCount}/{totalTopics})
              </span>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {studyTrack
                ? `Focused on ${STUDY_TRACKS[studyTrack].label}`
                : `${remainingCount} topics remaining`}
            </p>
          </div>

          <div className="card-surface p-5 flex flex-col justify-between bg-emerald-50/40 border-emerald-200/80">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                What You&rsquo;ll Learn Next
              </p>
              {(() => {
                const trackSlugs = studyTrack
                  ? new Set(STUDY_TRACKS[studyTrack].subjectSlugs)
                  : null;
                const nextLesson =
                  (trackSlugs
                    ? activeDbStats.recommendedLessons.find((l) =>
                        trackSlugs.has(l.subjectSlug)
                      )
                    : undefined) ?? activeDbStats.recommendedLessons[0];
                if (!nextLesson) {
                  return (
                    <p className="text-sm font-bold text-[#0B1F3A] mt-1">
                      All lessons completed! Explore Practice &amp; Projects.
                    </p>
                  );
                }
                return (
                  <>
                    <p className="text-sm font-bold text-[#0B1F3A] mt-1 line-clamp-1">
                      {nextLesson.title}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {nextLesson.subjectTitle} • {nextLesson.estimatedMinutes} min
                    </p>
                    <Link
                      href={`/library/${nextLesson.subjectSlug}/${nextLesson.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline mt-2"
                    >
                      Start Next Lesson →
                    </Link>
                  </>
                );
              })()}
            </div>
          </div>
        </section>
      )}

      {/* Visual Learning Roadmap */}
      <section className="card-surface p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Your Learning Journey
            </span>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-0.5">
              How Everything Connects (Beginner to Pro)
            </h2>
          </div>
          <Link href="/projects" className="text-xs font-semibold text-emerald-600 hover:underline">
            Explore 8 Real-World Projects →
          </Link>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 ${
            studyTrack === "javascript" ? "xl:grid-cols-3" : "xl:grid-cols-4"
          } gap-4`}
        >
          {(studyTrack === "javascript" ? JS_LEARNING_STAGES : LEARNING_STAGES).map(
            (st, idx) => (
            <div
              key={st.stage}
              className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0B1F3A] text-white">
                    {st.stage}
                  </span>
                  <span className="text-xs font-bold text-slate-400">0{idx + 1}</span>
                </div>
                <h3 className="text-sm font-bold text-[#0B1F3A]">{st.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{st.desc}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-slate-200/70">
                {st.subjects.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/library/${sub.id}`}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[#0B1F3A] hover:border-emerald-500 hover:text-emerald-700 transition-colors"
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            </div>
          )
          )}
        </div>
      </section>

      {/* Visual Concept Diagrams Gallery */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Visual Diagrams
            </span>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-0.5">
              Understand Core Concepts at a Glance
            </h2>
          </div>
          <Link href="/library" className="text-xs font-semibold text-emerald-600 hover:underline">
            Explore All Lessons →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              title: "5-Step Analytics Workflow",
              img: "/images/analytics-workflow.svg",
              href: "/library/fundamentals/data-analysis-workflow",
              caption: "From raw files to clear business actions",
            },
            {
              title: "Power BI Star Schema",
              img: "/images/star-schema-diagram.svg",
              href: "/library/power-bi/star-schema",
              caption: "How Dimension tables filter Fact tables",
            },
            {
              title: "SQL Joins Explained Visually",
              img: "/images/sql-joins-diagram.svg",
              href: "/library/sql/joins-inner-left-right-full",
              caption: "INNER, LEFT, RIGHT, and FULL OUTER joins",
            },
            {
              title: "Messy vs Clean Data",
              img: "/images/data-cleaning-before-after.svg",
              href: "/library/data-cleaning/understanding-raw-datasets",
              caption: "Spotting duplicates, spaces, and date issues",
            },
          ].map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="card-surface card-surface-hover p-4 block"
            >
              <img
                src={item.img}
                alt={item.title}
                className="w-full rounded-xl border border-slate-200 bg-slate-50"
              />
              <div className="flex items-center justify-between mt-3 px-1">
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">{item.title}</h3>
                  <p className="text-xs text-slate-500">{item.caption}</p>
                </div>
                <span className="text-xs font-semibold text-emerald-600 shrink-0">
                  Learn →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Skill-Level Progress + Data Fact Card */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">Progress by Difficulty Level</h2>
              <p className="text-xs text-slate-500">
                Build confidence step by step—no rush
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/interviews" className="text-xs font-semibold text-violet-700 hover:underline">
                Interview Prep →
              </Link>
              <Link href="/practice" className="text-xs font-semibold text-emerald-600 hover:underline">
                Try Practice Zone →
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            {levelItems.map((item) => {
              const barColor =
                item.level === "Beginner"
                  ? "bg-emerald-500"
                  : item.level === "Intermediate"
                  ? "bg-amber-500"
                  : "bg-indigo-600";
              return (
                <div key={item.level} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <LevelBadge level={item.level} />
                      <span className="text-slate-600 font-medium">
                        {item.done} of {item.total} topics done
                      </span>
                    </div>
                    <span className="font-bold text-[#0B1F3A]">{item.pct}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Learning Inspiration / Interesting Data Fact */}
        <div className="card-surface p-6 flex flex-col justify-between bg-gradient-to-br from-white via-white to-emerald-50/60">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                Did You Know? • {currentFact.category}
              </span>
              <button
                type="button"
                onClick={() => setFactIdx((i) => i + 1)}
                className="text-xs font-semibold text-[#0B1F3A] hover:text-emerald-600 transition-colors"
              >
                Another Fact ↻
              </button>
            </div>
            <p className="text-sm font-semibold text-[#0B1F3A] leading-relaxed">
              &ldquo;{currentFact.fact}&rdquo;
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-emerald-100">
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong className="text-emerald-700">Why it matters: </strong>
              {currentFact.takeaway}
            </p>
          </div>
        </div>
      </section>

      {/* Recommended Topics & Recently Visited + Activity / Milestones */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0B1F3A]">Great Topics to Read Next</h2>
            <Link href="/library" className="text-xs font-semibold text-emerald-600 hover:underline">
              Browse Library
            </Link>
          </div>
          <div className="space-y-2.5">
            {activeDbStats
              ? activeDbStats.recommendedLessons.map((lesson) => (
                  <Link
                    key={lesson.lessonId}
                    href={`/library/${lesson.subjectSlug}/${lesson.slug}`}
                    className="block p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0B1F3A]">{lesson.title}</span>
                      <LevelBadge level={lesson.level} />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                      {lesson.subjectTitle} • {lesson.estimatedMinutes} min
                    </p>
                  </Link>
                ))
              : guestRecommendedLessons.map((lesson) => {
                  const sub = SUBJECTS.find((s) => s.id === lesson.subjectId);
                  return (
                    <Link
                      key={lesson.id}
                      href={`/library/${lesson.subjectId}/${lesson.slug}`}
                      className="block p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0B1F3A]">{lesson.title}</span>
                        <LevelBadge level={lesson.level} />
                      </div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                        {sub?.title} • {lesson.estimatedMinutes} min
                      </p>
                    </Link>
                  );
                })}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-surface p-6">
            <h2 className="text-base font-bold text-[#0B1F3A] mb-3">Recently Visited</h2>
            {activeDbStats ? (
              activeDbStats.recentLessons.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 leading-relaxed">
                  You haven&apos;t opened a lesson yet. Click <strong>Start First Lesson</strong> above or pick any subject below to begin!
                </p>
              ) : (
                <div className="space-y-2">
                  {activeDbStats.recentLessons.slice(0, 4).map((rec) => (
                    <Link
                      key={rec.lessonId}
                      href={`/library/${rec.subjectSlug}/${rec.lessonSlug}`}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors gap-3"
                    >
                      <div className="min-w-0">
                        <span className="text-sm font-medium text-[#0B1F3A] truncate block">
                          {rec.lessonTitle}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {rec.subjectShortTitle} • {rec.readingProgressPct}% read
                        </span>
                      </div>
                      {rec.status === "COMPLETED" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                          <IconCheck className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-amber-600 shrink-0">
                          In Progress
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )
            ) : guestRecentLessonsList.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 leading-relaxed">
                You haven&apos;t opened a lesson yet. Click <strong>Start First Lesson</strong> above or pick any subject below to begin!
              </p>
            ) : (
              <div className="space-y-2">
                {guestRecentLessonsList.map((lesson) => {
                  const key = makeLessonKey(lesson.subjectId, lesson.slug);
                  const isDone = progress.completedLessons.includes(key);
                  return (
                    <Link
                      key={lesson.id}
                      href={`/library/${lesson.subjectId}/${lesson.slug}`}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <span className="text-sm font-medium text-[#0B1F3A] truncate">
                        {lesson.title}
                      </span>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <IconCheck className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-amber-600">In Progress</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {activeDbStats && activeDbStats.recentActivity.length > 0 && (
            <div className="card-surface p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-[#0B1F3A]">Recent Activity</h2>
                <span className="text-[11px] font-semibold text-slate-500">
                  {activeDbStats.streak.timezone}
                </span>
              </div>
              <div className="space-y-2">
                {activeDbStats.recentActivity.slice(0, 4).map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-slate-50"
                  >
                    <div className="min-w-0 pr-2">
                      <span className="font-semibold text-[#0B1F3A]">
                        {ACTIVITY_LABELS[ev.type] || ev.type}
                      </span>
                      {ev.lessonTitle && (
                        <span className="text-slate-600"> • {ev.lessonTitle}</span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {ev.activityDate}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card-surface p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <IconAward className="w-4 h-4 text-emerald-600" />
                <h2 className="text-base font-bold text-[#0B1F3A]">Your Achievements</h2>
              </div>
              <Link href="/achievements" className="text-xs font-semibold text-emerald-600 hover:underline">
                {user && dbAchievements
                  ? `${dbAchievements.unlockedCount}/${dbAchievements.totalCount} Unlocked`
                  : `${unlockedAchievements.size}/${ACHIEVEMENTS.length} Unlocked`}
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {user && dbAchievements
                ? dbAchievements.achievements.slice(0, 4).map((ach) => {
                    const unlocked = Boolean(ach.unlocked);
                    return (
                      <div
                        key={ach.id}
                        className={`p-3 rounded-xl border text-xs ${
                          unlocked
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                            : "bg-slate-50 border-slate-200 text-slate-500 opacity-75"
                        }`}
                      >
                        <p className="font-bold truncate">{ach.title}</p>
                        <p className="text-[11px] mt-0.5 truncate">{ach.criteriaText}</p>
                      </div>
                    );
                  })
                : ACHIEVEMENTS.slice(0, 4).map((ach) => {
                    const unlocked = unlockedAchievements.has(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`p-3 rounded-xl border text-xs ${
                          unlocked
                            ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                            : "bg-slate-50 border-slate-200 text-slate-500 opacity-75"
                        }`}
                      >
                        <p className="font-bold truncate">{ach.title}</p>
                        <p className="text-[11px] mt-0.5 truncate">{ach.criteriaText}</p>
                      </div>
                    );
                  })}
            </div>
          </div>
        </div>
      </section>

      {/* All Subjects Overview Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              All {totalSubjects} Learning Subjects
            </h2>
            <p className="text-xs text-slate-500">
              Every topic includes simple explanations, visuals, real-world examples, quizzes, and interview questions
            </p>
          </div>
          <Link href="/library" className="text-xs font-semibold text-emerald-600 hover:underline">
            Open Full Library →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {activeDbStats
            ? (() => {
                const { primary, secondary } = partitionSubjectsByTrack(
                  activeDbStats.subjectProgress,
                  studyTrack
                );
                return [...primary, ...secondary];
              })().map((sub) => (
                <Link
                  key={sub.subjectId}
                  href={`/library/${sub.slug}`}
                  className="card-surface card-surface-hover p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: sub.bgTint, color: sub.accentColor }}
                      >
                        <SubjectIcon name={sub.iconName} className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                        {sub.totalLessons} lessons
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0B1F3A] mt-3.5">{sub.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {sub.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-500 font-medium">{sub.levelRange}</span>
                      <span className="font-bold text-[#0B1F3A]">
                        {sub.completedLessons}/{sub.totalLessons} ({sub.completionPct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${sub.completionPct}%`,
                          backgroundColor: sub.accentColor,
                        }}
                      />
                    </div>
                  </div>
                </Link>
              ))
            : SUBJECTS.map((sub) => {
                const subLessons = ALL_LESSONS.filter((l) => l.subjectId === sub.id);
                const subDone = subLessons.filter((l) =>
                  progress.completedLessons.includes(makeLessonKey(l.subjectId, l.slug))
                ).length;
                const subPct =
                  subLessons.length > 0 ? Math.round((subDone / subLessons.length) * 100) : 0;

                return (
                  <Link
                    key={sub.id}
                    href={`/library/${sub.id}`}
                    className="card-surface card-surface-hover p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: sub.bgTint, color: sub.accentColor }}
                        >
                          <SubjectIcon name={sub.iconName} className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                          {subLessons.length} lessons
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#0B1F3A] mt-3.5">{sub.title}</h3>
                      <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                        {sub.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-500 font-medium">{sub.levelRange}</span>
                        <span className="font-bold text-[#0B1F3A]">
                          {subDone}/{subLessons.length} ({subPct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${subPct}%`, backgroundColor: sub.accentColor }}
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
        </div>
      </section>
    </div>
  );
}
