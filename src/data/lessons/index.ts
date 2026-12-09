import { Lesson, SubjectId } from "@/utils/types";
import { FUNDAMENTALS_LESSONS } from "./fundamentals";
import { EXCEL_LESSONS } from "./excel";
import { SQL_LESSONS } from "./sql";
import { STATISTICS_LESSONS } from "./statistics";
import { PYTHON_LESSONS } from "./python";
import { DATA_CLEANING_LESSONS } from "./dataCleaning";
import { POWER_BI_LESSONS } from "./powerBi";
import { DAX_LESSONS } from "./dax";
import { STORYTELLING_LESSONS } from "./storytelling";
import { ADVANCED_ANALYTICS_LESSONS } from "./advancedAnalytics";
import { JAVASCRIPT_LESSONS } from "./javascript";

export const ALL_LESSONS: Lesson[] = [
  ...FUNDAMENTALS_LESSONS,
  ...EXCEL_LESSONS,
  ...SQL_LESSONS,
  ...STATISTICS_LESSONS,
  ...PYTHON_LESSONS,
  ...DATA_CLEANING_LESSONS,
  ...POWER_BI_LESSONS,
  ...DAX_LESSONS,
  ...STORYTELLING_LESSONS,
  ...ADVANCED_ANALYTICS_LESSONS,
  ...JAVASCRIPT_LESSONS,
];

export function getLessonsBySubject(subjectId: SubjectId | string): Lesson[] {
  return ALL_LESSONS.filter((l) => l.subjectId === subjectId);
}

export function getLessonBySlug(subjectId: string, slug: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.subjectId === subjectId && l.slug === slug);
}

export function getAdjacentLessons(subjectId: string, slug: string): {
  prev: Lesson | null;
  next: Lesson | null;
} {
  const idx = ALL_LESSONS.findIndex((l) => l.subjectId === subjectId && l.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ALL_LESSONS[idx - 1] : null,
    next: idx < ALL_LESSONS.length - 1 ? ALL_LESSONS[idx + 1] : null,
  };
}
