"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { ALL_LESSONS, getLessonBySlug } from "@/data/lessons";
import { ACHIEVEMENTS } from "@/data/factsAndAchievements";
import { parseLessonKey } from "@/utils/formatters";
import { IconAward, IconBookmark, IconCheck } from "@/components/common/Icons";

export default function AchievementsPage() {
  const { progress, resetProgress } = useLearningProgress();

  const completedCount = progress.completedLessons.length;
  const quizEntries = Object.entries(progress.quizScores);
  const quizzesPassed = quizEntries.filter(([, q]) => q.passed).length;

  const unlockedIds = useMemo(() => {
    const sqlDone = progress.completedLessons.filter((k) => k.startsWith("sql/")).length;
    const pbiDaxDone = progress.completedLessons.filter(
      (k) => k.startsWith("power-bi/") || k.startsWith("dax/")
    ).length;
    const set = new Set<string>();
    if (completedCount >= 1) set.add("first-step");
    if (completedCount >= 5) set.add("momentum-5");
    if (completedCount >= 15) set.add("scholar-15");
    if (quizzesPassed >= 3) set.add("quiz-ace");
    if (progress.solvedChallenges.length >= 3) set.add("practice-pro");
    if (progress.completedProjects.length >= 1) set.add("portfolio-builder");
    if (pbiDaxDone >= 3) set.add("powerbi-explorer");
    if (sqlDone >= 3) set.add("sql-querier");
    if ((progress.practicedInterviews?.length ?? 0) >= 10) set.add("interview-ready");
    return set;
  }, [completedCount, quizzesPassed, progress]);

  const savedLessonsList = useMemo(() => {
    return progress.savedLessons
      .map((key) => {
        const parsed = parseLessonKey(key);
        if (!parsed) return null;
        return getLessonBySlug(parsed.subjectId, parsed.slug) || null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [progress.savedLessons]);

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
            Your progress is automatically saved in your browser so you can pick up anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (window.confirm("Reset all saved learning progress?")) {
              resetProgress();
            }
          }}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 text-slate-600 hover:bg-slate-100 self-start sm:self-auto"
        >
          Reset Progress
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Lessons Completed</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1">
            {completedCount} <span className="text-sm font-normal text-slate-400">/ {ALL_LESSONS.length}</span>
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Quizzes Passed</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{quizzesPassed}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Practice Solved</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">{progress.solvedChallenges.length}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Interview Practised</p>
          <p className="text-2xl font-bold text-violet-600 mt-1">
            {progress.practicedInterviews?.length ?? 0}
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Projects Done</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{progress.completedProjects.length}</p>
        </div>
      </div>

      {/* Achievements Grid */}
      <section className="card-surface p-6">
        <div className="flex items-center gap-2 mb-4">
          <IconAward className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            Milestones ({unlockedIds.size} / {ACHIEVEMENTS.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedIds.has(ach.id);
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
                    style={{ backgroundColor: unlocked ? ach.badgeColor : "#94A3B8" }}
                  >
                    {unlocked ? <IconCheck className="w-4 h-4" /> : "★"}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {unlocked ? "Unlocked" : "Locked"}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#0B1F3A]">{ach.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{ach.description}</p>
                <p className="text-[11px] font-semibold text-emerald-700 mt-2">{ach.criteriaText}</p>
              </div>
            );
          })}
        </div>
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
            Click &ldquo;Save&rdquo; on any lesson page to bookmark it here for quick review.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedLessonsList.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/library/${lesson.subjectId}/${lesson.slug}`}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 flex items-center justify-between"
              >
                <span className="text-sm font-semibold text-[#0B1F3A]">{lesson.title}</span>
                <span className="text-xs text-emerald-600 font-semibold">Open →</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
