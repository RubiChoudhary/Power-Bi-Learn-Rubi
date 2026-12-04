"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconCheck } from "@/components/common/Icons";
import type {
  PracticeChallengePublicDto,
  PracticeSubmissionDto,
} from "@/types/assessment";
import type { PracticeTrack } from "@prisma/client";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";

const TRACK_FILTERS: { label: string; value: "ALL" | PracticeTrack }[] = [
  { label: "All", value: "ALL" },
  { label: "Excel", value: "EXCEL" },
  { label: "SQL", value: "SQL" },
  { label: "Python", value: "PYTHON" },
  { label: "Statistics", value: "STATISTICS" },
  { label: "Power BI", value: "POWER_BI" },
  { label: "DAX", value: "DAX" },
];

export default function PracticeZonePage() {
  const { user, refreshSession } = useAuth();
  const {
    progress,
    markChallengeSolved,
    pushUnlockedAchievements,
    bumpEngagementRefresh,
  } = useLearningProgress();

  const [activeTrack, setActiveTrack] = useState<"ALL" | PracticeTrack>("ALL");
  const [challenges, setChallenges] = useState<PracticeChallengePublicDto[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<
    Record<
      string,
      {
        status: "correct" | "incorrect" | "pending";
        message?: string;
        showHint?: boolean;
        showSolution?: boolean;
        solutionCode?: string | null;
        explanation?: string | null;
      }
    >
  >({});

  const [submissions, setSubmissions] = useState<PracticeSubmissionDto[]>([]);

  const refreshSubmissions = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch("/api/practice/submissions?limit=15", {
        credentials: "include",
        cache: "no-store",
      });
      if (res.status === 401) {
        await refreshSession();
        return;
      }
      if (!res.ok) return;
      const json = await res.json();
      if (json.success) {
        setSubmissions(json.data as PracticeSubmissionDto[]);
      }
    } catch {
      // Non-blocking history fetch
    }
  }, [user, refreshSession]);

  const refreshChallenges = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ limit: "50", sort: "order", order: "asc" });
      if (activeTrack !== "ALL") qs.set("track", activeTrack);

      const res = await fetch(`/api/practice?${qs.toString()}`, {
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(
          json?.error?.message || "Failed to load practice challenges."
        );
        return;
      }
      setChallenges(json.data as PracticeChallengePublicDto[]);
      setError(null);
    } catch {
      setError("Network error while loading practice challenges.");
    } finally {
      setLoading(false);
    }
  }, [activeTrack]);

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({ limit: "50", sort: "order", order: "asc" });
    if (activeTrack !== "ALL") qs.set("track", activeTrack);

    fetch(`/api/practice?${qs.toString()}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.success) {
          setError(
            json?.error?.message || "Failed to load practice challenges."
          );
          return;
        }
        setChallenges(json.data as PracticeChallengePublicDto[]);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Network error while loading practice challenges.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTrack, reloadTick]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    fetch("/api/practice/submissions?limit=15", {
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
        if (!cancelled && json.success) {
          setSubmissions(json.data as PracticeSubmissionDto[]);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [user, refreshSession]);

  const loadChallenges = refreshChallenges;
  const loadSubmissions = refreshSubmissions;

  const handleCheck = async (challenge: PracticeChallengePublicDto) => {
    const userRaw = (inputs[challenge.id] || "").trim();
    if (!userRaw || !user || submittingId === challenge.id) return;

    setSubmittingId(challenge.id);
    try {
      const res = await fetch(
        `/api/practice/${encodeURIComponent(challenge.slug)}/submissions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            answer: userRaw,
            usedHint: Boolean(feedback[challenge.id]?.showHint),
          }),
        }
      );

      if (res.status === 401) {
        await refreshSession();
        setFeedback((prev) => ({
          ...prev,
          [challenge.id]: {
            ...prev[challenge.id],
            status: "incorrect",
            message: "Your session expired. Please sign in again.",
          },
        }));
        return;
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback((prev) => ({
          ...prev,
          [challenge.id]: {
            ...prev[challenge.id],
            status: "incorrect",
            message: json?.error?.message || "Unable to evaluate submission.",
          },
        }));
        return;
      }

      const sub = json.data as PracticeSubmissionDto;
      const unlocked = (
        json.data as {
          newlyUnlockedAchievements?: UnlockedAchievementNoticeDto[];
        }
      )?.newlyUnlockedAchievements;
      if (sub.isCorrect) {
        markChallengeSolved(challenge.slug);
        pushUnlockedAchievements(unlocked);
        bumpEngagementRefresh();
        setFeedback((prev) => ({
          ...prev,
          [challenge.id]: {
            ...prev[challenge.id],
            status: "correct",
            message: sub.feedback ?? "Correct answer!",
            showSolution: Boolean(sub.solutionCode),
            solutionCode: sub.solutionCode ?? null,
            explanation: sub.explanation ?? null,
          },
        }));
      } else {
        setFeedback((prev) => ({
          ...prev,
          [challenge.id]: {
            ...prev[challenge.id],
            status:
              sub.evaluationStatus === "PENDING_REVIEW" ? "pending" : "incorrect",
            message:
              sub.feedback ??
              "Not quite—check spacing, column names, or click Show Hint for help.",
          },
        }));
      }

      await Promise.all([loadChallenges(), loadSubmissions()]);
    } catch {
      setFeedback((prev) => ({
        ...prev,
        [challenge.id]: {
          ...prev[challenge.id],
          status: "incorrect",
          message: "Network error while checking answer.",
        },
      }));
    } finally {
      setSubmittingId(null);
    }
  };

  const handleToggleSolution = async (challenge: PracticeChallengePublicDto) => {
    const existing = feedback[challenge.id];
    if (existing?.showSolution) {
      setFeedback((prev) => ({
        ...prev,
        [challenge.id]: { ...prev[challenge.id], showSolution: false },
      }));
      return;
    }

    if (challenge.solutionCode || existing?.solutionCode) {
      setFeedback((prev) => ({
        ...prev,
        [challenge.id]: {
          ...prev[challenge.id],
          status: prev[challenge.id]?.status || "incorrect",
          showSolution: true,
          solutionCode:
            existing?.solutionCode ?? challenge.solutionCode ?? null,
          explanation: existing?.explanation ?? challenge.explanation ?? null,
        },
      }));
      return;
    }

    if (!user) return;

    try {
      const res = await fetch(
        `/api/practice/${encodeURIComponent(challenge.slug)}?revealSolution=true`,
        { credentials: "include", cache: "no-store" }
      );
      if (!res.ok) return;
      const json = await res.json();
      if (json.success) {
        const detail = json.data as PracticeChallengePublicDto;
        setFeedback((prev) => ({
          ...prev,
          [challenge.id]: {
            ...prev[challenge.id],
            status: prev[challenge.id]?.status || "incorrect",
            showSolution: true,
            solutionCode: detail.solutionCode ?? null,
            explanation: detail.explanation ?? null,
          },
        }));
      }
    } catch {
      // Ignore error
    }
  };

  const solvedCount = user
    ? challenges.filter((c) => c.solvedByCurrentUser).length
    : progress.solvedChallenges.length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Interactive Practice Zone
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
            Hands-On Analytics Challenges
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Test your Excel formulas, SQL queries, Python expressions, Statistics, Power BI, and DAX skills.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold shrink-0">
          Solved: <span className="text-emerald-400 font-bold">{solvedCount}</span> /{" "}
          {challenges.length}
        </div>
      </div>

      {/* Track Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {TRACK_FILTERS.map((track) => (
          <button
            key={track.value}
            type="button"
            onClick={() => {
              setLoading(true);
              setActiveTrack(track.value);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTrack === track.value
                ? "bg-[#0B1F3A] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {track.label}
          </button>
        ))}
      </div>

      {!user && !loading && challenges.length > 0 && (
        <div className="p-3.5 rounded-2xl border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Sign in to check your answers against server validation and record your submission history.
          </span>
          <Link
            href="/login?next=/practice"
            className="px-3.5 py-1.5 rounded-xl bg-[#0B1F3A] text-white font-semibold"
          >
            Sign In
          </Link>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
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
            <div key={i} className="card-surface p-6 h-48 bg-slate-100/70" />
          ))}
        </div>
      ) : challenges.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          No published practice challenges found for this track.
        </div>
      ) : (
        <div className="space-y-5">
          {challenges.map((ch) => {
            const isSolved = Boolean(
              ch.solvedByCurrentUser || progress.solvedChallenges.includes(ch.slug)
            );
            const fb = feedback[ch.id];
            const isBusy = submittingId === ch.id;
            const maxAttemptsReached =
              ch.maxAttempts !== null &&
              (ch.attemptsCount ?? 0) >= ch.maxAttempts;

            return (
              <div key={ch.id} className="card-surface p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0B1F3A]">
                      {ch.trackLabel}
                    </span>
                    <LevelBadge level={ch.level} />
                  </div>
                  <div className="flex items-center gap-2">
                    {typeof ch.attemptsCount === "number" && ch.attemptsCount > 0 && (
                      <span className="text-[11px] font-medium text-slate-500">
                        Attempts: {ch.attemptsCount}
                        {ch.maxAttempts ? ` / ${ch.maxAttempts}` : ""}
                      </span>
                    )}
                    {isSolved && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                        <IconCheck className="w-3.5 h-3.5" /> Solved
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#0B1F3A]">{ch.title}</h2>
                  <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                    {ch.scenario}
                  </p>
                </div>

                {ch.sampleTable && (
                  <div className="rounded-xl border border-slate-200 overflow-x-auto bg-slate-50">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 border-b border-slate-200">
                        <tr>
                          {ch.sampleTable.headers.map((h) => (
                            <th
                              key={h}
                              className="px-3.5 py-2 font-bold text-[#0B1F3A]"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {ch.sampleTable.rows.map((r, i) => (
                          <tr key={i}>
                            {r.map((cell, j) => (
                              <td
                                key={j}
                                className="px-3.5 py-2 font-mono text-slate-700"
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="space-y-2.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    {ch.prompt}
                  </label>
                  <input
                    type="text"
                    value={inputs[ch.id] || ""}
                    onChange={(e) =>
                      setInputs((prev) => ({
                        ...prev,
                        [ch.id]: e.target.value,
                      }))
                    }
                    placeholder={ch.placeholder}
                    className="w-full px-4 py-2.5 rounded-xl font-mono text-sm bg-slate-50 border border-slate-300 focus:bg-white focus:border-emerald-500 outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={
                        !user ||
                        isBusy ||
                        maxAttemptsReached ||
                        !(inputs[ch.id] || "").trim()
                      }
                      onClick={() => void handleCheck(ch)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 transition-colors"
                    >
                      {isBusy ? "Checking..." : "Check Answer"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFeedback((prev) => ({
                          ...prev,
                          [ch.id]: {
                            ...prev[ch.id],
                            status: prev[ch.id]?.status || "incorrect",
                            showHint: !prev[ch.id]?.showHint,
                          },
                        }))
                      }
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
                    >
                      {fb?.showHint ? "Hide Hint" : "Show Hint"}
                    </button>
                    {user && (
                      <button
                        type="button"
                        onClick={() => void handleToggleSolution(ch)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0B1F3A] hover:underline"
                      >
                        {fb?.showSolution ? "Hide Solution" : "View Solution"}
                      </button>
                    )}
                  </div>
                </div>

                {fb?.status === "correct" && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 animate-fade-in">
                    <strong>Correct! </strong>
                    {fb.message}
                  </div>
                )}

                {fb?.status === "pending" && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 animate-fade-in">
                    {fb.message}
                  </div>
                )}

                {fb?.status === "incorrect" &&
                  !fb?.showSolution &&
                  fb.message && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 animate-fade-in">
                      {fb.message}
                    </div>
                  )}

                {fb?.showHint && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <strong>Hint:</strong> {ch.hint}
                  </div>
                )}

                {fb?.showSolution && fb.solutionCode && (
                  <div className="p-4 rounded-xl bg-[#0B1F3A] text-white space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      Reference Solution
                    </p>
                    <pre className="font-mono text-xs sm:text-sm text-emerald-200 overflow-x-auto">
                      <code>{fb.solutionCode}</code>
                    </pre>
                    {fb.explanation && (
                      <p className="text-xs text-slate-300">{fb.explanation}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {user && submissions.length > 0 && (
        <section className="card-surface p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold text-[#0B1F3A]">
            Recent Submission History
          </h2>
          <div className="space-y-2">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold text-[#0B1F3A]">
                    {sub.challengeTitle}
                  </span>{" "}
                  <span className="text-slate-500">
                    (Attempt #{sub.attemptNumber})
                  </span>
                  <p className="font-mono text-[11px] text-slate-600 truncate mt-0.5">
                    {sub.submittedAnswer}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold ${
                      sub.isCorrect
                        ? "bg-emerald-100 text-emerald-800"
                        : sub.evaluationStatus === "PENDING_REVIEW"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {sub.isCorrect
                      ? "Solved"
                      : sub.evaluationStatus === "PENDING_REVIEW"
                      ? "Pending Review"
                      : "Needs Retry"}
                  </span>
                  <span className="text-slate-400">
                    {new Date(sub.submittedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
