"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { ContentStatus } from "@prisma/client";

type ContentDomain =
  | "subjects"
  | "lessons"
  | "quizzes"
  | "practice"
  | "interviews"
  | "projects"
  | "achievements";

const DOMAIN_TABS: { key: ContentDomain; label: string }[] = [
  { key: "subjects", label: "Subjects" },
  { key: "lessons", label: "Lessons" },
  { key: "quizzes", label: "Quizzes" },
  { key: "practice", label: "Practice" },
  { key: "interviews", label: "Interviews" },
  { key: "projects", label: "Projects" },
  { key: "achievements", label: "Achievements" },
];

interface GenericContentRow {
  id: string;
  slug?: string;
  title?: string;
  question?: string;
  status?: ContentStatus;
  isActive?: boolean;
  level?: string;
  difficulty?: string;
  category?: string;
  track?: string;
  unlockedCount?: number;
  subjectTitle?: string;
  criteriaText?: string;
}

export function AdminContentTab() {
  const { refreshSession } = useAuth();
  const [domain, setDomain] = useState<ContentDomain>("subjects");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<GenericContentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Quick achievement creation modal/drawer state
  const [showNewAch, setShowNewAch] = useState(false);
  const [achSlug, setAchSlug] = useState("");
  const [achTitle, setAchTitle] = useState("");
  const [achDesc, setAchDesc] = useState("");
  const [achCriteria, setAchCriteria] = useState("");
  const [achRule, setAchRule] = useState("STREAK_DAYS");
  const [achThreshold, setAchThreshold] = useState(7);
  const [achSubjectSlug, setAchSubjectSlug] = useState("");
  const [creatingAch, setCreatingAch] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({ limit: "50" });
    if (search.trim()) qs.set("search", search.trim());

    const endpoint =
      domain === "achievements"
        ? "/api/admin/achievements"
        : `/api/admin/${domain}?${qs.toString()}`;

    fetch(endpoint, { credentials: "include", cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          await refreshSession();
          return null;
        }
        const json = await res.json();
        if (cancelled || !json) return;
        if (!res.ok || !json.success) {
          setError(json?.error?.message || `Unable to load ${domain}.`);
          setRows([]);
          return;
        }
        const list = Array.isArray(json.data)
          ? json.data
          : Array.isArray(json.data?.items)
          ? json.data.items
          : [];
        setRows(list as GenericContentRow[]);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError(`Network error while loading ${domain}.`);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [domain, search, reloadTick, refreshSession]);

  const handlePublishAction = async (
    id: string,
    action: "publish" | "unpublish" | "archive" | "toggleActive" | "delete"
  ) => {
    if (busyId) return;
    if (
      action === "delete" &&
      !window.confirm("Delete this record? Records with learner history are protected.")
    ) {
      return;
    }

    setBusyId(id);
    setFeedback(null);
    setError(null);

    try {
      let url = `/api/admin/${domain}/${encodeURIComponent(id)}`;
      let method: "POST" | "PATCH" | "DELETE" = "PATCH";
      let body: Record<string, unknown> | undefined;

      if (action === "publish" && (domain === "subjects" || domain === "lessons" || domain === "quizzes" || domain === "practice" || domain === "interviews")) {
        url = `/api/admin/${domain}/${encodeURIComponent(id)}/publish`;
        method = "POST";
      } else if (action === "unpublish" && (domain === "subjects" || domain === "lessons")) {
        url = `/api/admin/${domain}/${encodeURIComponent(id)}/unpublish`;
        method = "POST";
      } else if (action === "publish" || action === "unpublish" || action === "archive") {
        body = {
          status:
            action === "publish"
              ? "PUBLISHED"
              : action === "archive"
              ? "ARCHIVED"
              : "DRAFT",
        };
      } else if (action === "toggleActive") {
        const target = rows.find((r) => r.id === id);
        body = { isActive: !(target?.isActive ?? true) };
      } else if (action === "delete") {
        method = "DELETE";
      }

      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        credentials: "include",
        body: body ? JSON.stringify(body) : undefined,
      });

      if (res.status === 401) {
        await refreshSession();
        return;
      }

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json?.error?.message || "Operation failed.");
        return;
      }

      setFeedback(json.message || "Updated successfully.");
      setReloadTick((t) => t + 1);
    } catch {
      setError("Network error while updating content.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingAch) return;
    setCreatingAch(true);
    setError(null);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/achievements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          slug: achSlug.trim(),
          title: achTitle.trim(),
          description: achDesc.trim(),
          badgeColor: "#10B981",
          criteriaText: achCriteria.trim(),
          ruleType: achRule,
          threshold: Number(achThreshold),
          subjectSlug: achSubjectSlug.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json?.error?.message || "Unable to create achievement.");
        return;
      }
      setFeedback("Achievement rule created.");
      setShowNewAch(false);
      setAchSlug("");
      setAchTitle("");
      setAchDesc("");
      setAchCriteria("");
      setReloadTick((t) => t + 1);
    } catch {
      setError("Network error creating achievement.");
    } finally {
      setCreatingAch(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {DOMAIN_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setLoading(true);
                setDomain(t.key);
                setFeedback(null);
                setError(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                domain === t.key
                  ? "bg-[#0B1F3A] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {domain !== "achievements" && (
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setLoading(true);
                setSearch(e.target.value);
              }}
              placeholder={`Search ${domain}...`}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-emerald-500"
            />
          )}
          {domain === "achievements" && (
            <button
              type="button"
              onClick={() => setShowNewAch((v) => !v)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {showNewAch ? "Close Form" : "+ New Achievement"}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </div>
      )}
      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
          {feedback}
        </div>
      )}

      {domain === "achievements" && showNewAch && (
        <form
          onSubmit={handleCreateAchievement}
          className="card-surface p-5 space-y-3 bg-slate-50"
        >
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
            Create Achievement Rule
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <input
              type="text"
              required
              placeholder="slug (e.g. streak-7)"
              value={achSlug}
              onChange={(e) => setAchSlug(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
            />
            <input
              type="text"
              required
              placeholder="Title"
              value={achTitle}
              onChange={(e) => setAchTitle(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
            />
            <input
              type="text"
              required
              placeholder="Criteria label (e.g. 7-day streak)"
              value={achCriteria}
              onChange={(e) => setAchCriteria(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
            />
            <select
              value={achRule}
              onChange={(e) => setAchRule(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option value="COMPLETED_LESSONS">COMPLETED_LESSONS</option>
              <option value="PASSED_QUIZZES">PASSED_QUIZZES</option>
              <option value="SOLVED_CHALLENGES">SOLVED_CHALLENGES</option>
              <option value="COMPLETED_PROJECTS">COMPLETED_PROJECTS</option>
              <option value="PRACTICED_INTERVIEWS">PRACTICED_INTERVIEWS</option>
              <option value="SUBJECT_LESSONS_COMPLETED">
                SUBJECT_LESSONS_COMPLETED
              </option>
              <option value="SUBJECT_COMPLETED">SUBJECT_COMPLETED</option>
              <option value="STREAK_DAYS">STREAK_DAYS</option>
            </select>
            <input
              type="number"
              min={1}
              required
              value={achThreshold}
              onChange={(e) => setAchThreshold(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
            />
            <input
              type="text"
              placeholder="Subject slug(s) if subject rule"
              value={achSubjectSlug}
              onChange={(e) => setAchSubjectSlug(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Description"
            value={achDesc}
            onChange={(e) => setAchDesc(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
          />
          <button
            type="submit"
            disabled={creatingAch}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white disabled:opacity-50"
          >
            {creatingAch ? "Creating..." : "Create Achievement"}
          </button>
        </form>
      )}

      <div className="card-surface overflow-x-auto">
        {loading ? (
          <div className="p-6 text-center text-xs text-slate-500">
            Loading {domain}...
          </div>
        ) : rows.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No {domain} records match your filter.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-bold text-[#0B1F3A]">Item</th>
                <th className="px-4 py-3 font-bold text-[#0B1F3A]">Details</th>
                <th className="px-4 py-3 font-bold text-[#0B1F3A]">Status</th>
                <th className="px-4 py-3 font-bold text-[#0B1F3A] text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => {
                const label = row.title || row.question || row.slug || row.id;
                const statusBadge =
                  domain === "achievements"
                    ? row.isActive
                      ? "ACTIVE"
                      : "INACTIVE"
                    : row.status || "PUBLISHED";
                const isPublished = statusBadge === "PUBLISHED";
                return (
                  <tr key={row.id}>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="font-semibold text-[#0B1F3A] truncate">
                        {label}
                      </p>
                      {row.slug && (
                        <p className="text-[11px] font-mono text-slate-400 truncate">
                          {row.slug}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.subjectTitle ||
                        row.track ||
                        row.category ||
                        row.criteriaText ||
                        row.level ||
                        row.difficulty ||
                        "—"}
                      {typeof row.unlockedCount === "number" &&
                        ` • ${row.unlockedCount} unlocks`}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          statusBadge === "PUBLISHED" || statusBadge === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : statusBadge === "ARCHIVED" || statusBadge === "INACTIVE"
                            ? "bg-slate-100 text-slate-600"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {statusBadge}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {domain === "achievements" ? (
                        <>
                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={() =>
                              void handlePublishAction(row.id, "toggleActive")
                            }
                            className="font-semibold text-[#0B1F3A] hover:underline"
                          >
                            {row.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={() =>
                              void handlePublishAction(row.id, "delete")
                            }
                            className="font-semibold text-rose-600 hover:underline"
                          >
                            Delete
                          </button>
                        </>
                      ) : (
                        <>
                          {!isPublished && (
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() =>
                                void handlePublishAction(row.id, "publish")
                              }
                              className="font-semibold text-emerald-700 hover:underline"
                            >
                              Publish
                            </button>
                          )}
                          {isPublished &&
                            (domain === "subjects" ||
                              domain === "lessons" ||
                              domain === "projects") && (
                              <button
                                type="button"
                                disabled={busyId === row.id}
                                onClick={() =>
                                  void handlePublishAction(row.id, "unpublish")
                                }
                                className="font-semibold text-amber-700 hover:underline"
                              >
                                Unpublish
                              </button>
                            )}
                          {row.status !== "ARCHIVED" && (
                            <button
                              type="button"
                              disabled={busyId === row.id}
                              onClick={() =>
                                void handlePublishAction(row.id, "archive")
                              }
                              className="font-semibold text-slate-600 hover:underline"
                            >
                              Archive
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
