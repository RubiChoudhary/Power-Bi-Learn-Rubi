"use client";

import React from "react";
import Link from "next/link";
import { STUDY_TRACKS, type StudyTrackId } from "@/lib/studyTracks";
import type { SubjectProgressStatDto } from "@/types/learning";

interface RoleCertificateCardProps {
  learnerName: string;
  studyTrack: StudyTrackId | null;
  subjectProgress: SubjectProgressStatDto[];
}

export function RoleCertificateCard({
  learnerName,
  studyTrack,
  subjectProgress,
}: RoleCertificateCardProps) {
  const activeTrackId: StudyTrackId = studyTrack ?? "data-analyst";
  const track = STUDY_TRACKS[activeTrackId];
  const trackSlugs = new Set(track.subjectSlugs);
  const roleTitle =
    activeTrackId === "power-bi"
      ? "Power BI Developer"
      : activeTrackId === "javascript"
      ? "JavaScript Developer"
      : "Data Analyst";

  const trackSubjects = subjectProgress.filter((s) => trackSlugs.has(s.slug));
  const totalLessons = trackSubjects.reduce((sum, s) => sum + s.totalLessons, 0);
  const completedLessons = trackSubjects.reduce(
    (sum, s) => sum + s.completedLessons,
    0
  );
  const pct =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const isUnlocked = totalLessons > 0 && completedLessons >= totalLessons;

  if (!isUnlocked) {
    return (
      <section className="card-surface p-6 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold uppercase tracking-wider">
              Role Readiness Certificate
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {completedLessons} / {totalLessons} lessons ({pct}%)
            </span>
          </div>
          <h2 className="text-base font-bold text-[#0B1F3A]">
            {roleTitle} Certificate
          </h2>
          <p className="text-xs text-slate-600">
            Complete all {totalLessons} lessons in your {track.shortLabel} to
            unlock your official appreciation certificate confirming you are
            ready to work as a <strong>{roleTitle}</strong>.
          </p>
          <div className="w-full max-w-md h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <Link
          href="/library"
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#0B1F3A] text-white hover:bg-[#132B4C] shrink-0 text-center"
        >
          Continue Studying →
        </Link>
      </section>
    );
  }

  const issuedDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <section className="rounded-2xl border-4 border-double border-amber-400 bg-gradient-to-br from-white via-amber-50/30 to-emerald-50/40 p-6 sm:p-10 shadow-lg text-center space-y-5">
      <div className="flex items-center justify-center gap-2">
        <span className="px-3 py-1 rounded-full bg-[#0B1F3A] text-emerald-300 text-[11px] font-extrabold uppercase tracking-widest">
          Skill Bloom • Certificate of Appreciation
        </span>
      </div>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
          This is proudly presented to
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
          {learnerName}
        </h2>
        <p className="text-sm text-slate-700 max-w-2xl mx-auto leading-relaxed">
          for successfully completing all <strong>{totalLessons} lessons</strong>{" "}
          in the <strong>{track.shortLabel}</strong>. With verified mastery
          across {trackSubjects.map((s) => s.shortTitle).join(", ")}, you are
          officially recognized as <strong>ready to work as a {roleTitle}</strong>.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-slate-600">
        <div>
          <span className="block font-bold text-[#0B1F3A]">{roleTitle}</span>
          <span>Certified Role</span>
        </div>
        <div className="h-8 w-px bg-slate-200 hidden sm:block" />
        <div>
          <span className="block font-bold text-emerald-700">100% Complete</span>
          <span>{completedLessons} Lessons Mastered</span>
        </div>
        <div className="h-8 w-px bg-slate-200 hidden sm:block" />
        <div>
          <span className="block font-bold text-[#0B1F3A]">{issuedDate}</span>
          <span>Skill Bloom Academy</span>
        </div>
      </div>

      <div className="pt-2 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
        >
          Print / Save PDF Certificate
        </button>
      </div>
    </section>
  );
}
