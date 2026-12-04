import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Role } from "@prisma/client";
import { requirePageRole } from "@/server/auth/guards";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Editor Workspace",
  robots: { index: false, follow: false },
};

async function EditorServerGate() {
  const user = await requirePageRole(
    [Role.CONTENT_EDITOR, Role.ADMIN],
    "/editor"
  );

  const [subjectsCount, lessonsCount, interviewsCount, projectsCount] =
    await Promise.all([
      prisma.subject.count(),
      prisma.lesson.count({ where: { deletedAt: null } }),
      prisma.interviewQuestion.count(),
      prisma.project.count(),
    ]);

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="card-surface p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full">
            Content Editor Workspace
          </span>
          <h1 className="text-2xl font-bold text-[#0B1F3A] mt-2">
            Curriculum Authoring Portal
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Signed in as <strong>{user.name}</strong> ({user.role}). Content Editors manage curriculum content without access to user roles or system settings.
          </p>
        </div>
        <Link
          href="/library"
          className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white"
        >
          Preview Live Library →
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-surface p-5">
          <p className="text-xs text-slate-500 font-medium">Subjects</p>
          <p className="text-2xl font-bold text-[#0B1F3A] mt-1">{subjectsCount}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs text-slate-500 font-medium">Lessons</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{lessonsCount}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs text-slate-500 font-medium">Interview Q&amp;As</p>
          <p className="text-2xl font-bold text-violet-600 mt-1">{interviewsCount}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs text-slate-500 font-medium">Portfolio Projects</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{projectsCount}</p>
        </div>
      </div>

      <div className="card-surface p-6 text-sm text-slate-600">
        Server-side RBAC for <code>CONTENT_EDITOR</code> and <code>ADMIN</code> is active. Full curriculum CMS CRUD editors will be connected in the upcoming Content Management phase.
      </div>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto card-surface p-8 text-center text-sm text-slate-500">
          Verifying editor access...
        </div>
      }
    >
      <EditorServerGate />
    </Suspense>
  );
}
