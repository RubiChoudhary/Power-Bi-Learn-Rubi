"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { ApiClientError, apiClient, getApiErrorMessage } from "@/lib/apiClient";
import { makeLessonKey } from "@/utils/formatters";
import { LevelBadge } from "@/components/common/LevelBadge";
import { VisualDiagram } from "@/components/sections/VisualDiagram";
import { InteractiveActivityBox } from "@/components/sections/InteractiveActivityBox";
import { KnowledgeCheckQuiz } from "@/components/sections/KnowledgeCheckQuiz";
import { InterviewQuestionsSection } from "@/components/sections/InterviewQuestionsSection";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBookmark,
  IconCheck,
} from "@/components/common/Icons";
import type { LessonDetailDto } from "@/types/curriculum";
import type { SubjectId } from "@/utils/types";

function LessonPageContent() {
  const params = useParams<{ subject: string; topic: string }>();
  const subjectSlug = params.subject;
  const slug = params.topic;

  const { user } = useAuth();
  const toast = useToast();
  const {
    progress,
    isHydrated,
    progressRecordsByKey,
    markVisited,
    updateReadingProgress,
    toggleComplete,
    toggleSaved,
    recordQuizScore,
    toggleInterviewPracticed,
  } = useLearningProgress();

  const [lesson, setLesson] = useState<LessonDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const maxSentPctRef = useRef(0);

  const lessonKey = makeLessonKey(subjectSlug, slug);

  useEffect(() => {
    let cancelled = false;

    async function loadLesson() {
      try {
        const data = await apiClient.get<LessonDetailDto>(
          `/api/lessons/${encodeURIComponent(slug)}?subject=${encodeURIComponent(subjectSlug)}`
        );
        if (cancelled) return;

        setLesson(data);
        setNotFound(false);
        setError(null);
      } catch (err) {
        if (cancelled) return;

        if (err instanceof ApiClientError && err.status === 404) {
          setNotFound(true);
          setLesson(null);
          setError(null);
          return;
        }

        const message = getApiErrorMessage(err, "Failed to load lesson.");
        setError(message);
        toast.error(message, "Unable to load lesson");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadLesson();
    return () => {
      cancelled = true;
    };
  }, [subjectSlug, slug, reloadTick, toast]);

  useEffect(() => {
    if (isHydrated && lesson) {
      markVisited(lessonKey, lesson.id);
    }
  }, [isHydrated, lessonKey, lesson, markVisited]);

  // Track upward reading progress via scroll + periodic active-tab heartbeat (30s) when authenticated
  useEffect(() => {
    if (!lesson) return;
    const lessonId = lesson.id;

    const handleScroll = () => {
      const doc = document.documentElement;
      const totalScrollable = doc.scrollHeight - window.innerHeight;
      if (totalScrollable <= 0) return;
      const pct = Math.min(
        100,
        Math.max(0, Math.round((window.scrollY / totalScrollable) * 100))
      );
      setScrollPct((prev) => Math.max(prev, pct));
      if (
        user &&
        (pct >= maxSentPctRef.current + 10 ||
          (pct === 100 && maxSentPctRef.current < 100))
      ) {
        maxSentPctRef.current = pct;
        void updateReadingProgress(lessonKey, lessonId, {
          readingProgressPct: pct,
        });
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    const heartbeatTimer = user
      ? setInterval(() => {
          if (document.visibilityState === "visible") {
            void updateReadingProgress(lessonKey, lessonId, {
              activeHeartbeat: true,
            });
          }
        }, 30000)
      : null;

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (heartbeatTimer) clearInterval(heartbeatTimer);
    };
  }, [lesson, user, lessonKey, updateReadingProgress]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse pb-12">
        <div className="card-surface p-8 h-60 bg-slate-100/70" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="card-surface p-6 h-40 bg-slate-100/70" />
          <div className="card-surface p-6 h-40 bg-slate-100/70" />
        </div>
        <div className="card-surface p-6 h-64 bg-slate-100/70" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto card-surface p-8 text-center space-y-3 border border-rose-200 bg-rose-50/40">
        <h1 className="text-lg font-bold text-rose-800">Unable to load lesson</h1>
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

  if (notFound || !lesson) {
    return (
      <div className="card-surface p-8 text-center">
        <h1 className="text-xl font-bold text-[#0B1F3A]">Lesson Not Found</h1>
        <Link href="/library" className="text-sm font-semibold text-emerald-600 mt-3 inline-block">
          ← Back to Learning Library
        </Link>
      </div>
    );
  }

  const isCompleted = progress.completedLessons.includes(lessonKey);
  const isSaved = progress.savedLessons.includes(lessonKey);
  const existingScore = progress.quizScores[lessonKey];
  const savedReadingPct = progressRecordsByKey[lessonKey]?.readingProgressPct ?? 0;
  const readingPct = isCompleted
    ? 100
    : Math.max(savedReadingPct, scrollPct);
  const { prev, next } = lesson.adjacent;
  const related = lesson.relatedSlugs || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Subtle Reading Progress Bar */}
      <div className="sticky top-16 z-10 -mx-1 px-1 py-1 bg-[#F8FAFC]/90 backdrop-blur-xs">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1">
          <span>Reading Progress</span>
          <span className="text-[#0B1F3A]">{readingPct}%</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${readingPct}%` }}
          />
        </div>
      </div>

      {/* Breadcrumb Navigation */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#0B1F3A]">Dashboard</Link>
        <span>/</span>
        <Link href="/library" className="hover:text-[#0B1F3A]">Library</Link>
        <span>/</span>
        <Link href={`/library/${lesson.subjectSlug}`} className="hover:text-[#0B1F3A]">
          {lesson.subjectShortTitle}
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#0B1F3A] truncate">{lesson.title}</span>
      </nav>

      {/* Lesson Header Card */}
      <header className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-xs font-bold px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: lesson.subjectBgTint,
                color: lesson.subjectAccentColor,
              }}
            >
              {lesson.subjectTitle}
            </span>
            <LevelBadge level={lesson.level} />
            <span className="text-xs text-slate-500 font-medium">
              • {lesson.estimatedMinutes} min read &amp; practice
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSaved(lessonKey, lesson.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                isSaved
                  ? "bg-amber-50 border-amber-300 text-amber-700"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <IconBookmark className="w-3.5 h-3.5" filled={isSaved} />
              <span>{isSaved ? "Saved" : "Save"}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleComplete(lessonKey, lesson.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                isCompleted
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
              }`}
            >
              <IconCheck className="w-3.5 h-3.5" />
              <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
          {lesson.title}
        </h1>

        {/* 1. Simple Introduction */}
        <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-emerald-50/40 border border-slate-200">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
            1. In Plain English
          </p>
          <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
            {lesson.simpleIntro}
          </p>
        </div>

        {/* Quick-Jump Lesson Stepper */}
        <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-slate-100">
            {[
            { href: "#why", key: "why", label: "Why It Matters" },
            { href: "#visual", key: "visual", label: "Visual" },
            { href: "#steps", key: "steps", label: "Step-by-Step" },
            { href: "#example", key: "example", label: "Example" },
            { href: "#mistakes", key: "mistakes", label: "Mistakes" },
            { href: "#practice", key: "practice", label: "Practice" },
            { href: "#quiz", key: "quiz", label: "Quiz" },
            { href: "#interview", key: "interview", label: "Interview" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => {
                if (user) {
                  void updateReadingProgress(lessonKey, lesson.id, {
                    lastSectionKey: item.key,
                  });
                }
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600 hover:bg-[#0B1F3A] hover:text-white transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </header>

      {/* 2. Why It Matters & 3. Real-Life Example */}
      <section id="why" className="grid grid-cols-1 md:grid-cols-2 gap-5 scroll-mt-20">
        <div className="card-surface p-5 sm:p-6">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B1F3A] bg-slate-100 px-2.5 py-0.5 rounded-full">
            2. Why It Matters
          </span>
          <h2 className="text-base font-bold text-[#0B1F3A] mt-2.5">
            Where Data Analysts Use This
          </h2>
          <p className="text-sm text-slate-700 mt-2 leading-relaxed">{lesson.whyItMatters}</p>
        </div>

        <div className="card-surface p-5 sm:p-6 border-l-4 border-l-emerald-500">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
            3. Real-Life Example • {lesson.realLifeExample.industry}
          </span>
          <h2 className="text-base font-bold text-[#0B1F3A] mt-2.5">
            Business Scenario
          </h2>
          <p className="text-sm text-slate-700 mt-2 leading-relaxed">
            {lesson.realLifeExample.scenario}
          </p>
        </div>
      </section>

      {/* 4. Visual Explanation */}
      <section id="visual" className="scroll-mt-20">
        <VisualDiagram
          visual={lesson.visual}
          subjectId={lesson.subjectSlug as SubjectId}
        />
      </section>

      {/* 5. Step-by-Step Explanation */}
      <section id="steps" className="card-surface p-5 sm:p-6 scroll-mt-20">
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
          5. Step-by-Step Breakdown
        </span>
        <h2 className="text-lg font-bold text-[#0B1F3A] mt-2 mb-4">
          How It Works in Practice
        </h2>
        <div className="space-y-3">
          {lesson.stepByStep.map((step, i) => (
            <div
              key={i}
              className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-100"
            >
              <div className="w-7 h-7 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A]">{step.stepTitle}</h3>
                <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Practical Example */}
      <section id="example" className="card-surface p-5 sm:p-6 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full">
              6. Practical Example
            </span>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-1.5">
              {lesson.practicalExample.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-semibold">
              {lesson.practicalExample.language}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(lesson.practicalExample.code);
                setCopiedCode(true);
                setTimeout(() => setCopiedCode(false), 1800);
              }}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              {copiedCode ? "Copied ✓" : "Copy"}
            </button>
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-[#0B1F3A] text-emerald-300 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
          <code>{lesson.practicalExample.code}</code>
        </pre>

        {(lesson.practicalExample.inputPreview || lesson.practicalExample.outputPreview) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {lesson.practicalExample.inputPreview && (
              <div className="rounded-xl border border-slate-200 overflow-x-auto">
                <p className="px-3 py-1.5 bg-slate-100 text-[11px] font-bold uppercase text-slate-600">
                  Sample Input
                </p>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50">
                    <tr>
                      {lesson.practicalExample.inputPreview.headers.map((h) => (
                        <th key={h} className="px-3 py-2 font-semibold text-[#0B1F3A]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lesson.practicalExample.inputPreview.rows.map((r, i) => (
                      <tr key={i}>
                        {r.map((c, j) => (
                          <td key={j} className="px-3 py-2 font-mono text-slate-700">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {lesson.practicalExample.outputPreview && (
              <div className="rounded-xl border border-emerald-200 overflow-x-auto">
                <p className="px-3 py-1.5 bg-emerald-50 text-[11px] font-bold uppercase text-emerald-700">
                  Expected Output
                </p>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-emerald-200 bg-emerald-50/40">
                    <tr>
                      {lesson.practicalExample.outputPreview.headers.map((h) => (
                        <th key={h} className="px-3 py-2 font-semibold text-[#0B1F3A]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-100">
                    {lesson.practicalExample.outputPreview.rows.map((r, i) => (
                      <tr key={i}>
                        {r.map((c, j) => (
                          <td key={j} className="px-3 py-2 font-mono text-slate-800">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <p className="text-sm text-slate-700 mt-3.5 leading-relaxed">
          {lesson.practicalExample.explanation}
        </p>
      </section>

      {/* 7. Common Mistakes */}
      <section id="mistakes" className="card-surface p-5 sm:p-6 scroll-mt-20">
        <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full">
          7. Common Beginner Mistakes
        </span>
        <h2 className="text-lg font-bold text-[#0B1F3A] mt-2 mb-3">
          What to Watch Out For
        </h2>
        <div className="space-y-3">
          {lesson.commonMistakes.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200"
            >
              <div>
                <p className="text-xs font-bold text-rose-700">✕ Common Mistake</p>
                <p className="text-sm text-slate-700 mt-1">{item.mistake}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-700">✓ Analyst Fix</p>
                <p className="text-sm text-slate-700 mt-1">{item.fix}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Activity */}
      <section>
        <InteractiveActivityBox activity={lesson.interactiveActivity} />
      </section>

      {/* 8. Practice Exercise */}
      <section id="practice" className="card-surface p-5 sm:p-6 scroll-mt-20">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
          8. Practice Exercise
        </span>
        <h2 className="text-lg font-bold text-[#0B1F3A] mt-2">Try It Yourself</h2>
        <p className="text-sm text-slate-700 mt-2 leading-relaxed">
          {lesson.practiceExercise.prompt}
        </p>

        <div className="flex flex-wrap gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            {showHint ? "Hide Hint" : "Show Hint"}
          </button>
          <button
            type="button"
            onClick={() => setShowSolution((v) => !v)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
          >
            {showSolution ? "Hide Solution" : "Reveal Solution"}
          </button>
        </div>

        {showHint && (
          <div className="mt-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>Hint:</strong> {lesson.practiceExercise.hint}
          </div>
        )}
        {showSolution && (
          <div className="mt-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-950 font-medium">
            <strong>Solution:</strong> {lesson.practiceExercise.solution}
          </div>
        )}
      </section>

      {/* Learning Resources (if attached in DB) */}
      {lesson.resources.length > 0 && (
        <section className="card-surface p-5 sm:p-6">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full">
            Additional Resources
          </span>
          <h2 className="text-lg font-bold text-[#0B1F3A] mt-2 mb-3">
            Reference Materials
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {lesson.resources.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 flex items-center justify-between gap-2 text-xs font-semibold text-[#0B1F3A]"
              >
                <span className="truncate">{res.title}</span>
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">
                  {res.resourceType}
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 9. Knowledge Check */}
      {lesson.quiz && lesson.quiz.questions.length > 0 && (
        <section id="quiz" className="scroll-mt-20">
          <KnowledgeCheckQuiz
            quiz={lesson.quiz}
            lessonKey={lessonKey}
            existingScore={existingScore}
            onScoreSubmit={(score, total) => {
              recordQuizScore(lessonKey, score, total);
            }}
          />
        </section>
      )}

      {/* 10. Interview Questions */}
      {lesson.interviewQuestions.length > 0 && (
        <section id="interview" className="scroll-mt-20">
          <InterviewQuestionsSection
            questions={lesson.interviewQuestions}
            practicedIds={progress.practicedInterviews || []}
            onTogglePracticed={toggleInterviewPracticed}
          />
        </section>
      )}

      {/* 11. Key Takeaways */}
      <section className="rounded-2xl bg-[#0B1F3A] text-white p-6">
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
          Key Takeaways
        </span>
        <h2 className="text-lg font-bold mt-1 mb-3">Remember These Core Points</h2>
        <ul className="space-y-2">
          {lesson.keyTakeaways.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-sm text-slate-200">
              <IconCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-300">
            {isCompleted ? "Great job—you've completed this topic!" : "Finished reading and practising?"}
          </span>
          <button
            type="button"
            onClick={() => toggleComplete(lessonKey, lesson.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              isCompleted
                ? "bg-emerald-500 text-[#061326]"
                : "bg-white text-[#0B1F3A] hover:bg-emerald-400"
            }`}
          >
            {isCompleted ? "✓ Completed" : "Mark Lesson Complete"}
          </button>
        </div>
      </section>

      {/* Related Topic Recommendations */}
      {related.length > 0 && (
        <section className="card-surface p-5">
          <h3 className="text-sm font-bold text-[#0B1F3A] mb-3">Related Topics</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {related.map((rel) => (
              <Link
                key={`${rel.subjectId}-${rel.slug}`}
                href={`/library/${rel.subjectId}/${rel.slug}`}
                className="p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all text-sm font-semibold text-[#0B1F3A] flex items-center justify-between"
              >
                <span className="truncate">{rel.title}</span>
                <IconArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Previous & Next Lesson Navigation */}
      <nav className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        {prev ? (
          <Link
            href={`/library/${prev.subjectSlug}/${prev.slug}`}
            className="card-surface card-surface-hover p-4 flex items-center gap-3 flex-1"
          >
            <IconArrowLeft className="w-4 h-4 text-slate-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase text-slate-400">Previous</p>
              <p className="text-sm font-bold text-[#0B1F3A] truncate">{prev.title}</p>
            </div>
          </Link>
        ) : (
          <div className="flex-1" />
        )}

        {next && (
          <Link
            href={`/library/${next.subjectSlug}/${next.slug}`}
            className="card-surface card-surface-hover p-4 flex items-center justify-end gap-3 flex-1 text-right"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase text-emerald-600">Next Lesson</p>
              <p className="text-sm font-bold text-[#0B1F3A] truncate">{next.title}</p>
            </div>
            <IconArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
          </Link>
        )}
      </nav>
    </div>
  );
}

export default function LessonPage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Loading lesson...
        </div>
      }
    >
      <LessonPageContent />
    </Suspense>
  );
}
