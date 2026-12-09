"use client";

import React, { useState } from "react";
import { VisualDiagramSpec } from "@/utils/types";

const SUBJECT_DIAGRAM_IMAGES: Record<string, { src: string; alt: string }> = {
  fundamentals: {
    src: "/images/analytics-workflow.svg",
    alt: "5-step Data Analytics workflow diagram",
  },
  "data-cleaning": {
    src: "/images/data-cleaning-before-after.svg",
    alt: "Before and after data cleaning illustration",
  },
  excel: {
    src: "/images/data-cleaning-before-after.svg",
    alt: "Structured spreadsheet cleaning diagram",
  },
  python: {
    src: "/images/data-cleaning-before-after.svg",
    alt: "Data preparation and cleaning workflow",
  },
  sql: {
    src: "/images/sql-joins-diagram.svg",
    alt: "Visual guide to SQL Joins",
  },
  "power-bi": {
    src: "/images/star-schema-diagram.svg",
    alt: "Power BI Star Schema diagram",
  },
  dax: {
    src: "/images/dax-filter-context.svg",
    alt: "How DAX Filter Context evaluates a visual",
  },
  storytelling: {
    src: "/images/dashboard-hierarchy.svg",
    alt: "Executive dashboard Z-pattern layout",
  },
  statistics: {
    src: "/images/analytics-workflow.svg",
    alt: "Data analysis lifecycle diagram",
  },
  "advanced-analytics": {
    src: "/images/star-schema-diagram.svg",
    alt: "BI Star Schema architecture",
  },
  javascript: {
    src: "/images/analytics-workflow.svg",
    alt: "JavaScript execution and development workflow",
  },
};

