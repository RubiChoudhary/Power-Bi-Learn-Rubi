"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { AdminDashboardStatsDto } from "@/types/admin";

type ReportKey =
  | "users"
  | "learning"
  | "quizzes"
  | "practice"
  | "interviews"
  | "projects"
  | "achievements";

const REPORT_TABS: { key: ReportKey; label: string }[] = [
  { key: "learning", label: "Learning Progress" },
  { key: "quizzes", label: "Quizzes" },
  { key: "practice", label: "Practice" },
  { key: "interviews", label: "Interviews" },
  { key: "projects", label: "Projects" },
  { key: "achievements", label: "Achievements" },
  { key: "users", label: "Users" },
];

export function AdminOverviewTab() {
  const { refreshSession } = useAuth();
  const [stats, setStats] = useState<AdminDashboardStatsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [reportKey, setReportKey] = useState<ReportKey>("learning");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reportData, setReportData] = useState<Record<string, unknown> | null>(
    null
  );
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/dashboard/stats", {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (res.status === 401) {
          await refreshSession();
          return null;
        }
        const json = await res.json();
        if (cancelled || !json) return;
        if (!res.ok || !json.success) {
          setError(
            json?.error?.message || "Unable to load admin dashboard stats."
          );
          return;
        }
        setStats(json.data as AdminDashboardStatsDto);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError("Network error while loading dashboard stats.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick, refreshSession]);

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams();
    if (fromDate) qs.set("from", new Date(`${fromDate}T00:00:00.000Z`).toISOString());
    if (toDate) qs.set("to", new Date(`${toDate}T23:59:59.999Z`).toISOString());

    fetch(`/api/admin/analytics/${reportKey}?${qs.toString()}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (res.status === 401) {
          await refreshSession();
          return null;
        }
        const json = await res.json();
        if (cancelled || !json) return;
        if (!res.ok || !json.success) {
          setReportError(
            json?.error?.message || "Unable to load analytics report."
          );
          return;
        }
        setReportData(json.data as Record<string, unknown>);
        setReportError(null);
      })
      .catch(() => {
        if (!cancelled) setReportError("Network error while loading report.");
      })
      .finally(() => {
        if (!cancelled) setReportLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reportKey, fromDate, toDate, reloadTick, refreshSession]);

  if (loading && !stats) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="card-surface p-5 h-24 animate-pulse bg-slate-50" />
        ))}
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between">
        <span>{error}</span>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setReloadTick((t) => t + 1);
          }}
          className="font-bold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Registered Users</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1">
            {stats.users.total}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.users.active} active • {stats.users.suspended} suspended • +
            {stats.users.newLast30Days} (30d)
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">
            Published Curriculum
          </p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {stats.learning.publishedLessons} Lessons
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.learning.publishedSubjects} subjects •{" "}
            {stats.learning.lessonCompletions} completions
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">
            Quizzes &amp; Practice
          </p>
          <p className="text-2xl font-bold text-indigo-700 mt-1">
            {stats.quizzesAndPractice.averageQuizScorePct}% Avg Quiz
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.quizzesAndPractice.quizAttempts} quiz tries •{" "}
            {stats.quizzesAndPractice.practiceCorrectCount}/
            {stats.quizzesAndPractice.practiceSubmissions} practice solved
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">
            Interviews &amp; Projects
          </p>
          <p className="text-2xl font-bold text-amber-700 mt-1">
            {stats.projects.completed} Projects Done
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.interviews.totalAttempts} interview attempts •{" "}
            {stats.projects.submissionsCount} deliverables
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Achievements</p>
          <p className="text-2xl font-bold text-violet-700 mt-1">
            {stats.achievements.totalUnlocked} Unlocked
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Across {stats.achievements.activeDefinitions} active rules
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">In-App Alerts</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1">
            {stats.notifications.totalCreated} Sent
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.notifications.unreadCount} currently unread
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Email Deliveries</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {stats.notifications.emailSent} Delivered
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.notifications.emailFailed} failed •{" "}
            {stats.notifications.emailSkipped} skipped
          </p>
        </div>

        <div className="card-surface p-4">
          <p className="text-xs text-slate-500 font-medium">Role Distribution</p>
          <p className="text-sm font-bold text-[#0B1F3A] mt-2">
            {stats.users.byRole.LEARNER} Learners •{" "}
            {stats.users.byRole.CONTENT_EDITOR} Editors •{" "}
            {stats.users.byRole.ADMIN} Admins
          </p>
        </div>
      </div>

      {/* Top Unlocked Achievements */}
      {stats.achievements.topUnlocked.length > 0 && (
        <section className="card-surface p-5">
          <h3 className="text-sm font-bold text-[#0B1F3A] mb-3">
            Most Frequently Unlocked Milestones
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {stats.achievements.topUnlocked.map((ach) => (
              <div
                key={ach.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              >
                <p className="font-bold text-[#0B1F3A] truncate">{ach.title}</p>
                <p className="text-emerald-700 font-semibold mt-1">
                  {ach.unlocksCount} unlock{ach.unlocksCount === 1 ? "" : "s"}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Aggregated Analytics Reports */}
      <section className="card-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              Platform Analytics Reports
            </h3>
            <p className="text-[11px] text-slate-500">
              Server-aggregated metrics with validated date window filters.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setReportLoading(true);
                setFromDate(e.target.value);
              }}
              aria-label="Report start date"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setReportLoading(true);
                setToDate(e.target.value);
              }}
              aria-label="Report end date"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {REPORT_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setReportLoading(true);
                setReportKey(t.key);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                reportKey === t.key
                  ? "bg-[#0B1F3A] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {reportLoading ? (
          <p className="text-xs text-slate-500 py-4">Loading report data...</p>
        ) : reportError ? (
          <p className="text-xs text-rose-700 py-2">{reportError}</p>
        ) : reportData ? (
          <pre className="p-4 rounded-xl bg-slate-900 text-emerald-300 text-[11px] overflow-x-auto max-h-80">
            {JSON.stringify(reportData, null, 2)}
          </pre>
        ) : null}
      </section>
    </div>
  );
}
