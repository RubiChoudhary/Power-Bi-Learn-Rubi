import React, { Suspense } from "react";
import { Role } from "@prisma/client";
import { requirePageRole } from "@/server/auth/guards";
import { prisma } from "@/lib/prisma";
import { AdminUsersClient } from "@/components/auth/AdminUsersClient";

async function AdminServerGate() {
  const admin = await requirePageRole([Role.ADMIN], "/admin");

  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      emailVerifiedAt: true,
      createdAt: true,
    },
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in pb-10">
      <div className="card-surface p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full">
            Admin Console
          </span>
          <h1 className="text-2xl font-bold text-[#0B1F3A] mt-2">
            Users &amp; Role Management
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Server-protected Admin access for <strong>{admin.email}</strong>. All role and status changes are recorded in Audit Logs.
          </p>
        </div>
      </div>

      <AdminUsersClient
        currentAdminId={admin.id}
        initialUsers={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          status: u.status,
          emailVerifiedAt: u.emailVerifiedAt
            ? u.emailVerifiedAt.toISOString()
            : null,
          createdAt: u.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto card-surface p-8 text-center text-sm text-slate-500">
          Verifying admin privileges...
        </div>
      }
    >
      <AdminServerGate />
    </Suspense>
  );
}
