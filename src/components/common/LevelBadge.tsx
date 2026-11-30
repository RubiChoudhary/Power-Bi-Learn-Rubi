import React from "react";
import { DifficultyLevel } from "@/utils/types";

const LEVEL_STYLES: Record<DifficultyLevel, string> = {
  Beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Intermediate: "bg-amber-50 text-amber-700 border-amber-200",
  Advanced: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

export function LevelBadge({ level }: { level: DifficultyLevel }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${LEVEL_STYLES[level]}`}
    >
      {level}
    </span>
  );
}
