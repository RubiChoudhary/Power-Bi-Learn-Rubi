"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { SUBJECTS } from "@/data/subjects";
import { ALL_LESSONS } from "@/data/lessons";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { makeLessonKey } from "@/utils/formatters";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconBookmark, IconCheck, IconSearch, SubjectIcon } from "@/components/common/Icons";
import { DifficultyLevel } from "@/utils/types";

export default function LibraryPage() {
  const { progress } = useLearningProgress();
  const [query, setQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<"All" | DifficultyLevel>("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "saved">("all");

  const filteredLessons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_LESSONS.filter((lesson) => {
      if (selectedSubject !== "all" && lesson.subjectId !== selectedSubject) return false;
      if (selectedLevel !== "All" && lesson.level !== selectedLevel) return false;

      const key = makeLessonKey(lesson.subjectId, lesson.slug);
      if (statusFilter === "completed" && !progress.completedLessons.includes(key)) return false;
      if (statusFilter === "saved" && !progress.savedLessons.includes(key)) return false;

      if (q) {
        return (
          lesson.title.toLowerCase().includes(q) ||
          lesson.simpleIntro.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [query, selectedSubject, selectedLevel, statusFilter, progress]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Learning Library
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
            Explore All Subjects & Topics
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {ALL_LESSONS.length} structured lessons across 10 core Data Analytics & Power BI subjects.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <IconSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by topic name..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
          >
            <option value="all">All 10 Subjects</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                  selectedLevel === lvl
                    ? "bg-white text-[#0B1F3A] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            {(
              [
                { id: "all", label: "All Topics" },
                { id: "completed", label: `Completed (${progress.completedLessons.length})` },
                { id: "saved", label: `Saved (${progress.savedLessons.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === tab.id
                    ? "bg-[#0B1F3A] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Showing {filteredLessons.length} of {ALL_LESSONS.length} topics
          </span>
        </div>
      </div>

      {/* Subject Cards Quick Jump (shown when unfiltered) */}
      {selectedSubject === "all" && selectedLevel === "All" && statusFilter === "all" && !query.trim() && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SUBJECTS.map((sub, idx) => {
            const subLessons = ALL_LESSONS.filter((l) => l.subjectId === sub.id);
            const doneCount = subLessons.filter((l) =>
              progress.completedLessons.includes(makeLessonKey(l.subjectId, l.slug))
            ).length;
            const pct = subLessons.length ? Math.round((doneCount / subLessons.length) * 100) : 0;
            return (
              <Link
                key={sub.id}
                href={`/library/${sub.id}`}
                className="card-surface card-surface-hover p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: sub.bgTint, color: sub.accentColor }}
                      >
                        <SubjectIcon name={sub.iconName} className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Subject {idx + 1}
                        </span>
                        <h2 className="text-base font-bold text-[#0B1F3A]">{sub.title}</h2>
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      {subLessons.length} topics
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                    {sub.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: sub.accentColor }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#0B1F3A] whitespace-nowrap">
                    {doneCount}/{subLessons.length} done
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Filtered Topic List */}
      {(selectedSubject !== "all" || selectedLevel !== "All" || statusFilter !== "all" || query.trim() !== "") && (
        <div className="space-y-2.5">
          {filteredLessons.length === 0 ? (
            <div className="card-surface p-10 text-center">
              <p className="text-sm font-semibold text-[#0B1F3A]">No matching topics found</p>
              <p className="text-xs text-slate-500 mt-1">
                Try clearing your search or switching level filters.
              </p>
            </div>
          ) : (
            filteredLessons.map((lesson) => {
              const sub = SUBJECTS.find((s) => s.id === lesson.subjectId);
              const key = makeLessonKey(lesson.subjectId, lesson.slug);
              const isDone = progress.completedLessons.includes(key);
              const isSaved = progress.savedLessons.includes(key);
              return (
                <Link
                  key={lesson.id}
                  href={`/library/${lesson.subjectId}/${lesson.slug}`}
                  className="card-surface card-surface-hover p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500">{sub?.shortTitle}</span>
                      <span className="text-slate-300">•</span>
                      <LevelBadge level={lesson.level} />
                      <span className="text-xs text-slate-400">{lesson.estimatedMinutes} min</span>
                    </div>
                    <h3 className="text-base font-bold text-[#0B1F3A] mt-1">{lesson.title}</h3>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{lesson.simpleIntro}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isSaved && (
                      <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600" title="Saved">
                        <IconBookmark className="w-4 h-4" filled />
                      </span>
                    )}
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <IconCheck className="w-3.5 h-3.5" /> Completed
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-[#0B1F3A]">
                        Open Lesson →
                      </span>
                    )}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