export function VisualDiagram({
  visual,
  subjectId,
}: {
  visual: VisualDiagramSpec;
  subjectId?: string;
}) {
  const [showAfter, setShowAfter] = useState(true);
  const diagramImg = subjectId ? SUBJECT_DIAGRAM_IMAGES[subjectId] : undefined;

  return (
    <div className="card-surface p-5 sm:p-7 bg-gradient-to-br from-white via-white to-slate-50/80">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Visual Picture
          </span>
          <h3 className="text-lg font-bold text-[#0B1F3A] mt-2">{visual.title}</h3>
        </div>

        {visual.type === "table-transform" && visual.beforeTable && visual.afterTable && (
          <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
            <button
              type="button"
              onClick={() => setShowAfter(false)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                !showAfter
                  ? "bg-rose-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Messy (Before)
            </button>
            <button
              type="button"
              onClick={() => setShowAfter(true)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                showAfter
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Clean (After)
            </button>
          </div>
        )}
      </div>

      {/* Flow Diagram */}
      {visual.type === "flow" && visual.items && (
        <div className="flex flex-col md:flex-row items-stretch gap-3">
          {visual.items.map((item, idx) => (
            <React.Fragment key={item.label}>
              <div
                className={`flex-1 rounded-2xl p-4 border relative transition-all ${
                  item.highlight
                    ? "bg-gradient-to-br from-[#0B1F3A] to-[#132B4C] text-white border-[#0B1F3A] shadow-md"
                    : "bg-white text-slate-800 border-slate-200 shadow-xs"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`w-6 h-6 rounded-lg text-[11px] font-bold flex items-center justify-center ${
                      item.highlight
                        ? "bg-emerald-500 text-[#061326]"
                        : "bg-slate-100 text-[#0B1F3A]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {item.highlight && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      Key Step
                    </span>
                  )}
                </div>
                <p
                  className={`text-sm font-bold ${
                    item.highlight ? "text-white" : "text-[#0B1F3A]"
                  }`}
                >
                  {item.label}
                </p>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    item.highlight ? "text-slate-200" : "text-slate-600"
                  }`}
                >
                  {item.detail}
                </p>
              </div>
              {idx < visual.items!.length - 1 && (
                <div className="flex items-center justify-center text-emerald-600 select-none">
                  <svg className="w-6 h-6 hidden md:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <svg className="w-5 h-5 md:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M12 5v14M6 13l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Schema Diagram with SVG Connectors */}
      {visual.type === "schema" && visual.items && (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {visual.items.map((item, idx) => (
              <div
                key={item.label}
                className={`rounded-xl p-4 border relative ${
                  item.highlight
                    ? "bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-sm"
                    : "bg-white border-slate-200 shadow-xs"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      item.highlight
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {idx === 0 ? "1 (Lookup)" : "* (Detail)"}
                  </span>
                  <span className="text-xs font-mono opacity-70">PK / FK</span>
                </div>
                <p className={`text-sm font-bold mt-1 ${item.highlight ? "text-white" : "text-[#0B1F3A]"}`}>
                  {item.label}
                </p>
                <p className={`text-xs mt-1 leading-relaxed ${item.highlight ? "text-slate-200" : "text-slate-600"}`}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comparison Cards */}
      {visual.type === "comparison" && visual.items && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {visual.items.map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl p-4 border transition-all ${
                item.highlight
                  ? "bg-emerald-50/70 border-emerald-300 shadow-xs"
                  : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-3 h-3 rounded-full shrink-0 ${
                    item.highlight ? "bg-emerald-500 ring-4 ring-emerald-100" : "bg-[#0B1F3A]"
                  }`}
                />
                <p className="text-sm font-bold text-[#0B1F3A]">{item.label}</p>
              </div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      )}

      {/* Pyramid */}
      {visual.type === "pyramid" && visual.items && (
        <div className="space-y-2.5 max-w-2xl mx-auto py-2">
          {visual.items.map((item, idx) => (
            <div
              key={item.label}
              className={`rounded-xl px-5 py-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs ${
                item.highlight
                  ? "bg-gradient-to-r from-[#0B1F3A] to-[#132B4C] text-white border-[#0B1F3A]"
                  : "bg-white text-slate-800 border-slate-200"
              }`}
              style={{
                marginLeft: `${idx * 10}px`,
                marginRight: `${idx * 10}px`,
              }}
            >
              <span
                className={`text-sm font-bold ${
                  item.highlight ? "text-emerald-300" : "text-[#0B1F3A]"
                }`}
              >
                {item.label}
              </span>
              <span className={`text-xs ${item.highlight ? "text-slate-200" : "text-slate-600"}`}>
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Bar Chart Visual */}
      {visual.type === "chart-bars" && visual.bars && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 shadow-xs">
          {(() => {
            const maxVal = Math.max(...visual.bars.map((b) => b.value), 1);
            return visual.bars.map((bar) => (
              <div key={bar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>{bar.label}</span>
                  <span className="font-mono font-bold text-[#0B1F3A]">{bar.value}</span>
                </div>
                <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(5, (bar.value / maxVal) * 100)}%`,
                      backgroundColor: bar.color || "#10B981",
                    }}
                  />
                </div>
              </div>
            ));
          })()}
        </div>
      )}

      {/* Table Transform */}
      {visual.type === "table-transform" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-xs">
          {(() => {
            const activeTable =
              !showAfter && visual.beforeTable ? visual.beforeTable : visual.afterTable;
            if (!activeTable) return null;
            return (
              <table className="w-full text-left text-xs">
                <thead
                  className={`border-b ${
                    !showAfter && visual.beforeTable
                      ? "bg-rose-50 text-rose-900 border-rose-200"
                      : "bg-emerald-50 text-emerald-900 border-emerald-200"
                  }`}
                >
                  <tr>
                    {activeTable.headers.map((h) => (
                      <th key={h} className="px-4 py-3 font-bold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeTable.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/70">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-4 py-2.5 font-mono text-slate-700 whitespace-nowrap"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          })()}
        </div>
      )}

      <p className="text-xs text-slate-500 mt-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
        <span>{visual.caption}</span>
      </p>

      {diagramImg && (
        <div className="mt-5 pt-4 border-t border-slate-200/80">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            Reference Concept Diagram
          </p>
          <img
            src={diagramImg.src}
            alt={diagramImg.alt}
            className="w-full rounded-xl border border-slate-200 bg-white"
          />
        </div>
      )}
    </div>
  );
}
