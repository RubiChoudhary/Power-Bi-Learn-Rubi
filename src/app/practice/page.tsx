"use client";

import React, { useMemo, useState } from "react";
import { PRACTICE_CHALLENGES } from "@/data/practiceChallenges";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { normalizeAnswer } from "@/utils/formatters";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconCheck } from "@/components/common/Icons";
import { PracticeChallenge } from "@/utils/types";

const TRACKS = ["All", "Excel", "SQL", "Python", "Statistics", "Power BI", "DAX"] as const;

export default function PracticeZonePage() {
  const { progress, markChallengeSolved } = useLearningProgress();
  const [activeTrack, setActiveTrack] = useState<(typeof TRACKS)[number]>("All");
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<
    Record<string, { status: "correct" | "incorrect"; showHint?: boolean; showSolution?: boolean }>
  >({});

  const filtered = useMemo(() => {
    if (activeTrack === "All") return PRACTICE_CHALLENGES;
    return PRACTICE_CHALLENGES.filter((c) => c.track === activeTrack);
  }, [activeTrack]);

  const handleCheck = (challenge: PracticeChallenge) => {
    const userRaw = inputs[challenge.id] || "";
    const normalized = normalizeAnswer(userRaw);
    const isRight = challenge.acceptedAnswers.some((ans) => normalizeAnswer(ans) === normalized);

    if (isRight) {
      markChallengeSolved(challenge.id);
      setFeedback((prev) => ({
        ...prev,
        [challenge.id]: { ...prev[challenge.id], status: "correct", showSolution: true },
      }));
    } else {
      setFeedback((prev) => ({
        ...prev,
        [challenge.id]: { ...prev[challenge.id], status: "incorrect" },
      }));
    }
  };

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
          Solved: <span className="text-emerald-400 font-bold">{progress.solvedChallenges.length}</span> /{" "}
          {PRACTICE_CHALLENGES.length}
        </div>
      </div>

      {/* Track Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {TRACKS.map((track) => (
          <button
            key={track}
            type="button"
            onClick={() => setActiveTrack(track)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTrack === track
                ? "bg-[#0B1F3A] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {track}
          </button>
        ))}
      </div>

      {/* Challenge Cards */}
      <div className="space-y-5">
        {filtered.map((ch) => {
          const isSolved = progress.solvedChallenges.includes(ch.id);
          const fb = feedback[ch.id];

          return (
            <div key={ch.id} className="card-surface p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0B1F3A]">
                    {ch.track}
                  </span>
                  <LevelBadge level={ch.level} />
                </div>
                {isSolved && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    <IconCheck className="w-3.5 h-3.5" /> Solved
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#0B1F3A]">{ch.title}</h2>
                <p className="text-sm text-slate-700 mt-1 leading-relaxed">{ch.scenario}</p>
              </div>

              {ch.sampleTable && (
                <div className="rounded-xl border border-slate-200 overflow-x-auto bg-slate-50">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 border-b border-slate-200">
                      <tr>
                        {ch.sampleTable.headers.map((h) => (
                          <th key={h} className="px-3.5 py-2 font-bold text-[#0B1F3A]">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {ch.sampleTable.rows.map((r, i) => (
                        <tr key={i}>
                          {r.map((cell, j) => (
                            <td key={j} className="px-3.5 py-2 font-mono text-slate-700">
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
                  onChange={(e) => setInputs((prev) => ({ ...prev, [ch.id]: e.target.value }))}
                  placeholder={ch.placeholder}
                  className="w-full px-4 py-2.5 rounded-xl font-mono text-sm bg-slate-50 border border-slate-300 focus:bg-white focus:border-emerald-500 outline-none"
                />
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCheck(ch)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                  >
                    Check Answer
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFeedback((prev) => ({
                        ...prev,
                        [ch.id]: { ...prev[ch.id], status: prev[ch.id]?.status || "incorrect", showHint: !prev[ch.id]?.showHint },
                      }))
                    }
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
                  >
                    {fb?.showHint ? "Hide Hint" : "Show Hint"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFeedback((prev) => ({
                        ...prev,
                        [ch.id]: { ...prev[ch.id], status: prev[ch.id]?.status || "incorrect", showSolution: !prev[ch.id]?.showSolution },
                      }))
                    }
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0B1F3A] hover:underline"
                  >
                    {fb?.showSolution ? "Hide Solution" : "View Solution"}
                  </button>
                </div>
              </div>

              {fb?.status === "correct" && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 animate-fade-in">
                  <strong>Correct! </strong>
                  {ch.explanation}
                </div>
              )}

              {fb?.status === "incorrect" && !fb?.showSolution && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 animate-fade-in">
                  Not quite—check spacing, column names, or click <strong>Show Hint</strong> for help.
                </div>
              )}

              {fb?.showHint && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>Hint:</strong> {ch.hint}
                </div>
              )}

              {fb?.showSolution && (
                <div className="p-4 rounded-xl bg-[#0B1F3A] text-white space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    Reference Solution
                  </p>
                  <pre className="font-mono text-xs sm:text-sm text-emerald-200 overflow-x-auto">
                    <code>{ch.solutionCode}</code>
                  </pre>
                  <p className="text-xs text-slate-300">{ch.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
