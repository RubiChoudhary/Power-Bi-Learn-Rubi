import { ALL_LESSONS } from "@/data/lessons";
import { SUBJECTS } from "@/data/subjects";
import { makeLessonKey } from "@/utils/formatters";
import { InterviewQuestion, SubjectId } from "@/utils/types";

import { FUNDAMENTALS_INTERVIEW_QUESTIONS } from "./fundamentals";
import { EXCEL_INTERVIEW_QUESTIONS } from "./excel";
import { SQL_INTERVIEW_QUESTIONS } from "./sql";
import { STATISTICS_INTERVIEW_QUESTIONS } from "./statistics";
import { PYTHON_INTERVIEW_QUESTIONS } from "./python";
import { DATA_CLEANING_INTERVIEW_QUESTIONS } from "./dataCleaning";
import { POWER_BI_INTERVIEW_QUESTIONS } from "./powerBi";
import { DAX_INTERVIEW_QUESTIONS } from "./dax";
import { STORYTELLING_INTERVIEW_QUESTIONS } from "./storytelling";
import { ADVANCED_ANALYTICS_INTERVIEW_QUESTIONS } from "./advancedAnalytics";

export const INTERVIEW_QUESTIONS_BY_LESSON: Record<string, InterviewQuestion[]> = {
  ...FUNDAMENTALS_INTERVIEW_QUESTIONS,
  ...EXCEL_INTERVIEW_QUESTIONS,
  ...SQL_INTERVIEW_QUESTIONS,
  ...STATISTICS_INTERVIEW_QUESTIONS,
  ...PYTHON_INTERVIEW_QUESTIONS,
  ...DATA_CLEANING_INTERVIEW_QUESTIONS,
  ...POWER_BI_INTERVIEW_QUESTIONS,
  ...DAX_INTERVIEW_QUESTIONS,
  ...STORYTELLING_INTERVIEW_QUESTIONS,
  ...ADVANCED_ANALYTICS_INTERVIEW_QUESTIONS,
};

export interface InterviewEntry {
  question: InterviewQuestion;
  lessonKey: string;
  subjectId: SubjectId;
  slug: string;
  lessonTitle: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccent: string;
  subjectBgTint: string;
}

export function getInterviewQuestionsForLesson(
  subjectId: string,
  slug: string
): InterviewQuestion[] {
  const key = makeLessonKey(subjectId, slug);
  return INTERVIEW_QUESTIONS_BY_LESSON[key] ?? [];
}

export const ALL_INTERVIEW_ENTRIES: InterviewEntry[] = ALL_LESSONS.flatMap((lesson) => {
  const key = makeLessonKey(lesson.subjectId, lesson.slug);
  const questions = INTERVIEW_QUESTIONS_BY_LESSON[key] ?? [];
  const subject = SUBJECTS.find((s) => s.id === lesson.subjectId);

  return questions.map((question) => ({
    question,
    lessonKey: key,
    subjectId: lesson.subjectId,
    slug: lesson.slug,
    lessonTitle: lesson.title,
    subjectTitle: subject?.title ?? lesson.subjectId,
    subjectShortTitle: subject?.shortTitle ?? lesson.subjectId,
    subjectAccent: subject?.accentColor ?? "#0B1F3A",
    subjectBgTint: subject?.bgTint ?? "#F1F5F9",
  }));
});

export function getInterviewEntriesBySubject(subjectId: string): InterviewEntry[] {
  return ALL_INTERVIEW_ENTRIES.filter((entry) => entry.subjectId === subjectId);
}
