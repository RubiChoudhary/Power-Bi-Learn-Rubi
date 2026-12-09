"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { useStudyTrack } from "@/context/StudyTrackContext";
import { partitionSubjectsByTrack } from "@/lib/studyTracks";
import { makeLessonKey } from "@/utils/formatters";
import { LevelBadge } from "@/components/common/LevelBadge";
import {
  IconBookmark,
  IconCheck,
  IconSearch,
  SubjectIcon,
} from "@/components/common/Icons";
import { DifficultyLevel } from "@/utils/types";
import type { LessonSummaryDto, SubjectSummaryDto } from "@/types/curriculum";

export default function LibraryPage() {
  const { progress } = useLearningProgress();
  const { studyTrack } = useStudyTrack();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<"All" | DifficultyLevel>("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "saved">("all");

  const [subjects, setSubjects] = useState<SubjectSummaryDto[]>([]);
  const [subjectsLoading, setSubjectsLoading] = useState(true);
  const [subjectsError, setSubjectsError] = useState<string | null>(null);
  const [subjectsReloadTick, setSubjectsReloadTick] = useState(0);

  const [lessons, setLessons] = useState<LessonSummaryDto[]>([]);
  const [jsLessons, setJsLessons] = useState<LessonSummaryDto[]>([]);
  const [lessonsLoading, setLessonsLoading] = useState(false);
  const [lessonsError, setLessonsError] = useState<string | null>(null);
  const [lessonsReloadTick, setLessonsReloadTick] = useState(0);

  // Debounce keyword search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 200);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch JavaScript lessons when JavaScript track is active
  useEffect(() => {
    if (studyTrack !== "javascript") {
      setJsLessons([]);
      return;
    }

    let cancelled = false;
    fetch("/api/subjects/javascript/lessons?limit=50&sort=order&order=asc")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && json?.success && Array.isArray(json.data?.lessons)) {
          setJsLessons(json.data.lessons as LessonSummaryDto[]);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [studyTrack]);

  // Fetch published subjects from /api/subjects
  useEffect(() => {
    let cancelled = false;

    async function loadSubjects() {
      try {
        const res = await fetch("/api/subjects?limit=50&sort=order&order=asc");
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.success) {
          setSubjectsError(json?.error?.message || "Failed to load subjects.");
          return;
        }
        setSubjects(json.data as SubjectSummaryDto[]);
        setSubjectsError(null);
      } catch {
        if (!cancelled) {
          setSubjectsError("Network error while loading curriculum subjects.");
        }
      } finally {
        if (!cancelled) setSubjectsLoading(false);
      }
    }

    void loadSubjects();
    return () => {
      cancelled = true;
    };
  }, [subjectsReloadTick]);

  const isFiltered =
    selectedSubject !== "all" ||
    selectedLevel !== "All" ||
    statusFilter !== "all" ||
    debouncedQuery.length > 0;

  // Fetch matching published lessons from /api/lessons whenever filters/search are active
  useEffect(() => {
    if (!isFiltered) return;
    let cancelled = false;

    async function loadLessons() {
      try {
        const params = new URLSearchParams({
          limit: "200",
          sort: "order",
          order: "asc",
        });
        if (debouncedQuery) params.set("search", debouncedQuery);
        if (selectedSubject !== "all") params.set("subject", selectedSubject);
        if (selectedLevel !== "All") params.set("level", selectedLevel);

        const res = await fetch(`/api/lessons?${params.toString()}`);
        const json = await res.json();
        if (cancelled) return;

        if (!res.ok || !json.success) {
          setLessonsError(json?.error?.message || "Failed to load lessons.");
          return;
        }
        setLessons(json.data as LessonSummaryDto[]);
        setLessonsError(null);
      } catch {
        if (!cancelled) {
          setLessonsError("Network error while searching lessons.");
        }
      } finally {
        if (!cancelled) setLessonsLoading(false);
      }
    }

    void loadLessons();
    return () => {
      cancelled = true;
    };
  }, [isFiltered, debouncedQuery, selectedSubject, selectedLevel, lessonsReloadTick]);

  const totalTopicsCount = useMemo(
    () => subjects.reduce((sum, sub) => sum + sub.lessonCount, 0),
    [subjects]
  );

  const filteredLessons = useMemo(() => {
    if (!isFiltered) return [];
    return lessons.filter((lesson) => {
      const key = makeLessonKey(lesson.subjectSlug, lesson.slug);
      if (statusFilter === "completed" && !progress.completedLessons.includes(key)) {
        return false;
      }
      if (statusFilter === "saved" && !progress.savedLessons.includes(key)) {
        return false;
      }
      return true;
    });
  }, [isFiltered, lessons, statusFilter, progress.completedLessons, progress.savedLessons]);

  const triggerLessonsReload = () => {
    setLessonsLoading(true);
    setLessonsError(null);
    setLessonsReloadTick((t) => t + 1);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Learning Library
          </span>
          <h1 className="page-heading text-[#0B1F3A] mt-1">
            Explore All Subjects &amp; Topics
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {totalTopicsCount > 0
              ? `${totalTopicsCount} structured lessons across ${subjects.length} core Data Analytics & Power BI subjects.`
              : "Browse structured Data Analytics & Power BI lessons."}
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
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim()) setLessonsLoading(true);
              }}
              placeholder="Filter by topic name..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>

          <select
            value={selectedSubject}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              if (e.target.value !== "all") setLessonsLoading(true);
            }}
            className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
          >
            <option value="all">
              All {subjects.length > 0 ? subjects.length : ""} Subjects
            </option>
            {subjects.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setSelectedLevel(lvl);
                  if (lvl !== "All") setLessonsLoading(true);
                }}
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
                onClick={() => {
                  setStatusFilter(tab.id);
                  if (tab.id !== "all") setLessonsLoading(true);
                }}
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
            {isFiltered
              ? `Showing ${filteredLessons.length} matching topics`
              : `${subjects.length} subjects • ${totalTopicsCount} topics`}
          </span>
        </div>
      </div>

      {/* Subject Cards Quick Jump (shown when unfiltered) */}
      {!isFiltered && (
        <>
          {subjectsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card-surface p-5 h-40 animate-pulse bg-slate-100/70" />
              ))}
            </div>
          ) : subjectsError ? (
            <div className="card-surface p-8 text-center space-y-3 border border-rose-200 bg-rose-50/40">
              <p className="text-sm font-bold text-rose-800">{subjectsError}</p>
              <button
                type="button"
                onClick={() => {
                  setSubjectsLoading(true);
                  setSubjectsError(null);
                  setSubjectsReloadTick((t) => t + 1);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
              >
                Retry Loading Subjects
              </button>
            </div>
          ) : subjects.length === 0 ? (
            <div className="card-surface p-10 text-center">
              <p className="text-sm font-semibold text-[#0B1F3A]">
                No published subjects available yet
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Seed or publish subjects in PostgreSQL to display the library.
              </p>
            </div>
          ) : (
            (() => {
              const { primaryLabel, secondaryLabel, primary, secondary } =
                partitionSubjectsByTrack(subjects, studyTrack);

              const renderSubjectGrid = (items: SubjectSummaryDto[]) => (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.map((sub, idx) => {
                    const doneCount = progress.completedLessons.filter((k) =>
                      k.startsWith(`${sub.slug}/`)
                    ).length;
                    const pct = sub.lessonCount
                      ? Math.round((doneCount / sub.lessonCount) * 100)
                      : 0;
                    return (
                      <Link
                        key={sub.id}
                        href={`/library/${sub.slug}`}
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
                              {sub.lessonCount} topics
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
                            {doneCount}/{sub.lessonCount} done
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              );

              return (
                <div className="space-y-8">
                  {studyTrack === "javascript" && jsLessons.length > 0 ? (
                    <section className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-extrabold text-[#0B1F3A]">
                          JavaScript Topics ({jsLessons.length})
                        </h2>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          Your Focus
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {jsLessons.map((lesson, idx) => {
                          const key = makeLessonKey("javascript", lesson.slug);
                          const isDone = progress.completedLessons.includes(key);
                          return (
                            <Link
                              key={lesson.id}
                              href={`/library/javascript/${lesson.slug}`}
                              className="card-surface card-surface-hover p-5 flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2 mb-2">
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                                    Topic {idx + 1}
                                  </span>
                                  <LevelBadge level={lesson.level} />
                                </div>
                                <h3 className="text-sm font-bold text-[#0B1F3A]">
                                  {lesson.title}
                                </h3>
                                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                                  {lesson.simpleIntro}
                                </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                                <span className="text-slate-500">
                                  {lesson.estimatedMinutes} min
                                </span>
                                <span
                                  className={`font-bold ${
                                    isDone ? "text-emerald-600" : "text-[#0B1F3A]"
                                  }`}
                                >
                                  {isDone ? "Completed ✓" : "Start Lesson →"}
                                </span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </section>
                  ) : (
                    primary.length > 0 && (
                      <section className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="text-base font-extrabold text-[#0B1F3A]">
                            {primaryLabel}
                          </h2>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                            Your Focus
                          </span>
                        </div>
                        {renderSubjectGrid(primary)}
                      </section>
                    )
                  )}

                  {secondary.length > 0 && (
                    <section className="space-y-3">
                      <h2 className="text-base font-extrabold text-[#0B1F3A]">
                        {secondaryLabel}
                      </h2>
                      {renderSubjectGrid(secondary)}
                    </section>
                  )}
                </div>
              );
            })()
          )}
        </>
      )}

      {/* Filtered Topic List */}
      {isFiltered && (
        <div className="space-y-2.5">
          {lessonsLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card-surface p-5 h-24 animate-pulse bg-slate-100/70" />
              ))}
            </div>
          ) : lessonsError ? (
            <div className="card-surface p-8 text-center space-y-3 border border-rose-200 bg-rose-50/40">
              <p className="text-sm font-bold text-rose-800">{lessonsError}</p>
              <button
                type="button"
                onClick={triggerLessonsReload}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white"
              >
                Retry Search
              </button>
            </div>
          ) : filteredLessons.length === 0 ? (
            <div className="card-surface p-10 text-center">
              <p className="text-sm font-semibold text-[#0B1F3A]">No matching topics found</p>
              <p className="text-xs text-slate-500 mt-1">
                Try clearing your search or switching level filters.
              </p>
            </div>
          ) : (
            filteredLessons.map((lesson) => {
              const key = makeLessonKey(lesson.subjectSlug, lesson.slug);
              const isDone = progress.completedLessons.includes(key);
              const isSaved = progress.savedLessons.includes(key);
              return (
                <Link
                  key={lesson.id}
                  href={`/library/${lesson.subjectSlug}/${lesson.slug}`}
                  className="card-surface card-surface-hover p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500">
                        {lesson.subjectShortTitle}
                      </span>
                      <span className="text-slate-300">•</span>
                      <LevelBadge level={lesson.level} />
                      <span className="text-xs text-slate-400">
                        {lesson.estimatedMinutes} min
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0B1F3A] mt-1">{lesson.title}</h3>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">
                      {lesson.simpleIntro}
                    </p>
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
