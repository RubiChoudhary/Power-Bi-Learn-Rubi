"use client";

import React, { useState } from "react";
import { QuizQuestion } from "@/utils/types";
import { IconCheck } from "@/components/common/Icons";

interface KnowledgeCheckQuizProps {
  questions: QuizQuestion[];
  lessonKey: string;
  onScoreSubmit: (score: number, total: number) => void;
  existingScore?: { score: number; total: number; passed: boolean };
}

export function KnowledgeCheckQuiz({
  questions,
  onScoreSubmit,
  existingScore,
}: KnowledgeCheckQuizProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSelect = (qId: string, idx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: idx }));
  };

  const handleSubmit = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    setSubmitted(true);
    onScoreSubmit(correct, questions.length);
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const currentScore = questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="card-surface p-5 sm:p-6 border border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
            Knowledge Check
          </span>
          <h3 className="text-lg font-bold text-[#0B1F3A] mt-1.5">
            Test Your Understanding
          </h3>
        </div>
        {existingScore && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Best Saved Score: {existingScore.score}/{existingScore.total}
          </span>
        )}
      </div>

      <div className="space-y-5">
        {questions.map((q, qIndex) => {
          const picked = answers[q.id];
          return (
            <div key={q.id} className="space-y-2.5">
              <p className="text-sm font-semibold text-[#0B1F3A]">
                {qIndex + 1}. {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isRight = optIdx === q.correctIndex;
                  let cls =
                    "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (submitted) {
                    if (isRight) {
                      cls = "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium";
                    } else if (isPicked) {
                      cls = "bg-rose-50 border-rose-400 text-rose-800";
                    }
                  } else if (isPicked) {
                    cls = "bg-[#0B1F3A] border-[#0B1F3A] text-white font-medium";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(q.id, optIdx)}
                      className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all flex items-center justify-between gap-2 ${cls}`}
                    >
                      <span>{opt}</span>
                      {submitted && isRight && (
                        <IconCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
                  <strong className="text-[#0B1F3A]">Explanation:</strong> {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
        {!submitted ? (
          <button
            type="button"
            disabled={Object.keys(answers).length < questions.length}
            onClick={handleSubmit}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Check Answers
          </button>
        ) : (
          <div className="flex items-center gap-4">
            <span className="text-sm font-bold text-[#0B1F3A]">
              Score: {currentScore} / {questions.length}
            </span>
            <button
              type="button"
              onClick={handleRetry}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
