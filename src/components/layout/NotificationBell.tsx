"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IconBell, IconCheck } from "@/components/common/Icons";
import { useAuth } from "@/context/AuthContext";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { apiClient, getApiErrorMessage } from "@/lib/apiClient";
import type { NotificationDto } from "@/types/engagement";

const TYPE_BADGE: Record<string, string> = {
  ACHIEVEMENT: "bg-emerald-50 text-emerald-700 border-emerald-200",
  STREAK: "bg-amber-50 text-amber-700 border-amber-200",
  LESSON: "bg-sky-50 text-sky-700 border-sky-200",
  QUIZ: "bg-indigo-50 text-indigo-700 border-indigo-200",
  PRACTICE: "bg-teal-50 text-teal-700 border-teal-200",
  PROJECT: "bg-pink-50 text-pink-700 border-pink-200",
  SYSTEM: "bg-slate-100 text-slate-700 border-slate-200",
  CONTENT: "bg-violet-50 text-violet-700 border-violet-200",
};

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function NotificationBell() {
  const { user } = useAuth();
  if (!user) return null;
  return <NotificationBellInner key={user.id} />;
}

function NotificationBellInner() {
  const { engagementRefreshTick } = useLearningProgress();

  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [items, setItems] = useState<NotificationDto[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [busyAll, setBusyAll] = useState(false);
  const [reloadListTick, setReloadListTick] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const lastFocusFetchRef = useRef(0);

  // Close panel on outside click
  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  // Fetch unread count on mount, engagement mutation ticks, and throttled tab focus
  useEffect(() => {
    const controller = new AbortController();

    const loadUnread = async () => {
      try {
        const data = await apiClient.get<{ unreadCount?: number }>(
          "/api/notifications/unread-count",
          { signal: controller.signal }
        );
        if (
          !controller.signal.aborted &&
          typeof data?.unreadCount === "number"
        ) {
          setUnreadCount(data.unreadCount);
        }
      } catch {
        // Non-blocking header badge
      }
    };

    void loadUnread();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const now = Date.now();
        if (now - lastFocusFetchRef.current >= 30_000) {
          lastFocusFetchRef.current = now;
          void loadUnread();
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [engagementRefreshTick]);

  // Load dropdown list when opened or filter changes
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();

    apiClient
      .get<{ items?: NotificationDto[]; unreadCount?: number }>(
        `/api/notifications?limit=15&unreadOnly=${unreadOnly ? "true" : "false"}`,
        { signal: controller.signal }
      )
      .then((data) => {
        if (controller.signal.aborted) return;
        setItems(data?.items ?? []);
        if (typeof data?.unreadCount === "number") {
          setUnreadCount(data.unreadCount);
        }
        setListError(null);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setListError(
            getApiErrorMessage(err, "Unable to load notifications.")
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingList(false);
      });

    return () => {
      controller.abort();
    };
  }, [open, unreadOnly, reloadListTick, engagementRefreshTick]);

  const handleToggleOpen = () => {
    const next = !open;
    if (next) {
      setLoadingList(true);
      setListError(null);
    }
    setOpen(next);
  };

  const handleMarkRead = async (id: string) => {
    try {
      await apiClient.patch(`/api/notifications/${encodeURIComponent(id)}/read`, {
        read: true,
      });
      setItems((prev) =>
        prev
          .map((item) =>
            item.id === id
              ? { ...item, read: true, readAt: new Date().toISOString() }
              : item
          )
          .filter((item) => (!unreadOnly ? true : !item.read))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // Ignore transient toggle failure
    }
  };

  const handleMarkAllRead = async () => {
    if (busyAll) return;
    setBusyAll(true);
    try {
      await apiClient.patch("/api/notifications/read-all");
      setItems((prev) =>
        unreadOnly
          ? []
          : prev.map((item) => ({
              ...item,
              read: true,
              readAt: item.readAt ?? new Date().toISOString(),
            }))
      );
      setUnreadCount(0);
    } catch {
      // Ignore transient mark-all failure
    } finally {
      setBusyAll(false);
    }
  };

  const handleDelete = async (item: NotificationDto) => {
    try {
      await apiClient.delete(`/api/notifications/${encodeURIComponent(item.id)}`);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      if (!item.read) {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch {
      // Ignore transient delete error
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors"
      >
        <IconBell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-40 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0B1F3A]">Notifications</h3>
              <p className="text-[11px] text-slate-500">
                {unreadCount} unread update{unreadCount === 1 ? "" : "s"}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                disabled={busyAll}
                onClick={() => void handleMarkAllRead()}
                className="text-xs font-semibold text-emerald-600 hover:underline disabled:opacity-50"
              >
                {busyAll ? "Marking..." : "Mark all read"}
              </button>
            )}
          </div>

          <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-2 bg-slate-50">
            <button
              type="button"
              onClick={() => {
                setLoadingList(true);
                setUnreadOnly(false);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                !unreadOnly
                  ? "bg-[#0B1F3A] text-white"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => {
                setLoadingList(true);
                setUnreadOnly(true);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                unreadOnly
                  ? "bg-[#0B1F3A] text-white"
                  : "text-slate-600 hover:bg-white"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {loadingList ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Loading notifications...
              </div>
            ) : listError ? (
              <div className="p-5 text-center space-y-2">
                <p className="text-xs text-rose-700">{listError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setLoadingList(true);
                    setReloadListTick((t) => t + 1);
                  }}
                  className="text-xs font-semibold text-[#0B1F3A] underline"
                >
                  Retry
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                {unreadOnly
                  ? "You are all caught up—no unread notifications."
                  : "No notifications yet. Complete lessons, quizzes, or projects to earn milestones."}
              </div>
            ) : (
              items.map((item) => {
                const badgeClass =
                  TYPE_BADGE[item.type] ?? TYPE_BADGE.SYSTEM;
                return (
                  <div
                    key={item.id}
                    className={`p-3.5 transition-colors ${
                      item.read ? "bg-white" : "bg-emerald-50/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeClass}`}
                      >
                        {item.type}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>

                    {item.linkUrl ? (
                      <Link
                        href={item.linkUrl}
                        onClick={() => {
                          if (!item.read) void handleMarkRead(item.id);
                          setOpen(false);
                        }}
                        className="block mt-1.5 group"
                      >
                        <p className="text-xs font-bold text-[#0B1F3A] group-hover:text-emerald-700">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                          {item.body}
                        </p>
                      </Link>
                    ) : (
                      <div className="mt-1.5">
                        <p className="text-xs font-bold text-[#0B1F3A]">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                          {item.body}
                        </p>
                      </div>
                    )}

                    <div className="mt-2 flex items-center justify-end gap-3">
                      {!item.read && (
                        <button
                          type="button"
                          onClick={() => void handleMarkRead(item.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                        >
                          <IconCheck className="w-3 h-3" /> Mark read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        className="text-[11px] font-medium text-slate-400 hover:text-rose-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-[11px]">
            <Link
              href="/achievements"
              onClick={() => setOpen(false)}
              className="font-semibold text-[#0B1F3A] hover:underline"
            >
              View achievements
            </Link>
            <Link
              href="/profile#notifications"
              onClick={() => setOpen(false)}
              className="font-semibold text-emerald-700 hover:underline"
            >
              Preferences →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
