"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { IconCheck } from "@/components/common/Icons";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";
import type { LessonQuizPublicDto } from "@/types/curriculum";
import type {
  QuizAttemptDetailDto,
  QuizAttemptStartDto,
  QuizAttemptSummaryDto,
  QuizDetailPublicDto,
} from "@/types/assessment";

interface KnowledgeCheckQuizProps {
  quiz: LessonQuizPublicDto;
  lessonKey: string;
  onScoreSubmit: (score: number, total: number) => void;
  existingScore?: { score: number; total: number; passed: boolean };
}

export function KnowledgeCheckQuiz({
  quiz,
  lessonKey,
  onScoreSubmit,
  existingScore,
}: KnowledgeCheckQuizProps) {
  const { user, refreshSession } = useAuth();
  const { pushUnlockedAchievements, bumpEngagementRefresh } =
    useLearningProgress();

  const [quizMeta, setQuizMeta] = useState<QuizDetailPublicDto | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<QuizAttemptStartDto | null>(
    null
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedResult, setSubmittedResult] =
    useState<QuizAttemptDetailDto | null>(null);
  const [history, setHistory] = useState<QuizAttemptSummaryDto[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [reviewAttempt, setReviewAttempt] =
    useState<QuizAttemptDetailDto | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const questions = activeAttempt?.questions ?? quiz.questions;

  const [refreshTick, setRefreshTick] = useState(0);

  const loadQuizAndHistory = useCallback(async () => {
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function hydrateQuiz() {
      try {
        const [quizRes, histRes] = await Promise.all([
          fetch(`/api/quizzes/${encodeURIComponent(quiz.id)}`, {
            credentials: "include",
            cache: "no-store",
          }),
          fetch(
            `/api/quiz-attempts?quizId=${encodeURIComponent(quiz.id)}&limit=5`,
            {
              credentials: "include",
              cache: "no-store",
            }
          ),
        ]);

        if (quizRes.status === 401 || histRes.status === 401) {
          await refreshSession();
          return;
        }

        if (!cancelled && quizRes.ok) {
          const qJson = await quizRes.json();
          if (!cancelled && qJson.success) {
            const detail = qJson.data as QuizDetailPublicDto;
            setQuizMeta(detail);
            if (detail.activeAttemptId && detail.timeLimitSeconds) {
              const resumeRes = await fetch(
                `/api/quizzes/${encodeURIComponent(quiz.id)}/attempts`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  credentials: "include",
                  body: JSON.stringify({}),
                }
              );
              if (!cancelled && resumeRes.ok) {
                const rJson = await resumeRes.json();
                if (!cancelled && rJson.success) {
                  setActiveAttempt(rJson.data as QuizAttemptStartDto);
                }
              }
            }
          }
        }

        if (!cancelled && histRes.ok) {
          const hJson = await histRes.json();
          if (!cancelled && hJson.success) {
            setHistory(hJson.data as QuizAttemptSummaryDto[]);
          }
        }
      } catch {
        // Non-blocking initial history fetch
      }
    }

    void hydrateQuiz();
    return () => {
      cancelled = true;
    };
  }, [quiz.id, user, refreshSession, refreshTick]);

  // Countdown timer UI for timed quizzes (authoritative deadline enforced server-side)
  useEffect(() => {
    if (!activeAttempt?.expiresAt || submittedResult) return;
    const expiresMs = new Date(activeAttempt.expiresAt).getTime();

    const tick = () => {
      const remaining = Math.max(0, Math.floor((expiresMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [activeAttempt?.expiresAt, submittedResult]);

  const handleSelect = (questionId: string, optionId: string) => {
    if (submittedResult || submitting) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleStartTimed = async (forceNew = false) => {
    if (!user || starting) return;
    setStarting(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/quizzes/${encodeURIComponent(quiz.id)}/attempts`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ forceNew }),
        }
      );
      if (res.status === 401) {
        await refreshSession();
        setError("Your session expired. Please sign in again.");
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json?.error?.message || "Unable to start quiz attempt.");
        return;
      }
      setActiveAttempt(json.data as QuizAttemptStartDto);
      setAnswers({});
      setSubmittedResult(null);
    } catch {
      setError("Network error while starting quiz.");
    } finally {
      setStarting(false);
    }
  };

  const handleSubmit = async () => {
    if (!user || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      let attemptId = activeAttempt?.id ?? quizMeta?.activeAttemptId ?? null;

      if (!attemptId) {
        const startRes = await fetch(
          `/api/quizzes/${encodeURIComponent(quiz.id)}/attempts`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({}),
          }
        );
        if (startRes.status === 401) {
          await refreshSession();
          setError("Your session expired. Please sign in again.");
          return;
        }
        const startJson = await startRes.json();
        if (!startRes.ok || !startJson.success) {
          setError(startJson?.error?.message || "Unable to start quiz attempt.");
          return;
        }
        const started = startJson.data as QuizAttemptStartDto;
        setActiveAttempt(started);
        attemptId = started.id;
      }

      const submitRes = await fetch(
        `/api/quiz-attempts/${encodeURIComponent(attemptId)}/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            answers: questions.map((q) => ({
              questionId: q.id,
              selectedOptionId: answers[q.id] ?? null,
            })),
          }),
        }
      );

      if (submitRes.status === 401) {
        await refreshSession();
        setError("Your session expired. Please sign in again.");
        return;
      }

      const submitJson = await submitRes.json();
      if (!submitRes.ok || !submitJson.success) {
        setError(submitJson?.error?.message || "Unable to grade quiz answers.");
        return;
      }

      const detail = submitJson.data as QuizAttemptDetailDto;
      setSubmittedResult(detail);
      onScoreSubmit(detail.score, detail.maxScore || detail.totalQuestions);
      const unlocked = (
        submitJson.data as {
          newlyUnlockedAchievements?: UnlockedAchievementNoticeDto[];
        }
      )?.newlyUnlockedAchievements;
      pushUnlockedAchievements(unlocked);
      bumpEngagementRefresh();
      await loadQuizAndHistory();
    } catch {
      setError("Network error while submitting quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleInspectAttempt = async (attemptId: string) => {
    try {
      const res = await fetch(
        `/api/quiz-attempts/${encodeURIComponent(attemptId)}`,
        { credentials: "include", cache: "no-store" }
      );
      if (!res.ok) return;
      const json = await res.json();
      if (json.success) {
        setReviewAttempt(json.data as QuizAttemptDetailDto);
      }
    } catch {
      // Ignore error
    }
  };

  const maxAttemptsReached =
    quiz.maxAttempts !== null &&
    (quizMeta?.attemptsUsed ?? history.length) >= quiz.maxAttempts;

  const bestSummary = quizMeta?.bestAttempt ?? existingScore;
  const responseByQid = new Map(
    (submittedResult?.responses ?? []).map((r) => [r.questionId, r])
  );

  const needsTimedStart = Boolean(
    user && quiz.timeLimitSeconds && !activeAttempt && !submittedResult
  );

  return (
    <div className="card-surface p-5 sm:p-6 border border-slate-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
            Knowledge Check
          </span>
          <h3 className="text-lg font-bold text-[#0B1F3A] mt-1.5">
            {quiz.title}
          </h3>
          {quiz.description && (
            <p className="text-xs text-slate-500 mt-0.5">{quiz.description}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {secondsLeft !== null && !submittedResult && (
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                secondsLeft <= 30
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : "bg-slate-100 text-[#0B1F3A] border-slate-200"
              }`}
            >
              Time Left: {Math.floor(secondsLeft / 60)}:
              {String(secondsLeft % 60).padStart(2, "0")}
            </span>
          )}
          {bestSummary && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Best Score: {bestSummary.score}/
              {"maxScore" in bestSummary
                ? bestSummary.maxScore
                : bestSummary.total}
            </span>
          )}
        </div>
      </div>

      {quiz.instructions && (
        <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
          {quiz.instructions}
        </p>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </div>
      )}

      {needsTimedStart ? (
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
          <p className="text-sm font-semibold text-[#0B1F3A]">
            This quiz has {quiz.questionCount} question(s) and a{" "}
            {Math.ceil((quiz.timeLimitSeconds ?? 60) / 60)}-minute time limit.
          </p>
          <button
            type="button"
            disabled={starting || maxAttemptsReached}
            onClick={() => void handleStartTimed(false)}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C] disabled:opacity-40"
          >
            {starting ? "Starting..." : "Start Timed Quiz"}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {questions.map((q, qIndex) => {
            const picked = answers[q.id];
            const review = responseByQid.get(q.id);

            return (
              <div key={q.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    {qIndex + 1}. {q.prompt}
                  </p>
                  {q.points > 1 && (
                    <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                      {q.points} pts
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const isPicked = picked === opt.id;
                    const isRight = review?.correctOptionId === opt.id;
                    let cls =
                      "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";

                    if (submittedResult && review) {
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
                        disabled={Boolean(submittedResult || submitting || !user)}
                        onClick={() => handleSelect(q.id, opt.id)}
                        className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all flex items-center justify-between gap-2 disabled:cursor-default ${cls}`}
                      >
                        <span>{opt.label}</span>
                        {submittedResult && isRight && (
                          <IconCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submittedResult && review && (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <strong className="text-[#0B1F3A]">Explanation:</strong>{" "}
                    {review.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        {!user ? (
          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs text-slate-600">
              Sign in to submit answers, receive server-verified explanations, and save your quiz history.
            </span>
            <Link
              href={`/login?next=${encodeURIComponent(`/library/${lessonKey}`)}`}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C] shrink-0 text-center"
            >
              Sign In to Check Answers
            </Link>
          </div>
        ) : !submittedResult ? (
          !needsTimedStart && (
            <button
              type="button"
              disabled={
                submitting ||
                maxAttemptsReached ||
                Object.keys(answers).length < questions.length
              }
              onClick={() => void handleSubmit()}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? "Grading Answers..." : "Check Answers"}
            </button>
          )
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`text-sm font-bold px-3 py-1 rounded-xl ${
                submittedResult.passed
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
            >
              Score: {submittedResult.score} / {submittedResult.maxScore} (
              {submittedResult.percentage}%) •{" "}
              {submittedResult.passed ? "Passed" : "Keep Practising"}
            </span>

            {!maxAttemptsReached && (
              <button
                type="button"
                disabled={starting}
                onClick={() => void handleStartTimed(true)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                {starting ? "Starting..." : "Try Again"}
              </button>
            )}
          </div>
        )}

        {user && history.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setShowHistory((v) => !v);
              setReviewAttempt(null);
            }}
            className="text-xs font-semibold text-[#0B1F3A] hover:underline"
          >
            {showHistory
              ? "Hide Previous Attempts"
              : `Previous Attempts (${history.length})`}
          </button>
        )}
      </div>

      {showHistory && history.length > 0 && (
        <div className="pt-3 border-t border-slate-100 space-y-2">
          {history.map((att) => (
            <div
              key={att.id}
              className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 text-xs"
            >
              <div>
                <span className="font-bold text-[#0B1F3A]">
                  Attempt #{att.attemptNumber}
                </span>{" "}
                •{" "}
                <span
                  className={
                    att.passed
                      ? "text-emerald-700 font-semibold"
                      : "text-amber-700 font-semibold"
                  }
                >
                  {att.score}/{att.maxScore} ({att.percentage}%)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-slate-400">
                  {att.submittedAt
                    ? new Date(att.submittedAt).toLocaleDateString()
                    : att.status}
                </span>
                {att.status === "SUBMITTED" && (
                  <button
                    type="button"
                    onClick={() => void handleInspectAttempt(att.id)}
                    className="font-semibold text-emerald-700 hover:underline"
                  >
                    Review
                  </button>
                )}
              </div>
            </div>
          ))}

          {reviewAttempt && (
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2 text-xs">
              <p className="font-bold text-[#0B1F3A]">
                Reviewing Attempt #{reviewAttempt.attemptNumber} —{" "}
                {reviewAttempt.correctCount} correct,{" "}
                {reviewAttempt.incorrectCount} incorrect
              </p>
              {reviewAttempt.responses.map((r, i) => (
                <div key={r.questionId} className="p-2 rounded-lg bg-slate-50">
                  <p className="font-semibold text-[#0B1F3A]">
                    {i + 1}. {r.prompt}
                  </p>
                  <p
                    className={
                      r.isCorrect ? "text-emerald-700" : "text-rose-700"
                    }
                  >
                    Your answer: {r.selectedOptionLabel ?? "Unanswered"} •{" "}
                    {r.isCorrect ? "Correct" : `Correct: ${r.correctOptionLabel}`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
