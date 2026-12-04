"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { LevelBadge } from "@/components/common/LevelBadge";
import {
  IconArrowRight,
  IconCheck,
  IconInterview,
  IconSearch,
} from "@/components/common/Icons";
import { DifficultyLevel, InterviewCategory } from "@/utils/types";
import type {
  InterviewAttemptDetailDto,
  InterviewAttemptStartDto,
  InterviewHubSummaryDto,
  InterviewQuestionPublicDto,
} from "@/types/career";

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
  const initialSubject = searchParams.get("subject") || "all";
  const { user, refreshSession } = useAuth();
  const { progress, toggleInterviewPracticed } = useLearningProgress();
  const practicedIds = progress.practicedInterviews || [];

  const [mode, setMode] = useState<"study" | "quiz">("study");

  // Hub metadata & Study Bank state
  const [hub, setHub] = useState<InterviewHubSummaryDto | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestionPublicDto[]>([]);
  const [totalMatching, setTotalMatching] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Filters
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject);
  const [selectedLevel, setSelectedLevel] = useState<"All" | DifficultyLevel>(
    "All"
  );
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | InterviewCategory
  >("All");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "practiced" | "unpracticed"
  >("all");

  // Card Toggles & inline single quick check state
  const [openIntent, setOpenIntent] = useState<Record<string, boolean>>({});
  const [openAnswer, setOpenAnswer] = useState<Record<string, boolean>>({});
  const [inlinePicked, setInlinePicked] = useState<Record<string, string>>({});
  const [inlineResult, setInlineResult] = useState<
    Record<
      string,
      {
        isCorrect: boolean;
        correctOptionId: string | null;
        explanation: string;
      }
    >
  >({});

  // Mock Interview Mode State
  const [quizSubject, setQuizSubject] = useState<string>(initialSubject);
  const [quizLevel, setQuizLevel] = useState<"All" | DifficultyLevel>("All");
  const [quizLength, setQuizLength] = useState<number>(10);
  const [mockAttempt, setMockAttempt] =
    useState<InterviewAttemptStartDto | null>(null);
  const [mockAnswers, setMockAnswers] = useState<Record<string, string>>({});
  const [mockResult, setMockResult] =
    useState<InterviewAttemptDetailDto | null>(null);
  const [mockBusy, setMockBusy] = useState(false);
  const [mockError, setMockError] = useState<string | null>(null);
  const [mockHistory, setMockHistory] = useState<InterviewAttemptDetailDto[]>(
    []
  );

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 220);
    return () => clearTimeout(t);
  }, [query]);

  // Fetch Hub Summary
  useEffect(() => {
    let cancelled = false;
    fetch("/api/interviews", { credentials: "include", cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null;
        const json = await res.json();
        return json.success ? (json.data as InterviewHubSummaryDto) : null;
      })
      .then((data) => {
        if (!cancelled && data) setHub(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, practicedIds.length]);

  // Fetch Paginated Questions
  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (debouncedQuery) params.set("search", debouncedQuery);
    if (selectedSubject !== "all") params.set("subject", selectedSubject);
    if (selectedLevel !== "All") params.set("difficulty", selectedLevel);
    if (selectedCategory !== "All") params.set("category", selectedCategory);
    if (statusFilter !== "all") params.set("status", statusFilter);

    fetch(`/api/interviews/questions?${params.toString()}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.success) {
          setError(
            json?.error?.message || "Failed to load interview questions."
          );
          return;
        }
        const items = json.data as InterviewQuestionPublicDto[];
        setQuestions((prev) => (page === 1 ? items : [...prev, ...items]));
        setTotalMatching(json?.meta?.total ?? items.length);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Network error while loading interview questions.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setLoadingMore(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    page,
    debouncedQuery,
    selectedSubject,
    selectedLevel,
    selectedCategory,
    statusFilter,
    reloadTick,
  ]);

  // Load Mock Interview History when entering mock mode & signed in
  useEffect(() => {
    if (mode !== "quiz" || !user) return;
    let cancelled = false;

    fetch("/api/interviews/history?mode=MOCK_QUIZ&limit=10", {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (res.status === 401) {
          await refreshSession();
          return;
        }
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && json.success && json.data?.attempts) {
          setMockHistory(json.data.attempts as InterviewAttemptDetailDto[]);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [mode, user, refreshSession]);

  const handleInlineQuickCheck = async (
    iq: InterviewQuestionPublicDto,
    optionId: string
  ) => {
    if (!user || inlineResult[iq.id]) return;
    setInlinePicked((prev) => ({ ...prev, [iq.id]: optionId }));

    try {
      const startRes = await fetch("/api/interviews/mcq-attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mode: "LESSON_QUICK_CHECK",
          questionIds: [iq.id],
          count: 1,
        }),
      });
      if (!startRes.ok) return;
      const startJson = await startRes.json();
      if (!startJson.success) return;

      const attempt = startJson.data as InterviewAttemptStartDto;
      const submitRes = await fetch(
        `/api/interviews/mcq-attempts/${encodeURIComponent(attempt.id)}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            answers: [{ questionId: iq.id, selectedOptionId: optionId }],
          }),
        }
      );
      if (!submitRes.ok) return;
      const submitJson = await submitRes.json();
      const review = (submitJson.data as InterviewAttemptDetailDto)
        .responses?.[0];
      if (review) {
        setInlineResult((prev) => ({
          ...prev,
          [iq.id]: {
            isCorrect: review.isCorrect,
            correctOptionId: review.correctOptionId,
            explanation: review.explanation,
          },
        }));
      }
    } catch {
      // Ignore transient error
    }
  };

  const startNewMockQuiz = async () => {
    if (!user || mockBusy) return;
    setMockBusy(true);
    setMockError(null);
    setMockResult(null);
    setMockAnswers({});

    try {
      const res = await fetch("/api/interviews/mock-attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mode: "MOCK_QUIZ",
          ...(quizSubject !== "all" ? { subjectSlug: quizSubject } : {}),
          ...(quizLevel !== "All" ? { difficulty: quizLevel } : {}),
          count: quizLength,
        }),
      });

      if (res.status === 401) {
        await refreshSession();
        setMockError("Your session expired. Please sign in again.");
        return;
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        setMockError(
          json?.error?.message || "No matching MCQ questions found."
        );
        setMockAttempt(null);
        return;
      }

      setMockAttempt(json.data as InterviewAttemptStartDto);
    } catch {
      setMockError("Network error while starting mock interview.");
    } finally {
      setMockBusy(false);
    }
  };

  const handleSelectMockOption = (questionId: string, optionId: string) => {
    if (mockResult || !mockAttempt) return;
    setMockAnswers((prev) => ({ ...prev, [questionId]: optionId }));

    // Best-effort incremental save
    void fetch(
      `/api/interviews/mock-attempts/${encodeURIComponent(mockAttempt.id)}/responses`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          responses: [{ questionId, selectedOptionId: optionId }],
        }),
      }
    ).catch(() => {});
  };

  const handleSubmitMockQuiz = async () => {
    if (!mockAttempt || !user || mockBusy) return;
    setMockBusy(true);
    setMockError(null);

    try {
      const res = await fetch(
        `/api/interviews/mock-attempts/${encodeURIComponent(mockAttempt.id)}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            answers: mockAttempt.questions.map((q) => ({
              questionId: q.id,
              selectedOptionId: mockAnswers[q.id] ?? null,
            })),
          }),
        }
      );

      if (res.status === 401) {
        await refreshSession();
        setMockError("Your session expired. Please sign in again.");
        return;
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        setMockError(json?.error?.message || "Unable to grade mock interview.");
        return;
      }

      const detail = json.data as InterviewAttemptDetailDto;
      setMockResult(detail);
      setMockHistory((prev) => [detail, ...prev.filter((p) => p.id !== detail.id)]);
    } catch {
      setMockError("Network error while submitting mock interview.");
    } finally {
      setMockBusy(false);
    }
  };

  const totalQuestionsCount = hub?.totalQuestions ?? totalMatching;
  const totalQuickChecksCount = hub?.totalQuickChecks ?? 0;
  const totalPracticed = user
    ? hub?.practicedCount ?? practicedIds.length
    : practicedIds.length;

  const mockReviewByQid = new Map(
    (mockResult?.responses ?? []).map((r) => [r.questionId, r])
  );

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
            {totalQuestionsCount} curated interview questions covering{" "}
            {hub?.subjects.length ?? 10} subjects—with model answers and mock quizzes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold">
            Practised:{" "}
            <span className="text-emerald-400 font-bold">{totalPracticed}</span>{" "}
            / {totalQuestionsCount}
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
          Interview Q&amp;A Bank ({totalQuestionsCount})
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
          Mock Interview Quiz ({totalQuickChecksCount} MCQs)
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
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search interview questions or keywords..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
                />
              </div>

              <select
                value={selectedSubject}
                onChange={(e) => {
                  setLoading(true);
                  setSelectedSubject(e.target.value);
                  setPage(1);
                }}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
              >
                <option value="all">
                  All Subjects ({totalQuestionsCount})
                </option>
                {(hub?.subjects ?? []).map((s) => (
                  <option key={s.subjectId} value={s.slug}>
                    {s.title} ({s.totalQuestions})
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {(["All", "Beginner", "Intermediate", "Advanced"] as const).map(
                  (lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setLoading(true);
                        setSelectedLevel(lvl);
                        setPage(1);
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
                        selectedLevel === lvl
                          ? "bg-white text-[#0B1F3A] shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {lvl}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setLoading(true);
                      setSelectedCategory(cat);
                      setPage(1);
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
                      setLoading(true);
                      setStatusFilter(tab.id);
                      setPage(1);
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
                  {totalMatching} questions
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setReloadTick((t) => t + 1);
                }}
                className="px-3 py-1 rounded-lg bg-[#0B1F3A] text-white font-semibold"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-4 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card-surface p-6 h-40 bg-slate-100/70" />
              ))}
            </div>
          ) : questions.length === 0 ? (
            <div className="card-surface p-8 text-center space-y-2">
              <p className="text-base font-bold text-[#0B1F3A]">
                No interview questions match your current filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDebouncedQuery("");
                  setSelectedSubject("all");
                  setSelectedLevel("All");
                  setSelectedCategory("All");
                  setStatusFilter("all");
                  setPage(1);
                }}
                className="text-xs font-semibold text-emerald-600 hover:underline"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((iq) => {
                const isPracticed = Boolean(
                  iq.practiced || practicedIds.includes(iq.slug)
                );
                const intentVisible = Boolean(openIntent[iq.id]);
                const answerVisible = Boolean(openAnswer[iq.id]);
                const pickedOptId = inlinePicked[iq.id];
                const qcReview = inlineResult[iq.id];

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
                            backgroundColor: iq.subjectBgTint,
                            color: iq.subjectAccentColor,
                          }}
                        >
                          {iq.subjectShortTitle}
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
                        onClick={() => toggleInterviewPracticed(iq.slug)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border transition-colors ${
                          isPracticed
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <IconCheck className="w-3.5 h-3.5" />
                        <span>
                          {isPracticed ? "Practised" : "Mark Practised"}
                        </span>
                      </button>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-[#0B1F3A] leading-snug">
                      {iq.question}
                    </h2>

                    <div className="mt-2">
                      <Link
                        href={`/library/${iq.subjectSlug}/${iq.lessonSlug}#interview`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        <span>Lesson: {iq.lessonTitle}</span>
                        <IconArrowRight className="w-3 h-3" />
                      </Link>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenIntent((prev) => ({
                            ...prev,
                            [iq.id]: !prev[iq.id],
                          }))
                        }
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
                      >
                        {intentVisible
                          ? "Hide Interviewer Intent"
                          : "What Interviewers Look For"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenAnswer((prev) => ({
                            ...prev,
                            [iq.id]: !prev[iq.id],
                          }))
                        }
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
                      >
                        {answerVisible
                          ? "Hide Model Answer"
                          : "Reveal Model Answer"}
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
                              {iq.quickCheck.options.map((opt) => {
                                const picked = pickedOptId === opt.id;
                                const right =
                                  qcReview?.correctOptionId === opt.id;
                                let cls =
                                  "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                                if (qcReview) {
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
                                    key={opt.id}
                                    type="button"
                                    disabled={!user || Boolean(qcReview)}
                                    onClick={() =>
                                      void handleInlineQuickCheck(iq, opt.id)
                                    }
                                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-all flex items-center justify-between gap-2 disabled:cursor-default ${cls}`}
                                  >
                                    <span>{opt.label}</span>
                                    {qcReview && right && (
                                      <IconCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                            {!user && (
                              <Link
                                href="/login?next=/interviews"
                                className="inline-block text-[11px] font-semibold text-emerald-700 hover:underline"
                              >
                                Sign in to check &amp; save your MCQ answer →
                              </Link>
                            )}
                            {qcReview && (
                              <p className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg p-2.5">
                                <strong className="text-[#0B1F3A]">
                                  Why:{" "}
                                </strong>
                                {qcReview.explanation}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {questions.length < totalMatching && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() => {
                      setLoadingMore(true);
                      setPage((p) => p + 1);
                    }}
                    className="px-6 py-2.5 rounded-xl text-xs font-bold bg-white border border-slate-300 text-[#0B1F3A] hover:bg-slate-50 shadow-xs disabled:opacity-50"
                  >
                    {loadingMore
                      ? "Loading..."
                      : `Load More (${totalMatching - questions.length} remaining)`}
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
                  Configure a custom randomized multiple-choice round scored on the server.
                </p>
              </div>
              {user ? (
                <button
                  type="button"
                  disabled={mockBusy}
                  onClick={() => void startNewMockQuiz()}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 text-white hover:bg-violet-700 transition-colors self-start md:self-auto disabled:opacity-50"
                >
                  {mockBusy
                    ? "Starting Round..."
                    : mockAttempt
                    ? "Shuffle New Question Set"
                    : "Start Mock Interview"}
                </button>
              ) : (
                <Link
                  href="/login?next=/interviews"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C] self-start"
                >
                  Sign In for Mock Interview
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={quizSubject}
                onChange={(e) => setQuizSubject(e.target.value)}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
              >
                <option value="all">All Subjects</option>
                {(hub?.subjects ?? []).map((s) => (
                  <option key={s.subjectId} value={s.slug}>
                    {s.title}
                  </option>
                ))}
              </select>

              <select
                value={quizLevel}
                onChange={(e) =>
                  setQuizLevel(e.target.value as "All" | DifficultyLevel)
                }
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
              >
                <option value="All">All Difficulty Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>

              <select
                value={quizLength}
                onChange={(e) => setQuizLength(Number(e.target.value))}
                className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
              >
                <option value={5}>5 Questions (Quick Round)</option>
                <option value={10}>10 Questions (Standard Screen)</option>
                <option value={15}>15 Questions (Deep Dive)</option>
              </select>
            </div>
          </div>

          {mockError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {mockError}
            </div>
          )}

          {mockAttempt && (
            <div className="card-surface p-5 sm:p-6 space-y-6">
              {mockAttempt.questions.map((q, idx) => {
                const picked = mockAnswers[q.id];
                const review = mockReviewByQid.get(q.id);

                return (
                  <div
                    key={q.id}
                    className="pb-5 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: q.subjectBgTint,
                            color: q.subjectAccentColor,
                          }}
                        >
                          {q.subjectShortTitle}
                        </span>
                        <LevelBadge level={q.difficulty} />
                      </div>
                      <Link
                        href={`/library/${q.subjectSlug}/${q.lessonSlug}#interview`}
                        className="text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        {q.lessonTitle} →
                      </Link>
                    </div>

                    <p className="text-sm sm:text-base font-bold text-[#0B1F3A]">
                      {idx + 1}. {q.prompt}
                    </p>

                    <div className="space-y-2">
                      {q.options.map((opt) => {
                        const isPicked = picked === opt.id;
                        const isRight = review?.correctOptionId === opt.id;
                        let cls =
                          "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                        if (mockResult && review) {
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
                            key={opt.id}
                            type="button"
                            disabled={Boolean(mockResult || mockBusy)}
                            onClick={() => handleSelectMockOption(q.id, opt.id)}
                            className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all flex items-center justify-between gap-2 disabled:cursor-default ${cls}`}
                          >
                            <span>{opt.label}</span>
                            {mockResult && isRight && (
                              <IconCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {mockResult && review && (
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                        <strong className="text-[#0B1F3A]">Explanation: </strong>
                        {review.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                {!mockResult ? (
                  <button
                    type="button"
                    disabled={
                      mockBusy ||
                      Object.keys(mockAnswers).length <
                        mockAttempt.questions.length
                    }
                    onClick={() => void handleSubmitMockQuiz()}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {mockBusy
                      ? "Grading..."
                      : `Submit Mock Interview (${Object.keys(mockAnswers).length}/${mockAttempt.questions.length})`}
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="text-base font-bold text-[#0B1F3A]">
                      Mock Score: {mockResult.score} / {mockResult.total} (
                      {mockResult.percentage}%)
                    </span>
                    <button
                      type="button"
                      disabled={mockBusy}
                      onClick={() => void startNewMockQuiz()}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
                    >
                      Try Another Set
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {user && mockHistory.length > 0 && (
            <section className="card-surface p-5 sm:p-6 space-y-3">
              <h3 className="text-base font-bold text-[#0B1F3A]">
                Recent Mock Interview History
              </h3>
              <div className="space-y-2">
                {mockHistory.map((att) => (
                  <div
                    key={att.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#0B1F3A]">
                        {att.subjectFilter
                          ? `Subject: ${att.subjectFilter}`
                          : "Mixed Subjects"}
                        {att.difficultyFilter
                          ? ` • ${att.difficultyFilter}`
                          : ""}
                      </span>
                      <span className="text-slate-500 ml-2">
                        ({att.total} questions)
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {att.status === "SUBMITTED" ? (
                        <span className="font-bold text-emerald-700">
                          {att.score}/{att.total} ({att.percentage}%)
                        </span>
                      ) : (
                        <span className="font-semibold text-amber-700">
                          In Progress
                        </span>
                      )}
                      <span className="text-slate-400">
                        {new Date(
                          att.submittedAt || att.startedAt
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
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
