"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { downloadCsv } from "@/utils/formatters";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconCheck } from "@/components/common/Icons";
import type {
  PortfolioProjectDetailDto,
  ProjectProgressDto,
  ProjectSubmissionDto,
} from "@/types/career";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";

const SECTION_LABELS: Record<string, string> = {
  CLEANING: "1. Data Cleaning Steps",
  DASHBOARD: "2. Dashboard Requirements",
  PRESENTATION: "3. Presentation & Polish",
};

function ProjectDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const { user, refreshSession } = useAuth();
  const {
    progress,
    toggleProjectComplete,
    pushUnlockedAchievements,
    bumpEngagementRefresh,
  } = useLearningProgress();

  const [project, setProject] = useState<PortfolioProjectDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [togglingItemId, setTogglingItemId] = useState<string | null>(null);
  const [savingProg, setSavingProg] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Submission state
  const [githubUrl, setGithubUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [submittingDeliverable, setSubmittingDeliverable] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(`/api/projects/${encodeURIComponent(slug)}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (res.status === 404) {
          if (!cancelled) {
            setNotFound(true);
            setProject(null);
            setError(null);
          }
          return;
        }
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.success) {
          setError(json?.error?.message || "Failed to load portfolio project.");
          return;
        }
        setProject(json.data as PortfolioProjectDetailDto);
        setNotFound(false);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Network error while loading portfolio project.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, user, reloadTick]);

  // Mark started/resumed timestamp cleanly for authenticated user
  useEffect(() => {
    if (!user || !project) return;
    void fetch(`/api/projects/${encodeURIComponent(slug)}/start`, {
      method: "POST",
      credentials: "include",
    }).catch(() => {});
  }, [user, slug, project]);

  const handleToggleChecklistItem = async (
    itemId: string,
    nextCompleted: boolean
  ) => {
    if (!user || !project || togglingItemId) return;
    setTogglingItemId(itemId);
    setFeedbackMsg(null);

    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(slug)}/checklist/${encodeURIComponent(itemId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ completed: nextCompleted }),
        }
      );

      if (res.status === 401) {
        await refreshSession();
        return;
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedbackMsg(json?.error?.message || "Unable to update checklist item.");
        return;
      }

      const updatedProg = json.data.progress as ProjectProgressDto;
      pushUnlockedAchievements(
        json.data?.newlyUnlockedAchievements as
          | UnlockedAchievementNoticeDto[]
          | undefined
      );
      if (updatedProg.status === "COMPLETED") {
        bumpEngagementRefresh();
      }
      setProject((prev) =>
        prev
          ? {
              ...prev,
              userProgress: updatedProg,
              checklistItems: prev.checklistItems.map((ci) =>
                ci.id === itemId ? { ...ci, completed: nextCompleted } : ci
              ),
            }
          : prev
      );
      setFeedbackMsg(
        `Checklist updated (${updatedProg.completionPct}% complete)`
      );
    } catch {
      setFeedbackMsg("Network error while updating checklist.");
    } finally {
      setTogglingItemId(null);
    }
  };

  const handleToggleComplete = async () => {
    if (!project) return;
    if (!user) {
      toggleProjectComplete(project.slug);
      return;
    }
    if (savingProg) return;

    const currentDone = project.userProgress?.status === "COMPLETED";
    setSavingProg(true);
    setFeedbackMsg(null);

    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(slug)}/progress`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ completed: !currentDone }),
        }
      );
      if (res.status === 401) {
        await refreshSession();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedbackMsg(
          json?.error?.message || "Unable to update project progress."
        );
        return;
      }

      const updatedProg = json.data as ProjectProgressDto;
      pushUnlockedAchievements(
        json.data?.newlyUnlockedAchievements as
          | UnlockedAchievementNoticeDto[]
          | undefined
      );
      if (updatedProg.status === "COMPLETED") {
        bumpEngagementRefresh();
      }
      setProject((prev) =>
        prev ? { ...prev, userProgress: updatedProg } : prev
      );
      setFeedbackMsg(
        updatedProg.status === "COMPLETED"
          ? "Project marked complete!"
          : "Project moved back to in progress."
      );
    } catch {
      setFeedbackMsg("Network error while updating project completion.");
    } finally {
      setSavingProg(false);
    }
  };

  const handleCreateSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !project || submittingDeliverable) return;
    setSubError(null);
    setSubmittingDeliverable(true);

    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(slug)}/submissions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            githubUrl: githubUrl.trim() || null,
            liveUrl: liveUrl.trim() || null,
            notes: notes.trim() || null,
          }),
        }
      );
      if (res.status === 401) {
        await refreshSession();
        setSubError("Session expired. Please sign in again.");
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        setSubError(json?.error?.message || "Failed to save submission.");
        return;
      }

      const created = json.data as ProjectSubmissionDto;
      setProject((prev) =>
        prev
          ? {
              ...prev,
              submissions: [created, ...(prev.submissions ?? [])],
            }
          : prev
      );
      setGithubUrl("");
      setLiveUrl("");
      setNotes("");
      setFeedbackMsg("Deliverable submitted!");
    } catch {
      setSubError("Network error while saving submission.");
    } finally {
      setSubmittingDeliverable(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-pulse pb-12">
        <div className="card-surface p-8 h-48 bg-slate-100/70" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="card-surface p-6 h-40 bg-slate-100/70" />
          <div className="card-surface p-6 h-40 bg-slate-100/70" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto card-surface p-8 text-center space-y-3 border border-rose-200 bg-rose-50/40">
        <p className="text-base font-bold text-rose-800">{error}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setReloadTick((t) => t + 1);
          }}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="card-surface p-8 text-center">
        <h1 className="text-xl font-bold text-[#0B1F3A]">Project Not Found</h1>
        <Link
          href="/projects"
          className="text-sm font-semibold text-emerald-600 mt-3 inline-block"
        >
          ← Back to Projects
        </Link>
      </div>
    );
  }

  const isDone = user
    ? project.userProgress?.status === "COMPLETED"
    : progress.completedProjects.includes(project.slug);
  const completionPct = project.userProgress?.completionPct ?? (isDone ? 100 : 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#0B1F3A]">
          Dashboard
        </Link>
        <span>/</span>
        <Link href="/projects" className="hover:text-[#0B1F3A]">
          Projects
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#0B1F3A]">{project.title}</span>
      </nav>

      {feedbackMsg && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900">
          {feedbackMsg}
        </div>
      )}

      {/* Header */}
      <header className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              {project.domain}
            </span>
            <LevelBadge level={project.level} />
            <span className="text-xs text-slate-500">
              • {project.duration}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                downloadCsv(project.sampleCsvFilename, project.sampleCsvContent)
              }
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-50 transition-colors"
            >
              ↓ Download Sample CSV
            </button>
            <button
              type="button"
              disabled={savingProg}
              onClick={() => void handleToggleComplete()}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                isDone
                  ? "bg-emerald-600 text-white"
                  : "bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
              }`}
            >
              <IconCheck className="w-3.5 h-3.5" />
              <span>{isDone ? "Project Completed" : "Mark Complete"}</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-4">
          {project.title}
        </h1>

        <div className="flex flex-wrap gap-2 mt-3">
          {project.tools.map((t) => (
            <span
              key={t}
              className="text-xs font-semibold px-3 py-1 rounded-lg bg-slate-100 text-slate-700"
            >
              {t}
            </span>
          ))}
        </div>

        {user && (
          <div className="mt-5 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-600">
                Checklist Progress
              </span>
              <span className="font-bold text-[#0B1F3A]">
                {completionPct}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {/* Problem & Objective */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card-surface p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-rose-700 mb-2">
            Business Problem
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {project.businessProblem}
          </p>
        </div>
        <div className="card-surface p-6 border-l-4 border-l-emerald-500">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-700 mb-2">
            Project Objective
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {project.objective}
          </p>
        </div>
      </section>

      {/* Interactive Checklist (for signed-in learners) */}
      {project.checklistItems.length > 0 && (
        <section className="card-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Project Execution Checklist
              </h2>
              <p className="text-xs text-slate-500">
                Tick off milestones as you progress—completion percentage updates automatically.
              </p>
            </div>
            {!user && (
              <Link
                href={`/login?next=${encodeURIComponent(`/projects/${project.slug}`)}`}
                className="text-xs font-semibold text-emerald-600 hover:underline"
              >
                Sign in to save checklist progress →
              </Link>
            )}
          </div>

          {(["CLEANING", "DASHBOARD", "PRESENTATION"] as const).map((sec) => {
            const items = project.checklistItems.filter(
              (ci) => ci.section === sec
            );
            if (items.length === 0) return null;
            return (
              <div key={sec} className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {SECTION_LABELS[sec]}
                </p>
                <div className="space-y-1.5">
                  {items.map((item) => {
                    const checked = Boolean(item.completed);
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-sm transition-colors ${
                          checked
                            ? "bg-emerald-50/50 border-emerald-200 text-slate-700 line-through"
                            : "bg-slate-50 border-slate-200 text-[#0B1F3A]"
                        } ${user ? "cursor-pointer hover:bg-white" : ""}`}
                      >
                        <input
                          type="checkbox"
                          disabled={!user || togglingItemId === item.id}
                          checked={checked}
                          onChange={(e) =>
                            void handleToggleChecklistItem(
                              item.id,
                              e.target.checked
                            )
                          }
                          className="mt-1 rounded border-slate-300 text-emerald-600"
                        />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Dataset Structure */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            Dataset Structure
          </h2>
          <span className="text-xs font-mono text-slate-500">
            {project.sampleCsvFilename}
          </span>
        </div>
        {project.datasetStructure.map((tbl) => (
          <div
            key={tbl.tableName}
            className="rounded-xl border border-slate-200 overflow-x-auto"
          >
            <p className="px-4 py-2 bg-slate-100 text-xs font-bold text-[#0B1F3A] border-b border-slate-200">
              Table: {tbl.tableName}
            </p>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2 font-semibold text-slate-600">
                    Column
                  </th>
                  <th className="px-4 py-2 font-semibold text-slate-600">
                    Type
                  </th>
                  <th className="px-4 py-2 font-semibold text-slate-600">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tbl.columns.map((col) => (
                  <tr key={col.name}>
                    <td className="px-4 py-2 font-mono font-semibold text-[#0B1F3A]">
                      {col.name}
                    </td>
                    <td className="px-4 py-2 text-emerald-700 font-medium">
                      {col.type}
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {col.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </section>

      {/* Cleaning & Analysis Process */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] mb-3">
            Data Cleaning Steps
          </h2>
          <ul className="space-y-2">
            {project.cleaningSteps.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-slate-700"
              >
                <span className="font-bold text-emerald-600">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] mb-3">
            Analysis Process
          </h2>
          <ul className="space-y-2">
            {project.analysisProcess.map((step, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-slate-700"
              >
                <span className="font-bold text-[#0B1F3A]">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Important KPIs */}
      <section className="card-surface p-6">
        <h2 className="text-lg font-bold text-[#0B1F3A] mb-3">
          Important KPIs &amp; Formulas
        </h2>
        <div className="space-y-3">
          {project.kpis.map((kpi) => (
            <div
              key={kpi.name}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#0B1F3A]">
                  {kpi.name}
                </span>
                <span className="text-xs text-slate-500">{kpi.meaning}</span>
              </div>
              <pre className="mt-2 p-2.5 rounded-lg bg-[#0B1F3A] text-emerald-300 font-mono text-xs overflow-x-auto">
                <code>{kpi.formula}</code>
              </pre>
            </div>
          ))}
        </div>
      </section>

      {/* Dashboard Requirements & Expected Insights */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] mb-3">
            Dashboard Requirements
          </h2>
          <ul className="space-y-2">
            {project.dashboardRequirements.map((req) => (
              <li
                key={req}
                className="flex items-start gap-2 text-sm text-slate-700"
              >
                <IconCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] mb-3">
            Expected Insights
          </h2>
          <ul className="space-y-2">
            {project.expectedInsights.map((ins) => (
              <li
                key={ins}
                className="flex items-start gap-2 text-sm text-slate-700"
              >
                <span className="text-emerald-600 font-bold">•</span>
                <span>{ins}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Final Presentation */}
      <section className="rounded-2xl bg-[#0B1F3A] text-white p-6">
        <h2 className="text-base font-bold text-emerald-300 mb-2">
          Final Portfolio Presentation Tips
        </h2>
        <ul className="space-y-2">
          {project.presentationTips.map((tip) => (
            <li
              key={tip}
              className="flex items-start gap-2 text-sm text-slate-200"
            >
              <IconCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Deliverable Links & Notes Submission */}
      {user && (
        <section className="card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            Submit Project Links &amp; Notes
          </h2>

          {subError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {subError}
            </div>
          )}

          <form onSubmit={handleCreateSubmission} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                  GitHub Repository URL (optional)
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username/project"
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                  Live Dashboard / Report URL (optional)
                </label>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://app.powerbi.com/..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                Key Business Insights &amp; Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Summarize your top analytical findings..."
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submittingDeliverable}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {submittingDeliverable ? "Submitting..." : "Save Submission"}
            </button>
          </form>

          {project.submissions && project.submissions.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Your Previous Submissions
              </p>
              {project.submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    {sub.githubUrl && (
                      <p className="truncate">
                        <strong>GitHub:</strong> {sub.githubUrl}
                      </p>
                    )}
                    {sub.liveUrl && (
                      <p className="truncate">
                        <strong>Live Dashboard:</strong> {sub.liveUrl}
                      </p>
                    )}
                    {sub.notes && (
                      <p className="text-slate-600 line-clamp-2">{sub.notes}</p>
                    )}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold shrink-0">
                    {sub.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function ProjectDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Loading project...
        </div>
      }
    >
      <ProjectDetailContent />
    </Suspense>
  );
}
