"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getProjectBySlug } from "@/data/projects";
import { useLearningProgress } from "@/hooks/useLearningProgress";
import { downloadCsv } from "@/utils/formatters";
import { LevelBadge } from "@/components/common/LevelBadge";
import { IconCheck } from "@/components/common/Icons";

function ProjectDetailContent() {
  const params = useParams<{ slug: string }>();
  const project = getProjectBySlug(params.slug);
  const { progress, toggleProjectComplete } = useLearningProgress();

  if (!project) {
    return (
      <div className="card-surface p-8 text-center">
        <h1 className="text-xl font-bold text-[#0B1F3A]">Project Not Found</h1>
        <Link href="/projects" className="text-sm font-semibold text-emerald-600 mt-3 inline-block">
          ← Back to Projects
        </Link>
      </div>
    );
  }

  const isDone = progress.completedProjects.includes(project.slug);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#0B1F3A]">Dashboard</Link>
        <span>/</span>
        <Link href="/projects" className="hover:text-[#0B1F3A]">Projects</Link>
        <span>/</span>
        <span className="font-semibold text-[#0B1F3A]">{project.title}</span>
      </nav>

      {/* Header */}
      <header className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              {project.domain}
            </span>
            <LevelBadge level={project.level} />
            <span className="text-xs text-slate-500">• {project.duration}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadCsv(project.sampleCsvFilename, project.sampleCsvContent)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 bg-white text-[#0B1F3A] hover:bg-slate-50 transition-colors"
            >
              ↓ Download Sample CSV
            </button>
            <button
              type="button"
              onClick={() => toggleProjectComplete(project.slug)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                isDone
                  ? "bg-emerald-600 text-white"
                  : "bg-[#0B1F3A] text-white hover:bg-[#132B4C]"
              }`}
            >
              <IconCheck className="w-3.5 h-3.5" />
              <span>{isDone ? "Project Completed" : "Mark Complete"}</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-4">
          {project.title}
        </h1>

        <div className="flex flex-wrap gap-2 mt-3">
          {project.tools.map((t) => (
            <span
              key={t}
              className="text-xs font-semibold px-3 py-1 rounded-lg bg-slate-100 text-slate-700"
            >
              {t}
            </span>
          ))}
        </div>
      </header>

      {/* Problem & Objective */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card-surface p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-rose-700 mb-2">
            Business Problem
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">{project.businessProblem}</p>
        </div>
        <div className="card-surface p-6 border-l-4 border-l-emerald-500">
          <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-700 mb-2">
            Project Objective
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">{project.objective}</p>
        </div>
      </section>

      {/* Dataset Structure */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#0B1F3A]">Dataset Structure</h2>
          <span className="text-xs font-mono text-slate-500">{project.sampleCsvFilename}</span>
        </div>
        {project.datasetStructure.map((tbl) => (
          <div key={tbl.tableName} className="rounded-xl border border-slate-200 overflow-x-auto">
            <p className="px-4 py-2 bg-slate-100 text-xs font-bold text-[#0B1F3A] border-b border-slate-200">
              Table: {tbl.tableName}
            </p>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2 font-semibold text-slate-600">Column</th>
                  <th className="px-4 py-2 font-semibold text-slate-600">Type</th>
                  <th className="px-4 py-2 font-semibold text-slate-600">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tbl.columns.map((col) => (
                  <tr key={col.name}>
                    <td className="px-4 py-2 font-mono font-semibold text-[#0B1F3A]">{col.name}</td>
                    <td className="px-4 py-2 text-emerald-700 font-medium">{col.type}</td>
                    <td className="px-4 py-2 text-slate-600">{col.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </section>

      {/* Cleaning & Analysis Process */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] mb-3">Data Cleaning Steps</h2>
          <ul className="space-y-2">
            {project.cleaningSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="font-bold text-emerald-600">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] mb-3">Analysis Process</h2>
          <ul className="space-y-2">
            {project.analysisProcess.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="font-bold text-[#0B1F3A]">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Important KPIs */}
      <section className="card-surface p-6">
        <h2 className="text-lg font-bold text-[#0B1F3A] mb-3">Important KPIs & Formulas</h2>
        <div className="space-y-3">
          {project.kpis.map((kpi) => (
            <div key={kpi.name} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#0B1F3A]">{kpi.name}</span>
                <span className="text-xs text-slate-500">{kpi.meaning}</span>
              </div>
              <pre className="mt-2 p-2.5 rounded-lg bg-[#0B1F3A] text-emerald-300 font-mono text-xs overflow-x-auto">
                <code>{kpi.formula}</code>
              </pre>
            </div>
          ))}
        </div>
      </section>

      {/* Dashboard Requirements & Expected Insights */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] mb-3">Dashboard Requirements</h2>
          <ul className="space-y-2">
            {project.dashboardRequirements.map((req) => (
              <li key={req} className="flex items-start gap-2 text-sm text-slate-700">
                <IconCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#0B1F3A] mb-3">Expected Insights</h2>
          <ul className="space-y-2">
            {project.expectedInsights.map((ins) => (
              <li key={ins} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="text-emerald-600 font-bold">•</span>
                <span>{ins}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Final Presentation */}
      <section className="rounded-2xl bg-[#0B1F3A] text-white p-6">
        <h2 className="text-base font-bold text-emerald-300 mb-2">
          Final Portfolio Presentation Tips
        </h2>
        <ul className="space-y-2">
          {project.presentationTips.map((tip) => (
            <li key={tip} className="flex items-start gap-2 text-sm text-slate-200">
              <IconCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function ProjectDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="card-surface p-8 text-center text-sm text-slate-500">
          Loading project...
        </div>
      }
    >
      <ProjectDetailContent />
    </Suspense>
  );
}
