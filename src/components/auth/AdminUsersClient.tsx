"use client";

import React, { useEffect, useState } from "react";
import { useAuth, type AuthAccountStatus, type AuthRole } from "@/context/AuthContext";
import type { AdminUserDetailDto, AdminUserListItemDto } from "@/types/admin";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  status: AuthAccountStatus;
  emailVerifiedAt: string | null;
  createdAt: string;
  lastLoginAt?: string | null;
  activitySummary?: AdminUserListItemDto["activitySummary"];
}

export function AdminUsersClient({
  initialUsers,
  currentAdminId,
}: {
  initialUsers: AdminUserRow[];
  currentAdminId: string;
}) {
  const { refreshSession } = useAuth();
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<AuthRole | "">("");
  const [statusFilter, setStatusFilter] = useState<AuthAccountStatus | "">("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [selectedUserDetail, setSelectedUserDetail] =
    useState<AdminUserDetailDto | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({
      page: String(page),
      limit: "20",
    });
    if (search.trim()) qs.set("search", search.trim());
    if (roleFilter) qs.set("role", roleFilter);
    if (statusFilter) qs.set("status", statusFilter);

    fetch(`/api/admin/users?${qs.toString()}`, {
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
        const rows = (json.data?.items ?? json.users) as
          | AdminUserRow[]
          | undefined;
        if (rows) {
          setUsers(rows);
          setTotalPages(json.meta?.totalPages ?? 1);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search, roleFilter, statusFilter, page, reloadTick, refreshSession]);

  const handleUpdate = async (
    targetId: string,
    patch: { role?: AuthRole; status?: AuthAccountStatus }
  ) => {
    if (
      patch.status === "SUSPENDED" &&
      !window.confirm("Suspend this account and revoke its active sessions?")
    ) {
      return;
    }
    if (
      patch.role &&
      !window.confirm(`Confirm changing this user's role to ${patch.role}?`)
    ) {
      return;
    }

    setSavingId(targetId);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch(`/api/admin/users/${targetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(patch),
      });
      if (res.status === 401) {
        await refreshSession();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Failed to update user.");
        return;
      }

      const updatedUser = data.user ?? data.data;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetId
            ? { ...u, role: updatedUser.role, status: updatedUser.status }
            : u
        )
      );
      setMessage(
        `Updated ${updatedUser.email} (${updatedUser.role}, ${updatedUser.status}).`
      );
      setReloadTick((t) => t + 1);
    } catch {
      setError("Network error while updating user.");
    } finally {
      setSavingId(null);
    }
  };

  const handleInspectUser = async (userId: string) => {
    setLoadingDetail(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (res.status === 401) {
        await refreshSession();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json?.error?.message || "Unable to load learner detail.");
        return;
      }
      setSelectedUserDetail(json.data as AdminUserDetailDto);
    } catch {
      setError("Network error while loading user details.");
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setLoading(true);
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search name or email..."
          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white flex-1 min-w-[200px]"
        />
        <select
          value={roleFilter}
          onChange={(e) => {
            setLoading(true);
            setPage(1);
            setRoleFilter(e.target.value as AuthRole | "");
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
        >
          <option value="">All Roles</option>
          <option value="LEARNER">Learner</option>
          <option value="CONTENT_EDITOR">Content Editor</option>
          <option value="ADMIN">Admin</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setLoading(true);
            setPage(1);
            setStatusFilter(e.target.value as AuthAccountStatus | "");
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {error}
        </div>
      )}
      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
          {message}
        </div>
      )}

      {selectedUserDetail && (
        <div className="card-surface p-5 border-emerald-300 bg-emerald-50/30 space-y-3 text-xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-[#0B1F3A]">
                {selectedUserDetail.name} ({selectedUserDetail.email})
              </h4>
              <p className="text-slate-600 mt-0.5">
                {selectedUserDetail.role} • {selectedUserDetail.status} • Joined{" "}
                {new Date(selectedUserDetail.createdAt).toLocaleDateString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedUserDetail(null)}
              className="font-bold text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <span className="text-slate-500">Lessons Done</span>
              <p className="text-base font-bold text-[#0B1F3A]">
                {selectedUserDetail.lessonProgressSummary.completedCount}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <span className="text-slate-500">Quizzes Passed</span>
              <p className="text-base font-bold text-emerald-700">
                {selectedUserDetail.quizSummary.passedCount}/
                {selectedUserDetail.quizSummary.attemptsCount}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <span className="text-slate-500">Practice Solved</span>
              <p className="text-base font-bold text-indigo-700">
                {selectedUserDetail.practiceSummary.solvedChallengesCount}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <span className="text-slate-500">Projects Done</span>
              <p className="text-base font-bold text-amber-700">
                {selectedUserDetail.projectSummary.completedCount}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <span className="text-slate-500">Achievements</span>
              <p className="text-base font-bold text-violet-700">
                {selectedUserDetail.achievementSummary.unlockedCount}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="card-surface overflow-x-auto">
        {loading && users.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No users match your search/filters.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-bold text-[#0B1F3A]">User</th>
                <th className="px-4 py-3 font-bold text-[#0B1F3A]">Activity</th>
                <th className="px-4 py-3 font-bold text-[#0B1F3A]">Verified</th>
                <th className="px-4 py-3 font-bold text-[#0B1F3A]">Role</th>
                <th className="px-4 py-3 font-bold text-[#0B1F3A]">Status</th>
                <th className="px-4 py-3 font-bold text-[#0B1F3A] text-right">
                  Inspect
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isSelf = u.id === currentAdminId;
                const isBusy = savingId === u.id;
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#0B1F3A]">
                        {u.name} {isSelf ? "(You)" : ""}
                      </p>
                      <p className="text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {u.activitySummary
                        ? `${u.activitySummary.completedLessonsCount} lessons • ${u.activitySummary.unlockedAchievementsCount} badges`
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {u.emailVerifiedAt ? (
                        <span className="text-emerald-700 font-semibold">
                          Yes
                        </span>
                      ) : (
                        <span className="text-amber-700 font-semibold">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={isBusy || isSelf}
                        value={u.role}
                        title={
                          isSelf
                            ? "Administrators cannot change their own role"
                            : "Change role"
                        }
                        onChange={(e) =>
                          void handleUpdate(u.id, {
                            role: e.target.value as AuthRole,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold disabled:opacity-60"
                      >
                        <option value="LEARNER">LEARNER</option>
                        <option value="CONTENT_EDITOR">CONTENT_EDITOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={isBusy || isSelf}
                        value={u.status}
                        title={
                          isSelf
                            ? "Administrators cannot suspend their own account"
                            : "Change account status"
                        }
                        onChange={(e) =>
                          void handleUpdate(u.id, {
                            status: e.target.value as AuthAccountStatus,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold disabled:opacity-60"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={loadingDetail}
                        onClick={() => void handleInspectUser(u.id)}
                        className="font-semibold text-emerald-700 hover:underline"
                      >
                        Overview
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              setLoading(true);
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
              setLoading(true);
              setPage((p) => p + 1);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
