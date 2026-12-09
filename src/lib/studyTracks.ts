export type StudyTrackId = "data-analyst" | "power-bi" | "javascript";

export interface StudyTrackMeta {
  id: StudyTrackId;
  label: string;
  shortLabel: string;
  description: string;
  subjectSlugs: string[];
}

export const STUDY_TRACKS: Record<StudyTrackId, StudyTrackMeta> = {
  "data-analyst": {
    id: "data-analyst",
    label: "Data Analyst",
    shortLabel: "Data Analyst Track",
    description:
      "Master Analytics Fundamentals, Excel, SQL, Statistics, Python, Data Cleaning, Storytelling, and Advanced Analytics.",
    subjectSlugs: [
      "fundamentals",
      "excel",
      "sql",
      "statistics",
      "python",
      "data-cleaning",
      "storytelling",
      "advanced-analytics",
    ],
  },
  "power-bi": {
    id: "power-bi",
    label: "Power BI",
    shortLabel: "Power BI Track",
    description:
      "Focus on Power BI Desktop, Star Schema modeling, Power Query, DAX formulas, and Executive Dashboard Storytelling.",
    subjectSlugs: ["power-bi", "dax", "data-cleaning", "storytelling"],
  },
  javascript: {
    id: "javascript",
    label: "JavaScript",
    shortLabel: "JavaScript Track",
    description:
      "Master JavaScript from Fundamentals and DOM Events to Closures, Async/Await, Fetch API, and the Event Loop.",
    subjectSlugs: ["javascript"],
  },
};

export function normalizeStudyTrack(value?: string | null): StudyTrackId | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "data-analyst" || normalized === "data analyst") {
    return "data-analyst";
  }
  if (normalized === "power-bi" || normalized === "power bi") {
    return "power-bi";
  }
  if (normalized === "javascript" || normalized === "js") {
    return "javascript";
  }
  return null;
}

export function partitionSubjectsByTrack<T extends { slug: string }>(
  subjects: T[],
  track: StudyTrackId | null
): {
  primaryLabel: string;
  secondaryLabel: string;
  primary: T[];
  secondary: T[];
} {
  const activeTrack: StudyTrackId = track ?? "data-analyst";
  const primarySet = new Set(STUDY_TRACKS[activeTrack].subjectSlugs);

  const primary = subjects.filter((s) => primarySet.has(s.slug));
  const secondary = subjects.filter((s) => !primarySet.has(s.slug));

  if (activeTrack === "javascript") {
    return {
      primaryLabel: "JavaScript Track",
      secondaryLabel: "Data Analytics & Power BI",
      primary,
      secondary,
    };
  }

  if (activeTrack === "power-bi") {
    return {
      primaryLabel: "Power BI Track",
      secondaryLabel: "Other Subjects",
      primary,
      secondary,
    };
  }

  return {
    primaryLabel: "Data Analyst Track",
    secondaryLabel: "Power BI & JavaScript",
    primary,
    secondary,
  };
}
