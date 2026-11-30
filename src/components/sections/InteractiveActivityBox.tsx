"use client";

import React, { useState } from "react";
import { InteractiveActivity } from "@/utils/types";
import { IconCheck } from "@/components/common/Icons";

export function InteractiveActivityBox({ activity }: { activity: InteractiveActivity }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const handleStepClick = (idx: number) => {
    if (completedSteps.includes(idx)) return;
    if (idx === completedSteps.length) {
      setCompletedSteps([...completedSteps, idx]);
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-white bg-emerald-600 px-2.5 py-0.5 rounded-full">
          Interactive Activity
        </span>
        <h3 className="text-base font-bold text-[#0B1F3A]">{activity.title}</h3>
      </div>
      <p className="text-sm text-slate-700 mb-4">{activity.prompt}</p>

      {activity.options && (
        <div className="space-y-2">
          {activity.options.map((opt, idx) => {
            const isPicked = selected === idx;
            const isCorrect = idx === activity.correctIndex;
            let btnStyle = "bg-white border-slate-200 text-slate-800 hover:border-emerald-400";
            if (selected !== null) {
              if (isCorrect) {
                btnStyle = "bg-emerald-100 border-emerald-500 text-emerald-900 font-semibold";
              } else if (isPicked) {
                btnStyle = "bg-rose-50 border-rose-400 text-rose-800";
              }
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelected(idx)}
                className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all flex items-center justify-between gap-3 ${btnStyle}`}
              >
                <span>{opt}</span>
                {selected !== null && isCorrect && (
                  <IconCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                )}
              </button>
            );
          })}
          {selected !== null && (
            <div className="mt-3 p-3.5 rounded-xl bg-white border border-emerald-200 text-xs text-slate-700 leading-relaxed animate-fade-in">
              <span className="font-bold text-[#0B1F3A]">Explanation: </span>
              {activity.revealExplanation}
            </div>
          )}
        </div>
      )}

      {activity.steps && (
        <div className="space-y-2">
          <p className="text-xs text-slate-500 mb-2">
            Click each step in order from 1 to {activity.steps.length}:
          </p>
          {activity.steps.map((step, idx) => {
            const done = completedSteps.includes(idx);
            const isNext = idx === completedSteps.length;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleStepClick(idx)}
                className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all flex items-center justify-between ${
                  done
                    ? "bg-emerald-100 border-emerald-400 text-emerald-900 font-medium"
                    : isNext
                    ? "bg-white border-[#0B1F3A]/40 hover:border-emerald-500 text-slate-800"
                    : "bg-white/60 border-slate-200 text-slate-500"
                }`}
              >
                <span>
                  <strong className="mr-2">{idx + 1}.</strong>
                  {step}
                </span>
                {done && <IconCheck className="w-4 h-4 text-emerald-700 shrink-0" />}
              </button>
            );
          })}
          {completedSteps.length === activity.steps.length && (
            <div className="mt-3 p-3.5 rounded-xl bg-white border border-emerald-200 text-xs text-slate-700 animate-fade-in">
              <strong className="text-emerald-700">Great job! </strong>
              {activity.revealExplanation}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
