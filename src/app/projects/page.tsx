"use client";

import React from "react";
import Link from "next/link";
import { PORTFOLIO_PROJECTS } from "@/data/projects";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconArrowRight, IconCheck } from "@/components/common/Icons";

export default function ProjectsPage() {
  const { progress } = useLearningProgress();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Real-World Portfolio
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
            8 End-to-End Analytics Projects
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Build job-ready portfolio case studies with real business problems, sample CSV datasets, cleaning checklists, DAX KPIs, and presentation guides.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold shrink-0">
          Completed:{" "}
          <span className="text-emerald-400 font-bold">{progress.completedProjects.length}</span> /{" "}
          {PORTFOLIO_PROJECTS.length}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {PORTFOLIO_PROJECTS.map((proj) => {
          const isDone = progress.completedProjects.includes(proj.slug);
          return (
            <Link
              key={proj.slug}
              href={`/projects/${proj.slug}`}
              className="card-surface card-surface-hover p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    {proj.domain}
                  </span>
                  <div className="flex items-center gap-2">
                    <LevelBadge level={proj.level} />
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <IconCheck className="w-3.5 h-3.5" /> Done
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-lg font-bold text-[#0B1F3A] mt-3">{proj.title}</h2>
                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                  {proj.businessProblem}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {proj.tools.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Est. {proj.duration} • Includes Sample CSV</span>
                <span className="font-bold text-[#0B1F3A] inline-flex items-center gap-1">
                  Open Brief <IconArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
