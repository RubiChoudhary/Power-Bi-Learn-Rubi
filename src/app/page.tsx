"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { ALL_LESSONS, getLessonBySlug } from "@/data/lessons";
import { SUBJECTS } from "@/data/subjects";
import { ACHIEVEMENTS, DATA_FACTS } from "@/data/factsAndAchievements";
import { makeLessonKey, parseLessonKey } from "@/utils/formatters";
import { ProgressRing } from "@/components/common/ProgressRing";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconArrowRight, IconAward, IconCheck, SubjectIcon } from "@/components/common/Icons";
import { DifficultyLevel } from "@/utils/types";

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

export default function DashboardPage() {
  const { progress } = useLearningProgress();
  const [factIdx, setFactIdx] = useState(0);

  const totalTopics = ALL_LESSONS.length;
  const completedCount = progress.completedLessons.length;
  const remainingCount = Math.max(0, totalTopics - completedCount);
  const overallPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  const quizStats = useMemo(() => {
    const entries = Object.values(progress.quizScores);
    if (entries.length === 0) return { taken: 0, passed: 0 };
    return {
      taken: entries.length,
      passed: entries.filter((e) => e.passed).length,
    };
  }, [progress.quizScores]);

  const continueLesson = useMemo(() => {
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

  const recommendedLessons = useMemo(() => {
    return ALL_LESSONS.filter(
      (l) => !progress.completedLessons.includes(makeLessonKey(l.subjectId, l.slug))
    ).slice(0, 4);
  }, [progress.completedLessons]);

  const recentLessonsList = useMemo(() => {
    return progress.recentLessons
      .map((item) => {
        const parsed = parseLessonKey(item.key);
        if (!parsed) return null;
        return getLessonBySlug(parsed.subjectId, parsed.slug) || null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 4);
  }, [progress.recentLessons]);

  const levelProgress = useMemo(() => {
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
    const unlockedIds = new Set<string>();
    if (completedCount >= 1) unlockedIds.add("first-step");
    if (completedCount >= 5) unlockedIds.add("momentum-5");
    if (completedCount >= 15) unlockedIds.add("scholar-15");
    if (quizStats.passed >= 3) unlockedIds.add("quiz-ace");
    if (progress.solvedChallenges.length >= 3) unlockedIds.add("practice-pro");
    if (progress.completedProjects.length >= 1) unlockedIds.add("portfolio-builder");
    if (pbiDaxDone >= 3) unlockedIds.add("powerbi-explorer");
    if (sqlDone >= 3) unlockedIds.add("sql-querier");
    if ((progress.practicedInterviews?.length ?? 0) >= 10) unlockedIds.add("interview-ready");
    return unlockedIds;
  }, [
    completedCount,
    quizStats.passed,
    progress.solvedChallenges.length,
    progress.completedProjects.length,
    progress.completedLessons,
    progress.practicedInterviews?.length,
  ]);

  const currentFact = DATA_FACTS[factIdx % DATA_FACTS.length];
  const continueSubject = SUBJECTS.find((s) => s.id === continueLesson.subjectId);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Premium Hero Banner + Live Progress Card */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl bg-[#0B1F3A] hero-grid-bg text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden shadow-xl">
          {/* Subtle glowing accent orb */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col xl:flex-row xl:items-start justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Zero to Job-Ready • Learn at Your Own Pace
              </span>
              <h1 className="text-2xl sm:text-4xl font-bold mt-4 tracking-tight leading-tight">
                Learn Data Analytics & Power BI in Plain English
              </h1>
              <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
                No confusing jargon, no rigid daily timetables. Every topic walks you through simple everyday examples, visual diagrams, hands-on practice, and real business projects.
              </p>
            </div>

            {/* Decorative Mini Analytics Card inside Hero */}
            <div className="hidden sm:block shrink-0 w-56 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-4">
              <div className="flex items-center justify-between text-[11px] text-slate-300 mb-2">
                <span>Curriculum Depth</span>
                <span className="text-emerald-300 font-bold">10 Subjects</span>
              </div>
              <p className="text-2xl font-bold text-white">{totalTopics} Lessons</p>
              <p className="text-[11px] text-slate-300 mt-0.5">
                + 8 Projects, Quizzes &amp; Interview Prep
              </p>
              {/* Clean SVG Sparkline */}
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
                {progress.lastVisitedKey ? "Pick Up Where You Left Off" : "Recommended Starting Lesson"}
              </p>
              <p className="text-base sm:text-lg font-bold text-white truncate mt-0.5">
                {continueLesson.title}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {continueSubject?.title} • {continueLesson.estimatedMinutes} min • {continueLesson.level}
              </p>
            </div>
            <Link
              href={`/library/${continueLesson.subjectId}/${continueLesson.slug}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#061326] font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all shrink-0"
            >
              <span>{progress.lastVisitedKey ? "Continue Learning" : "Start First Lesson"}</span>
              <IconArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Overall Progress Card */}
        <div className="card-surface p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">Your Learning Progress</h2>
              <p className="text-xs text-slate-500">Tracked automatically as you go</p>
            </div>
            <Link href="/library" className="text-xs font-semibold text-emerald-600 hover:underline">
              All Topics →
            </Link>
          </div>

          <div className="my-4 flex items-center justify-center">
            <ProgressRing percentage={overallPct} size={130} strokeWidth={11} />
          </div>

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
              <p className="text-lg font-bold text-indigo-700">{quizStats.passed}</p>
              <p className="text-[11px] font-medium text-slate-600">Quizzes Passed</p>
            </div>
          </div>
        </div>
      </section>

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

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {LEARNING_STAGES.map((st, idx) => (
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
          ))}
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
            {levelProgress.map((item) => {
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

      {/* Recommended Topics & Recently Visited + Milestones */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0B1F3A]">Great Topics to Read Next</h2>
            <Link href="/library" className="text-xs font-semibold text-emerald-600 hover:underline">
              Browse Library
            </Link>
          </div>
          <div className="space-y-2.5">
            {recommendedLessons.map((lesson) => {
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
            {recentLessonsList.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 leading-relaxed">
                You haven&apos;t opened a lesson yet. Click <strong>Start First Lesson</strong> above or pick any subject below to begin!
              </p>
            ) : (
              <div className="space-y-2">
                {recentLessonsList.map((lesson) => {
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

          <div className="card-surface p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <IconAward className="w-4 h-4 text-emerald-600" />
                <h2 className="text-base font-bold text-[#0B1F3A]">Your Achievements</h2>
              </div>
              <Link href="/achievements" className="text-xs font-semibold text-emerald-600 hover:underline">
                {unlockedAchievements.size}/{ACHIEVEMENTS.length} Unlocked
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {ACHIEVEMENTS.slice(0, 4).map((ach) => {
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

      {/* All 10 Subjects Overview Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A]">All 10 Learning Subjects</h2>
            <p className="text-xs text-slate-500">
              Every topic includes simple explanations, visuals, real-world examples, quizzes, and interview questions
            </p>
          </div>
          <Link href="/library" className="text-xs font-semibold text-emerald-600 hover:underline">
            Open Full Library →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {SUBJECTS.map((sub) => {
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
