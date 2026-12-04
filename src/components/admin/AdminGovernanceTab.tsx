"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { AdminAuditLogDto, PlatformSettingsDto } from "@/types/admin";

export function AdminGovernanceTab() {
  const { refreshSession } = useAuth();

  // Audit logs state
  const [logs, setLogs] = useState<AdminAuditLogDto[]>([]);
  const [actionFilter, setActionFilter] = useState("");
  const [entityFilter, setEntityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [logsError, setLogsError] = useState<string | null>(null);

  // Settings state
  const [settings, setSettings] = useState<PlatformSettingsDto | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);
  const [settingsErr, setSettingsErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({
      page: String(page),
      limit: "20",
    });
    if (actionFilter.trim()) qs.set("action", actionFilter.trim());
    if (entityFilter.trim()) qs.set("entityType", entityFilter.trim());

    fetch(`/api/admin/audit-logs?${qs.toString()}`, {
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
          setLogsError(json?.error?.message || "Unable to load audit logs.");
          return;
        }
        setLogs(json.data as AdminAuditLogDto[]);
        setTotalPages(json.meta?.totalPages ?? 1);
        setLogsError(null);
      })
      .catch(() => {
        if (!cancelled) setLogsError("Network error loading audit logs.");
      })
      .finally(() => {
        if (!cancelled) setLoadingLogs(false);
      });

    return () => {
      cancelled = true;
    };
  }, [actionFilter, entityFilter, page, refreshSession]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/settings", {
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
          setSettingsErr(
            json?.error?.message || "Unable to load system settings."
          );
          return;
        }
        setSettings(json.data as PlatformSettingsDto);
        setSettingsErr(null);
      })
      .catch(() => {
        if (!cancelled) setSettingsErr("Network error loading system settings.");
      })
      .finally(() => {
        if (!cancelled) setLoadingSettings(false);
      });

    return () => {
      cancelled = true;
    };
  }, [refreshSession]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings || savingSettings) return;
    setSavingSettings(true);
    setSettingsMsg(null);
    setSettingsErr(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          platformName: settings.platformName,
          platformDescription: settings.platformDescription,
          supportEmail: settings.supportEmail,
          maintenanceMode: settings.maintenanceMode,
          publicRegistrationEnabled: settings.publicRegistrationEnabled,
          defaultDailyGoalMinutes: Number(settings.defaultDailyGoalMinutes),
          defaultQuizPassPct: Number(settings.defaultQuizPassPct),
          defaultInAppToasts: settings.defaultInAppToasts,
          defaultEmailAchievementAlerts: settings.defaultEmailAchievementAlerts,
        }),
      });
      if (res.status === 401) {
        await refreshSession();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        setSettingsErr(
          json?.error?.message || "Unable to update system settings."
        );
        return;
      }
      setSettings(json.data as PlatformSettingsDto);
      setSettingsMsg(json.message || "System settings saved.");
    } catch {
      setSettingsErr("Network error saving system settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Platform Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="card-surface p-6 space-y-4"
      >
        <div>
          <h3 className="text-base font-bold text-[#0B1F3A]">Platform Settings</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin-managed platform configuration backed by PostgreSQL SystemSetting and logged in Audit Logs.
          </p>
        </div>

        {settingsErr && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {settingsErr}
          </div>
        )}
        {settingsMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            {settingsMsg}
          </div>
        )}

        {loadingSettings || !settings ? (
          <p className="text-xs text-slate-500">Loading settings...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[#0B1F3A] mb-1">
                  Platform Name
                </label>
                <input
                  type="text"
                  required
                  value={settings.platformName}
                  onChange={(e) =>
                    setSettings({ ...settings, platformName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#0B1F3A] mb-1">
                  Support Email
                </label>
                <input
                  type="email"
                  required
                  value={settings.supportEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, supportEmail: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-[#0B1F3A] mb-1">
                  Platform Description
                </label>
                <input
                  type="text"
                  required
                  value={settings.platformDescription}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      platformDescription: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#0B1F3A] mb-1">
                  Default Daily Goal (minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={settings.defaultDailyGoalMinutes}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      defaultDailyGoalMinutes: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#0B1F3A] mb-1">
                  Default Quiz Pass %
                </label>
                <input
                  type="number"
                  min={30}
                  max={100}
                  value={settings.defaultQuizPassPct}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      defaultQuizPassPct: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.publicRegistrationEnabled}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      publicRegistrationEnabled: e.target.checked,
                    })
                  }
                  className="rounded border-slate-300 text-emerald-600"
                />
                <span>Allow public learner registration</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      maintenanceMode: e.target.checked,
                    })
                  }
                  className="rounded border-slate-300 text-emerald-600"
                />
                <span>Maintenance mode banner active</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {savingSettings ? "Saving..." : "Save Settings"}
            </button>
          </>
        )}
      </form>

      {/* Immutable Audit Trail */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#0B1F3A]">
              Administrative &amp; Security Audit Logs
            </h3>
            <p className="text-xs text-slate-500">
              Append-only trail of role changes, account suspensions, publishing actions, announcements, and settings updates.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <input
              type="text"
              placeholder="Filter action (e.g. USER)"
              value={actionFilter}
              onChange={(e) => {
                setLoadingLogs(true);
                setPage(1);
                setActionFilter(e.target.value);
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white"
            />
            <input
              type="text"
              placeholder="Entity type (e.g. User)"
              value={entityFilter}
              onChange={(e) => {
                setLoadingLogs(true);
                setPage(1);
                setEntityFilter(e.target.value);
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white"
            />
          </div>
        </div>

        {logsError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {logsError}
          </div>
        )}

        <div className="overflow-x-auto">
          {loadingLogs ? (
            <p className="text-xs text-slate-500 py-4">Loading audit logs...</p>
          ) : logs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No matching audit records found.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2.5 font-bold text-[#0B1F3A]">
                    Timestamp
                  </th>
                  <th className="px-3 py-2.5 font-bold text-[#0B1F3A]">Action</th>
                  <th className="px-3 py-2.5 font-bold text-[#0B1F3A]">Target</th>
                  <th className="px-3 py-2.5 font-bold text-[#0B1F3A]">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-bold text-[#0B1F3A]">
                      {log.action}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {log.entityType} ({log.entityId.slice(0, 12)}…)
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {log.actor ? `${log.actor.name} (${log.actor.role})` : "System"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs pt-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setLoadingLogs(true);
                setPage((p) => Math.max(1, p - 1));
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-slate-500">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => {
                setLoadingLogs(true);
                setPage((p) => p + 1);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
