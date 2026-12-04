"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SUBJECTS } from "@/data/subjects";
import { ALL_LESSONS } from "@/data/lessons";
import {
  ALL_INTERVIEW_ENTRIES,
  InterviewEntry,
} from "@/data/interviewQuestions";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { LevelBadge } from "@/components/common/LevelBadge";
import {
  IconArrowRight,
  IconCheck,
  IconInterview,
  IconSearch,
} from "@/components/common/Icons";
import { DifficultyLevel, InterviewCategory } from "@/utils/types";

const CATEGORIES: ("All" | InterviewCategory)[] = [
  "All",
  "Conceptual",
  "Scenario",
  "Technical",
  "Behavioral",
];

const CATEGORY_STYLES: Record<InterviewCategory, string> = {
  Conceptual: "bg-sky-50 text-sky-700 border-sky-200",
  Scenario: "bg-amber-50 text-amber-800 border-amber-200",
  Technical: "bg-violet-50 text-violet-700 border-violet-200",
  Behavioral: "bg-pink-50 text-pink-700 border-pink-200",
};

const PAGE_SIZE = 20;

function InterviewsContent() {
  const searchParams = useSearchParams();
  const initialSubjectParam = searchParams.get("subject");
  const initialSubject =
    initialSubjectParam && SUBJECTS.some((s) => s.id === initialSubjectParam)
      ? initialSubjectParam
      : "all";

  const { progress, toggleInterviewPracticed } = useLearningProgress();
  const practicedIds = useMemo(
    () => progress.practicedInterviews || [],
    [progress.practicedInterviews]
  );

  const [mode, setMode] = useState<"study" | "quiz">("study");

  // Study Bank Filters
  const [query, setQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject);
  const [selectedLevel, setSelectedLevel] = useState<"All" | DifficultyLevel>("All");
  const [selectedCategory, setSelectedCategory] = useState<"All" | InterviewCategory>("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "practiced" | "unpracticed">("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Study Card Toggles
  const [openIntent, setOpenIntent] = useState<Record<string, boolean>>({});
  const [openAnswer, setOpenAnswer] = useState<Record<string, boolean>>({});
  const [inlineMcqPick, setInlineMcqPick] = useState<Record<string, number>>({});

  // Mock Quiz Mode State
  const [quizSubject, setQuizSubject] = useState<string>(initialSubject);
  const [quizLevel, setQuizLevel] = useState<"All" | DifficultyLevel>("All");
  const [quizLength, setQuizLength] = useState<number>(10);
  const [quizSeed, setQuizSeed] = useState<number>(1);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const subjectCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const entry of ALL_INTERVIEW_ENTRIES) {
      counts[entry.subjectId] = (counts[entry.subjectId] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_INTERVIEW_ENTRIES.filter((entry) => {
      if (selectedSubject !== "all" && entry.subjectId !== selectedSubject) return false;
      if (selectedLevel !== "All" && entry.question.difficulty !== selectedLevel) return false;
      if (selectedCategory !== "All" && entry.question.category !== selectedCategory) return false;

      const isPracticed = practicedIds.includes(entry.question.id);
      if (statusFilter === "practiced" && !isPracticed) return false;
      if (statusFilter === "unpracticed" && isPracticed) return false;

      if (q) {
        return (
          entry.question.question.toLowerCase().includes(q) ||
          entry.lessonTitle.toLowerCase().includes(q) ||
          entry.subjectTitle.toLowerCase().includes(q) ||
          entry.question.sampleAnswer.toLowerCase().includes(q) ||
          entry.question.keyPoints.some((kp) => kp.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [
    query,
    selectedSubject,
    selectedLevel,
    selectedCategory,
    statusFilter,
    practicedIds,
  ]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleCount),
    [filteredEntries, visibleCount]
  );

  // Mock Interview Quiz Pool (deterministic shuffle by quizSeed)
  const mockQuizPool = useMemo(() => {
    return ALL_INTERVIEW_ENTRIES.filter((entry) => {
      if (!entry.question.quickCheck) return false;
      if (quizSubject !== "all" && entry.subjectId !== quizSubject) return false;
      if (quizLevel !== "All" && entry.question.difficulty !== quizLevel) return false;
      return true;
    });
  }, [quizSubject, quizLevel]);

  const mockQuizQuestions: InterviewEntry[] = useMemo(() => {
    const copy = [...mockQuizPool];
    // Deterministic seeded shuffle
    let seed = quizSeed * 9301 + 49297;
    for (let i = copy.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = Math.floor((seed / 233280) * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(quizLength, copy.length));
  }, [mockQuizPool, quizLength, quizSeed]);

  const startNewMockQuiz = () => {
    setQuizSeed((s) => s + 1);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const mockScore = mockQuizQuestions.reduce((acc, item) => {
    if (!item.question.quickCheck) return acc;
    return quizAnswers[item.question.id] === item.question.quickCheck.correctIndex
      ? acc + 1
      : acc;
  }, 0);

  const totalPracticed = practicedIds.filter((id) =>
    ALL_INTERVIEW_ENTRIES.some((e) => e.question.id === id)
  ).length;

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-700">
            <IconInterview className="w-4 h-4" />
            Career & Interview Readiness
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
            Data Analyst Interview Prep
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {ALL_INTERVIEW_ENTRIES.length} curated interview questions covering all{" "}
            {SUBJECTS.length} subjects and {ALL_LESSONS.length} lessons—with model answers and mock quizzes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold">
            Practised:{" "}
            <span className="text-emerald-400 font-bold">{totalPracticed}</span> /{" "}
            {ALL_INTERVIEW_ENTRIES.length}
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="inline-flex bg-white border border-slate-200 p-1.5 rounded-2xl shadow-xs">
        <button
          type="button"
          onClick={() => setMode("study")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            mode === "study"
              ? "bg-[#0B1F3A] text-white shadow-xs"
              : "text-slate-600 hover:text-[#0B1F3A]"
          }`}
        >
          Interview Q&amp;A Bank ({ALL_INTERVIEW_ENTRIES.length})
        </button>
        <button
          type="button"
          onClick={() => setMode("quiz")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            mode === "quiz"
              ? "bg-violet-600 text-white shadow-xs"
              : "text-slate-600 hover:text-[#0B1F3A]"
          }`}
        >
          Mock Interview Quiz ({mockQuizPool.length} MCQs)
        </button>
      </div>

      {mode === "study" ? (
        <>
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
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="Search interview questions or keywords..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
                />
              </div>

              <select
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
              >
                <option value="all">
                  All {SUBJECTS.length} Subjects ({ALL_INTERVIEW_ENTRIES.length})
                </option>
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({subjectCounts[s.id] || 0})
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setSelectedLevel(lvl);
                      setVisibleCount(PAGE_SIZE);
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

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      selectedCategory === cat
                        ? "bg-violet-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "unpracticed", label: "To Practise" },
                    { id: "practiced", label: "Practised" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab.id);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      statusFilter === tab.id
                        ? "bg-[#0B1F3A] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
                <span className="text-xs text-slate-500 font-medium ml-1">
                  {filteredEntries.length} questions
                </span>
              </div>
            </div>
          </div>

          {/* Question Cards */}
          {visibleEntries.length === 0 ? (
            <div className="card-surface p-8 text-center space-y-2">
              <p className="text-base font-bold text-[#0B1F3A]">
                No interview questions match your current filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedSubject("all");
                  setSelectedLevel("All");
                  setSelectedCategory("All");
                  setStatusFilter("all");
                }}
                className="text-xs font-semibold text-emerald-600 hover:underline"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleEntries.map((entry) => {
                const iq = entry.question;
                const isPracticed = practicedIds.includes(iq.id);
                const intentVisible = Boolean(openIntent[iq.id]);
                const answerVisible = Boolean(openAnswer[iq.id]);
                const pickedOpt = inlineMcqPick[iq.id];

                return (
                  <div
                    key={iq.id}
                    className={`card-surface p-5 sm:p-6 transition-colors ${
                      isPracticed ? "border-emerald-300 bg-emerald-50/20" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: entry.subjectBgTint,
                            color: entry.subjectAccent,
                          }}
                        >
                          {entry.subjectShortTitle}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                            CATEGORY_STYLES[iq.category]
                          }`}
                        >
                          {iq.category}
                        </span>
                        <LevelBadge level={iq.difficulty} />
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleInterviewPracticed(iq.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border transition-colors ${
                          isPracticed
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <IconCheck className="w-3.5 h-3.5" />
                        <span>{isPracticed ? "Practised" : "Mark Practised"}</span>
                      </button>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-[#0B1F3A] leading-snug">
                      {iq.question}
                    </h2>

                    <div className="mt-2">
                      <Link
                        href={`/library/${entry.subjectId}/${entry.slug}#interview`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        <span>Lesson: {entry.lessonTitle}</span>
                        <IconArrowRight className="w-3 h-3" />
                      </Link>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenIntent((prev) => ({ ...prev, [iq.id]: !prev[iq.id] }))
                        }
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
                      >
                        {intentVisible ? "Hide Interviewer Intent" : "What Interviewers Look For"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenAnswer((prev) => ({ ...prev, [iq.id]: !prev[iq.id] }))
                        }
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
                      >
                        {answerVisible ? "Hide Model Answer" : "Reveal Model Answer"}
                      </button>
                    </div>

                    {intentVisible && (
                      <div className="mt-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 leading-relaxed animate-fade-in">
                        <strong className="block text-[11px] uppercase tracking-wider text-amber-800 mb-1">
                          Interviewer Signal
                        </strong>
                        {iq.whatInterviewerLooksFor}
                      </div>
                    )}

                    {answerVisible && (
                      <div className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 animate-fade-in">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                            Strong Sample Answer
                          </p>
                          <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                            {iq.sampleAnswer}
                          </p>
                        </div>

                        {iq.keyPoints.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/70">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                              Key Points to Hit
                            </p>
                            <ul className="space-y-1">
                              {iq.keyPoints.map((kp) => (
                                <li
                                  key={kp}
                                  className="flex items-start gap-2 text-xs text-slate-700"
                                >
                                  <IconCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>{kp}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {iq.followUpTip && (
                          <div className="p-3 rounded-lg bg-violet-50 border border-violet-100 text-xs text-violet-950">
                            <strong className="text-violet-800">
                              Follow-up & Watch-Out:{" "}
                            </strong>
                            {iq.followUpTip}
                          </div>
                        )}

                        {iq.quickCheck && (
                          <div className="pt-3 border-t border-slate-200/80 space-y-2">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                              Quick Check
                            </p>
                            <p className="text-xs font-semibold text-[#0B1F3A]">
                              {iq.quickCheck.prompt}
                            </p>
                            <div className="space-y-1.5">
                              {iq.quickCheck.options.map((opt, oIdx) => {
                                const picked = pickedOpt === oIdx;
                                const right = oIdx === iq.quickCheck!.correctIndex;
                                let cls =
                                  "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                                if (pickedOpt !== undefined) {
                                  if (right) {
                                    cls =
                                      "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium";
                                  } else if (picked) {
                                    cls =
                                      "bg-rose-50 border-rose-400 text-rose-800";
                                  }
                                }
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() =>
                                      setInlineMcqPick((prev) => ({
                                        ...prev,
                                        [iq.id]: oIdx,
                                      }))
                                    }
                                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-all flex items-center justify-between gap-2 ${cls}`}
                                  >
                                    <span>{opt}</span>
                                    {pickedOpt !== undefined && right && (
                                      <IconCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                            {pickedOpt !== undefined && (
                              <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg p-2.5">
                                <strong className="text-[#0B1F3A]">Why: </strong>
                                {iq.quickCheck.explanation}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {visibleCount < filteredEntries.length && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="px-6 py-2.5 rounded-xl text-xs font-bold bg-white border border-slate-300 text-[#0B1F3A] hover:bg-slate-50 shadow-xs"
                  >
                    Load More ({filteredEntries.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* Mock Interview Quiz Mode */
        <div className="space-y-5">
          <div className="card-surface p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0B1F3A]">
                  Timed-Style Mock Interview Screen
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Configure a custom multiple-choice interview round from our topic question bank.
                </p>
              </div>
              <button
                type="button"
                onClick={startNewMockQuiz}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 text-white hover:bg-violet-700 transition-colors self-start md:self-auto"
              >
                Shuffle New Question Set
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={quizSubject}
                onChange={(e) => {
                  setQuizSubject(e.target.value);
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
              >
                <option value="all">All 10 Subjects</option>
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>

              <select
                value={quizLevel}
                onChange={(e) => {
                  setQuizLevel(e.target.value as "All" | DifficultyLevel);
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
              >
                <option value="All">All Difficulty Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>

              <select
                value={quizLength}
                onChange={(e) => {
                  setQuizLength(Number(e.target.value));
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
              >
                <option value={5}>5 Questions (Quick Round)</option>
                <option value={10}>10 Questions (Standard Screen)</option>
                <option value={15}>15 Questions (Deep Dive)</option>
              </select>
            </div>
          </div>

          {mockQuizQuestions.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-600">
              No quick-check questions match this filter. Try selecting &ldquo;All Difficulty Levels&rdquo;.
            </div>
          ) : (
            <div className="card-surface p-5 sm:p-6 space-y-6">
              {mockQuizQuestions.map((entry, idx) => {
                const qc = entry.question.quickCheck!;
                const picked = quizAnswers[entry.question.id];
                return (
                  <div
                    key={entry.question.id}
                    className="pb-5 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: entry.subjectBgTint,
                            color: entry.subjectAccent,
                          }}
                        >
                          {entry.subjectShortTitle}
                        </span>
                        <LevelBadge level={entry.question.difficulty} />
                      </div>
                      <Link
                        href={`/library/${entry.subjectId}/${entry.slug}#interview`}
                        className="text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        {entry.lessonTitle} →
                      </Link>
                    </div>

                    <p className="text-sm sm:text-base font-bold text-[#0B1F3A]">
                      {idx + 1}. {qc.prompt}
                    </p>

                    <div className="space-y-2">
                      {qc.options.map((opt, oIdx) => {
                        const isPicked = picked === oIdx;
                        const isRight = oIdx === qc.correctIndex;
                        let cls =
                          "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                        if (quizSubmitted) {
                          if (isRight) {
                            cls =
                              "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium";
                          } else if (isPicked) {
                            cls = "bg-rose-50 border-rose-400 text-rose-800";
                          }
                        } else if (isPicked) {
                          cls =
                            "bg-[#0B1F3A] border-[#0B1F3A] text-white font-medium";
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              if (quizSubmitted) return;
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [entry.question.id]: oIdx,
                              }));
                            }}
                            className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all flex items-center justify-between gap-2 ${cls}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isRight && (
                              <IconCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                        <strong className="text-[#0B1F3A]">Explanation: </strong>
                        {qc.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    disabled={Object.keys(quizAnswers).length < mockQuizQuestions.length}
                    onClick={() => setQuizSubmitted(true)}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Submit Mock Interview ({Object.keys(quizAnswers).length}/
                    {mockQuizQuestions.length})
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="text-base font-bold text-[#0B1F3A]">
                      Mock Score: {mockScore} / {mockQuizQuestions.length} (
                      {Math.round((mockScore / mockQuizQuestions.length) * 100)}%)
                    </span>
                    <button
                      type="button"
                      onClick={startNewMockQuiz}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
                    >
                      Try Another Set
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function InterviewsPage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Loading Interview Prep...
        </div>
      }
    >
      <InterviewsContent />
    </Suspense>
  );
}
