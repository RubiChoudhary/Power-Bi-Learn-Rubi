"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconCheck, IconInterview } from "@/components/common/Icons";
import type { LessonInterviewQuestionDto } from "@/types/curriculum";
import type {
  InterviewAttemptDetailDto,
  InterviewAttemptStartDto,
} from "@/types/career";

interface InterviewQuestionsSectionProps {
  questions: LessonInterviewQuestionDto[];
  practicedIds: string[];
  onTogglePracticed: (questionId: string) => void;
}

const CATEGORY_STYLES: Record<
  LessonInterviewQuestionDto["category"],
  string
> = {
  Conceptual: "bg-sky-50 text-sky-700 border-sky-200",
  Scenario: "bg-amber-50 text-amber-800 border-amber-200",
  Technical: "bg-violet-50 text-violet-700 border-violet-200",
  Behavioral: "bg-pink-50 text-pink-700 border-pink-200",
};

export function InterviewQuestionsSection({
  questions,
  practicedIds,
  onTogglePracticed,
}: InterviewQuestionsSectionProps) {
  const { user, refreshSession } = useAuth();
  const [openIntent, setOpenIntent] = useState<Record<string, boolean>>({});
  const [openAnswer, setOpenAnswer] = useState<Record<string, boolean>>({});
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [mcqResult, setMcqResult] =
    useState<InterviewAttemptDetailDto | null>(null);
  const [submittingMcq, setSubmittingMcq] = useState(false);
  const [mcqError, setMcqError] = useState<string | null>(null);

  const quickChecks = useMemo(
    () =>
      questions
        .filter((q) => Boolean(q.quickCheck))
        .map((q) => ({ id: q.dbId, slugId: q.id, ...q.quickCheck! })),
    [questions]
  );

  if (questions.length === 0) return null;

  const practicedCount = questions.filter((q) =>
    practicedIds.includes(q.id)
  ).length;

  const reviewByQid = new Map(
    (mcqResult?.responses ?? []).map((r) => [r.questionId, r])
  );

  const handleSubmitQuickCheck = async () => {
    if (!user || submittingMcq || quickChecks.length === 0) return;
    setSubmittingMcq(true);
    setMcqError(null);

    try {
      const startRes = await fetch("/api/interviews/mcq-attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mode: "LESSON_QUICK_CHECK",
          questionIds: quickChecks.map((q) => q.id),
          count: quickChecks.length,
        }),
      });
      if (startRes.status === 401) {
        await refreshSession();
        setMcqError("Session expired. Please sign in again.");
        return;
      }
      const startJson = await startRes.json();
      if (!startRes.ok || !startJson.success) {
        setMcqError(startJson?.error?.message || "Unable to start quick check.");
        return;
      }

      const started = startJson.data as InterviewAttemptStartDto;
      const submitRes = await fetch(
        `/api/interviews/mcq-attempts/${encodeURIComponent(started.id)}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            answers: quickChecks.map((qc) => ({
              questionId: qc.id,
              selectedOptionId: mcqAnswers[qc.id] ?? null,
            })),
          }),
        }
      );

      if (submitRes.status === 401) {
        await refreshSession();
        setMcqError("Session expired. Please sign in again.");
        return;
      }
      const submitJson = await submitRes.json();
      if (!submitRes.ok || !submitJson.success) {
        setMcqError(
          submitJson?.error?.message || "Unable to grade interview quick check."
        );
        return;
      }

      setMcqResult(submitJson.data as InterviewAttemptDetailDto);
    } catch {
      setMcqError("Network error while grading interview quick check.");
    } finally {
      setSubmittingMcq(false);
    }
  };

  return (
    <div className="card-surface p-5 sm:p-6 border border-slate-200 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full">
            <IconInterview className="w-3.5 h-3.5" />
            Interview Prep
          </span>
          <h2 className="text-lg font-bold text-[#0B1F3A] mt-1.5">
            Real Data Analyst Interview Questions
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Practise answering aloud before revealing the model answer, then test yourself with the quick check.
          </p>
        </div>

        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
          {practicedCount} / {questions.length} Practised
        </span>
      </div>

      {/* Q&A Cards */}
      <div className="space-y-4">
        {questions.map((iq, idx) => {
          const isPracticed = practicedIds.includes(iq.id);
          const intentVisible = Boolean(openIntent[iq.id]);
          const answerVisible = Boolean(openAnswer[iq.id]);

          return (
            <div
              key={iq.id}
              className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                isPracticed
                  ? "bg-emerald-50/35 border-emerald-200"
                  : "bg-slate-50/70 border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">
                    Q{idx + 1}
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
                  onClick={() => onTogglePracticed(iq.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border transition-colors ${
                    isPracticed
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <IconCheck className="w-3.5 h-3.5" />
                  <span>{isPracticed ? "Practised" : "Mark Practised"}</span>
                </button>
              </div>

              <p className="text-sm sm:text-base font-bold text-[#0B1F3A] leading-snug">
                {iq.question}
              </p>

              <div className="flex flex-wrap gap-2 mt-3.5">
                <button
                  type="button"
                  onClick={() =>
                    setOpenIntent((prev) => ({
                      ...prev,
                      [iq.id]: !prev[iq.id],
                    }))
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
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
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#0B1F3A] text-white hover:bg-[#132B4C] transition-colors"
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
                <div className="mt-3 p-4 rounded-xl bg-white border border-slate-200 space-y-3 animate-fade-in">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                      Strong Sample Answer
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                      {iq.sampleAnswer}
                    </p>
                  </div>

                  {iq.keyPoints.length > 0 && (
                    <div className="pt-2 border-t border-slate-100">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        Key Points to Mention
                      </p>
                      <ul className="space-y-1">
                        {iq.keyPoints.map((pt) => (
                          <li
                            key={pt}
                            className="flex items-start gap-2 text-xs text-slate-700"
                          >
                            <IconCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{pt}</span>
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
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Interview Quick Check (MCQ) */}
      {quickChecks.length > 0 && (
        <div className="pt-5 border-t border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                Interview Quick Check
              </span>
              <h3 className="text-base font-bold text-[#0B1F3A] mt-1">
                Rapid-Fire Interview Screen
              </h3>
            </div>
          </div>

          {mcqError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {mcqError}
            </div>
          )}

          <div className="space-y-4">
            {quickChecks.map((qc, qIdx) => {
              const picked = mcqAnswers[qc.id];
              const review = reviewByQid.get(qc.id);

              return (
                <div key={qc.id} className="space-y-2">
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    {qIdx + 1}. {qc.prompt}
                  </p>
                  <div className="space-y-2">
                    {qc.options.map((opt) => {
                      const isPicked = picked === opt.id;
                      const isRight = review?.correctOptionId === opt.id;
                      let cls =
                        "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                      if (mcqResult && review) {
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
                          disabled={Boolean(mcqResult || submittingMcq || !user)}
                          onClick={() =>
                            setMcqAnswers((prev) => ({
                              ...prev,
                              [qc.id]: opt.id,
                            }))
                          }
                          className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all flex items-center justify-between gap-2 disabled:cursor-default ${cls}`}
                        >
                          <span>{opt.label}</span>
                          {mcqResult && isRight && (
                            <IconCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {mcqResult && review && (
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
                      <strong className="text-[#0B1F3A]">Why: </strong>
                      {review.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!user ? (
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
              >
                Sign In to Check Quick Answers
              </Link>
            ) : !mcqResult ? (
              <button
                type="button"
                disabled={
                  submittingMcq ||
                  Object.keys(mcqAnswers).length < quickChecks.length
                }
                onClick={() => void handleSubmitQuickCheck()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {submittingMcq
                  ? "Grading Answers..."
                  : "Check Interview Answers"}
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-[#0B1F3A]">
                  Quick Check Score: {mcqResult.score} / {mcqResult.total} (
                  {mcqResult.percentage}%)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMcqAnswers({});
                    setMcqResult(null);
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Reset Quick Check
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
