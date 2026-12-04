"use client";

import React, { useState } from "react";
import { AdminOverviewTab } from "@/components/admin/AdminOverviewTab";
import { AdminContentTab } from "@/components/admin/AdminContentTab";
import { AdminNotificationsTab } from "@/components/admin/AdminNotificationsTab";
import { AdminGovernanceTab } from "@/components/admin/AdminGovernanceTab";
import {
  AdminUsersClient,
  type AdminUserRow,
} from "@/components/auth/AdminUsersClient";

type AdminTabKey =
  | "overview"
  | "users"
  | "content"
  | "notifications"
  | "governance";

const ADMIN_TABS: { key: AdminTabKey; label: string }[] = [
  { key: "overview", label: "Overview & Analytics" },
  { key: "users", label: "Users & Roles" },
  { key: "content", label: "Content & Assessments" },
  { key: "notifications", label: "Notifications & Broadcasts" },
  { key: "governance", label: "Audit Logs & Settings" },
];

export function AdminDashboardClient({
  currentAdminId,
  initialUsers,
}: {
  currentAdminId: string;
  initialUsers: AdminUserRow[];
}) {
  const [activeTab, setActiveTab] = useState<AdminTabKey>("overview");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {ADMIN_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === tab.key
                ? "bg-[#0B1F3A] text-white shadow-xs"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && <AdminOverviewTab />}
      {activeTab === "users" && (
        <AdminUsersClient
          currentAdminId={currentAdminId}
          initialUsers={initialUsers}
        />
      )}
      {activeTab === "content" && <AdminContentTab />}
      {activeTab === "notifications" && <AdminNotificationsTab />}
      {activeTab === "governance" && <AdminGovernanceTab />}
    </div>
  );
}
