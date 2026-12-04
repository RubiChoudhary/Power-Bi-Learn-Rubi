"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type {
  AdminEmailDeliveryRecordDto,
  AdminNotificationRecordDto,
  AnnouncementDispatchResultDto,
} from "@/types/admin";

export function AdminNotificationsTab() {
  const { refreshSession } = useAuth();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<"SYSTEM" | "CONTENT">("SYSTEM");
  const [audience, setAudience] = useState<
    "ALL" | "LEARNERS" | "EDITORS" | "VERIFIED_ONLY"
  >("ALL");
  const [linkUrl, setLinkUrl] = useState("/library");
  const [sendEmail, setSendEmail] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [sending, setSending] = useState(false);
  const [announceResult, setAnnounceResult] =
    useState<AnnouncementDispatchResultDto | null>(null);
  const [announceError, setAnnounceError] = useState<string | null>(null);

  const [notifications, setNotifications] = useState<
    AdminNotificationRecordDto[]
  >([]);
  const [emailLogs, setEmailLogs] = useState<AdminEmailDeliveryRecordDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/admin/notifications?limit=20", {
        credentials: "include",
        cache: "no-store",
      }),
      fetch("/api/admin/email-deliveries?limit=20", {
        credentials: "include",
        cache: "no-store",
      }),
    ])
      .then(async ([nRes, eRes]) => {
        if (nRes.status === 401 || eRes.status === 401) {
          await refreshSession();
          return;
        }
        const nJson = nRes.ok ? await nRes.json() : null;
        const eJson = eRes.ok ? await eRes.json() : null;
        if (cancelled) return;
        if (nJson?.success) {
          setNotifications(nJson.data as AdminNotificationRecordDto[]);
        }
        if (eJson?.success) {
          setEmailLogs(eJson.data as AdminEmailDeliveryRecordDto[]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick, refreshSession]);

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!confirmed) {
      setAnnounceError(
        "Please check the explicit confirmation box before broadcasting an announcement."
      );
      return;
    }

    setSending(true);
    setAnnounceError(null);
    setAnnounceResult(null);

    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          type,
          audience,
          linkUrl: linkUrl.trim() || null,
          sendEmail,
          confirmed: true,
        }),
      });
      if (res.status === 401) {
        await refreshSession();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        setAnnounceError(
          json?.error?.message || "Unable to send platform announcement."
        );
        return;
      }
      setAnnounceResult(json.data as AnnouncementDispatchResultDto);
      setTitle("");
      setBody("");
      setConfirmed(false);
      setReloadTick((t) => t + 1);
    } catch {
      setAnnounceError("Network error while broadcasting announcement.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSendAnnouncement}
        className="card-surface p-6 space-y-4"
      >
        <div>
          <h3 className="text-base font-bold text-[#0B1F3A]">
            Platform Announcement Broadcast
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Creates deduplicated in-app notifications for selected active users. Bulk announcement emails run only in production when explicitly opted in by users.
          </p>
        </div>

        {announceError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {announceError}
          </div>
        )}
        {announceResult && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
            Created {announceResult.notificationsCreated} notification(s) across{" "}
            {announceResult.targetCount} recipient(s). Email summary:{" "}
            {announceResult.emailsSent} sent, {announceResult.emailsSkipped}{" "}
            skipped.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input
            type="text"
            required
            placeholder="Announcement title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
          />
          <select
            value={audience}
            onChange={(e) =>
              setAudience(
                e.target.value as
                  | "ALL"
                  | "LEARNERS"
                  | "EDITORS"
                  | "VERIFIED_ONLY"
              )
            }
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
          >
            <option value="ALL">Audience: All Active Users</option>
            <option value="LEARNERS">Audience: Learners Only</option>
            <option value="EDITORS">Audience: Content Editors</option>
            <option value="VERIFIED_ONLY">Audience: Verified Accounts</option>
          </select>
        </div>

        <textarea
          rows={3}
          required
          placeholder="Announcement message body..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "SYSTEM" | "CONTENT")}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
          >
            <option value="SYSTEM">Type: SYSTEM</option>
            <option value="CONTENT">Type: CONTENT</option>
          </select>
          <input
            type="text"
            placeholder="Internal link path (e.g. /library)"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white"
          />
        </div>

        <div className="space-y-2 text-xs text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600"
            />
            <span>Also send announcement email to opted-in recipients</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#0B1F3A]">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600"
            />
            <span>
              I confirm this announcement should be broadcast to the selected audience
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={sending}
          className="px-5 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C] disabled:opacity-50"
        >
          {sending ? "Broadcasting..." : "Send Announcement"}
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0B1F3A]">
            Recent In-App Notifications
          </h3>
          {loading ? (
            <p className="text-xs text-slate-500">Loading...</p>
          ) : notifications.length === 0 ? (
            <p className="text-xs text-slate-500">No notifications recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {notifications.map((n) => (
                <div key={n.id} className="py-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0B1F3A] truncate">
                      {n.title}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {n.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {n.userName} • {n.read ? "Read" : "Unread"} •{" "}
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0B1F3A]">
            Email Delivery Logs
          </h3>
          {loading ? (
            <p className="text-xs text-slate-500">Loading...</p>
          ) : emailLogs.length === 0 ? (
            <p className="text-xs text-slate-500">
              No email delivery log entries recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {emailLogs.map((log) => (
                <div key={log.id} className="py-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0B1F3A]">
                      {log.templateKey}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        log.status === "SENT"
                          ? "bg-emerald-50 text-emerald-700"
                          : log.status === "FAILED"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {log.status} ({log.attempts}x)
                    </span>
                  </div>
                  {log.lastError && (
                    <p className="text-[11px] text-rose-700 mt-0.5 truncate">
                      {log.lastError}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
