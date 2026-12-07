"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { useToast } from "@/context/ToastContext";
import { ApiClientError, apiClient, getApiErrorMessage } from "@/lib/apiClient";
import { makeLessonKey } from "@/utils/formatters";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconCheck, SubjectIcon } from "@/components/common/Icons";
import { DifficultyLevel } from "@/utils/types";
import type { LessonSummaryDto, SubjectSummaryDto } from "@/types/curriculum";

function SubjectPageContent() {
  const params = useParams<{ subject: string }>();
  const subjectSlug = params.subject;
  const { progress } = useLearningProgress();
  const toast = useToast();
  const [levelFilter, setLevelFilter] = useState<"All" | DifficultyLevel>("All");

  const [subject, setSubject] = useState<SubjectSummaryDto | null>(null);
  const [lessons, setLessons] = useState<LessonSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadSubjectLessons() {
      try {
        const query = new URLSearchParams({ limit: "150", sort: "order", order: "asc" });
        if (levelFilter !== "All") query.set("level", levelFilter);

        const data = await apiClient.get<{
          subject: SubjectSummaryDto;
          lessons: LessonSummaryDto[];
        }>(
          `/api/subjects/${encodeURIComponent(subjectSlug)}/lessons?${query.toString()}`
        );
        if (cancelled) return;

        setSubject(data.subject);
        setLessons(data.lessons);
        setNotFound(false);
        setError(null);
      } catch (err) {
        if (cancelled) return;

        if (err instanceof ApiClientError && err.status === 404) {
          setNotFound(true);
          setSubject(null);
          setLessons([]);
          setError(null);
          return;
        }

        const message = getApiErrorMessage(err, "Failed to load subject.");
        setError(message);
        toast.error(message, "Unable to load subject");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadSubjectLessons();
    return () => {
      cancelled = true;
    };
  }, [subjectSlug, levelFilter, reloadTick, toast]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="card-surface p-8 h-52 bg-slate-100/70" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card-surface p-5 h-24 bg-slate-100/70" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-surface p-8 text-center space-y-3 border border-rose-200 bg-rose-50/40">
        <h1 className="text-lg font-bold text-rose-800">Unable to load subject</h1>
        <p className="text-sm text-rose-700 max-w-xl mx-auto">{error}</p>
        <div className="flex justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              setReloadTick((t) => t + 1);
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white"
          >
            Retry
          </button>
          <Link
            href="/library"
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 text-slate-700"
          >
            ← Back to Library
          </Link>
        </div>
      </div>
    );
  }

  if (notFound || !subject) {
    return (
      <div className="card-surface p-8 text-center">
        <h1 className="text-xl font-bold text-[#0B1F3A]">Subject Not Found</h1>
        <Link href="/library" className="text-sm font-semibold text-emerald-600 mt-3 inline-block">
          ← Back to Learning Library
        </Link>
      </div>
    );
  }

  const totalCount = subject.lessonCount;
  const completedCount = progress.completedLessons.filter((k) =>
    k.startsWith(`${subject.slug}/`)
  ).length;
  const pct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#0B1F3A]">Dashboard</Link>
        <span>/</span>
        <Link href="/library" className="hover:text-[#0B1F3A]">Library</Link>
        <span>/</span>
        <span className="font-semibold text-[#0B1F3A]">{subject.title}</span>
      </nav>

      {/* Subject Hero */}
      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: subject.bgTint, color: subject.accentColor }}
              >
                <SubjectIcon name={subject.iconName} className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  {subject.levelRange}
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                  {subject.title}
                </h1>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{subject.description}</p>
            <div className="pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                What You Will Master
              </p>
              <ul className="space-y-1.5">
                {subject.outcomes.map((out) => (
                  <li key={out} className="flex items-start gap-2 text-xs text-slate-700">
                    <IconCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:w-64 p-5 rounded-2xl bg-slate-50 border border-slate-200 shrink-0">
            <p className="text-xs font-semibold text-slate-500">Subject Progress</p>
            <p className="text-3xl font-bold text-[#0B1F3A] mt-1">{pct}%</p>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mt-3">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: subject.accentColor }}
              />
            </div>
            <p className="text-xs text-slate-600 mt-2.5">
              {completedCount} of {totalCount} topics completed
            </p>
            <Link
              href={`/interviews?subject=${subject.slug}`}
              className="mt-4 inline-flex items-center justify-center w-full px-3.5 py-2 rounded-xl text-xs font-bold bg-violet-600 text-white hover:bg-violet-700 transition-colors"
            >
              {subject.shortTitle} Interview Questions →
            </Link>
          </div>
        </div>
      </div>

      {/* Level Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#0B1F3A]">
          Topics in This Subject ({lessons.length})
        </h2>
        <div className="inline-flex bg-white border border-slate-200 p-1 rounded-xl">
          {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setLevelFilter(lvl);
                setLoading(true);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                levelFilter === lvl
                  ? "bg-[#0B1F3A] text-white"
                  : "text-slate-600 hover:text-[#0B1F3A]"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Ordered Topics */}
      {lessons.length === 0 ? (
        <div className="card-surface p-8 text-center">
          <p className="text-sm font-semibold text-[#0B1F3A]">
            No published topics match this filter
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Try switching the difficulty filter to &ldquo;All&rdquo;.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson, idx) => {
            const key = makeLessonKey(lesson.subjectSlug, lesson.slug);
            const isDone = progress.completedLessons.includes(key);
            const quiz = progress.quizScores[key];

            return (
              <Link
                key={lesson.id}
                href={`/library/${lesson.subjectSlug}/${lesson.slug}`}
                className="card-surface card-surface-hover p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                      isDone
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-[#0B1F3A]"
                    }`}
                  >
                    {isDone ? <IconCheck className="w-4 h-4" /> : idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0B1F3A]">{lesson.title}</h3>
                      <LevelBadge level={lesson.level} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {lesson.simpleIntro}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  {quiz && (
                    <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                      Quiz: {quiz.score}/{quiz.total}
                    </span>
                  )}
                  <span className="text-xs text-slate-500">{lesson.estimatedMinutes} min</span>
                  <span
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
                      isDone
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-[#0B1F3A] text-white"
                    }`}
                  >
                    {isDone ? "Review" : "Learn"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SubjectPage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Loading subject...
        </div>
      }
    >
      <SubjectPageContent />
    </Suspense>
  );
}
