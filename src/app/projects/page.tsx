"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconArrowRight, IconCheck, IconSearch } from "@/components/common/Icons";
import type { PortfolioProjectSummaryDto } from "@/types/career";
import type { DifficultyLevel } from "@/utils/types";

export default function ProjectsPage() {
  const { user } = useAuth();
  const { progress } = useLearningProgress();

  const [projects, setProjects] = useState<PortfolioProjectSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<"All" | DifficultyLevel>(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "IN_PROGRESS" | "COMPLETED"
  >("ALL");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 200);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ limit: "50", sort: "order", order: "asc" });
    if (debouncedQuery) params.set("search", debouncedQuery);
    if (levelFilter !== "All") params.set("level", levelFilter);
    if (user && statusFilter !== "ALL") params.set("status", statusFilter);

    fetch(`/api/projects?${params.toString()}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.success) {
          setError(
            json?.error?.message || "Failed to load portfolio projects."
          );
          return;
        }
        setProjects(json.data as PortfolioProjectSummaryDto[]);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Network error while loading portfolio projects.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, levelFilter, statusFilter, user, reloadTick]);

  const completedCount = user
    ? projects.filter((p) => p.userProgress?.status === "COMPLETED").length
    : progress.completedProjects.length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Real-World Portfolio
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
            End-to-End Analytics Projects
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Build job-ready portfolio case studies with real business problems, sample CSV datasets, cleaning checklists, DAX KPIs, and presentation guides.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold shrink-0">
          Completed:{" "}
          <span className="text-emerald-400 font-bold">{completedCount}</span> /{" "}
          {projects.length}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="card-surface p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <IconSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects by title or domain..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-500 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Beginner", "Intermediate", "Advanced"] as const).map(
            (lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setLevelFilter(lvl);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  levelFilter === lvl
                    ? "bg-[#0B1F3A] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {lvl}
              </button>
            )
          )}

          {user && (
            <select
              value={statusFilter}
              onChange={(e) => {
                setLoading(true);
                setStatusFilter(
                  e.target.value as "ALL" | "IN_PROGRESS" | "COMPLETED"
                );
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          )}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card-surface p-6 h-52 bg-slate-100/70" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          No portfolio projects match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((proj) => {
            const isDone =
              proj.userProgress?.status === "COMPLETED" ||
              progress.completedProjects.includes(proj.slug);
            const pct = proj.userProgress?.completionPct ?? (isDone ? 100 : 0);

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
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <IconCheck className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : pct > 0 ? (
                        <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                          {pct}%
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <h2 className="text-lg font-bold text-[#0B1F3A] mt-3">
                    {proj.title}
                  </h2>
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
                  <span className="text-slate-500">
                    Est. {proj.duration} • Includes Sample CSV
                  </span>
                  <span className="font-bold text-[#0B1F3A] inline-flex items-center gap-1">
                    {pct > 0 && !isDone ? "Resume Project" : "Open Brief"}{" "}
                    <IconArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
