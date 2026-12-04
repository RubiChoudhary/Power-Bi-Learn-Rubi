"use client";

import React, { useState } from "react";
import type { AuthAccountStatus, AuthRole } from "@/context/AuthContext";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  status: AuthAccountStatus;
  emailVerifiedAt: string | null;
  createdAt: string;
}

export function AdminUsersClient({
  initialUsers,
  currentAdminId,
}: {
  initialUsers: AdminUserRow[];
  currentAdminId: string;
}) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpdate = async (
    targetId: string,
    patch: { role?: AuthRole; status?: AuthAccountStatus }
  ) => {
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
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Failed to update user.");
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetId
            ? { ...u, role: data.user.role, status: data.user.status }
            : u
        )
      );
      setMessage(`Updated ${data.user.email} (${data.user.role}, ${data.user.status}).`);
    } catch {
      setError("Network error while updating user.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4">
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

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 font-bold text-[#0B1F3A]">User</th>
              <th className="px-4 py-3 font-bold text-[#0B1F3A]">Verified</th>
              <th className="px-4 py-3 font-bold text-[#0B1F3A]">Role</th>
              <th className="px-4 py-3 font-bold text-[#0B1F3A]">Status</th>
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
                  <td className="px-4 py-3">
                    {u.emailVerifiedAt ? (
                      <span className="text-emerald-700 font-semibold">Yes</span>
                    ) : (
                      <span className="text-amber-700 font-semibold">Pending</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={isBusy}
                      value={u.role}
                      onChange={(e) =>
                        void handleUpdate(u.id, {
                          role: e.target.value as AuthRole,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                    >
                      <option value="LEARNER">LEARNER</option>
                      <option value="CONTENT_EDITOR">CONTENT_EDITOR</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={isBusy}
                      value={u.status}
                      onChange={(e) =>
                        void handleUpdate(u.id, {
                          status: e.target.value as AuthAccountStatus,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
