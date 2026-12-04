import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { DifficultyLevel } from "@prisma/client";
import {
  CURRICULUM_CACHE_TAG,
  curriculumService,
  lessonService,
  subjectService,
} from "@/server/services/defaultCurriculumServices";

export async function getCachedPublicSubjects(input: {
  search?: string;
  page: number;
  limit: number;
  sort: "order" | "title" | "createdAt" | "updatedAt";
  order: "asc" | "desc";
}) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return subjectService.listPublicSubjects(input);
}

export async function getCachedPublicSubjectDetail(slug: string) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return curriculumService.getSubjectWithLessons({ slug, limit: 100 });
}

export async function getCachedPublicSubjectLessons(input: {
  slug: string;
  search?: string;
  level?: DifficultyLevel;
  page: number;
  limit: number;
  sort: "order" | "title" | "estimatedMinutes" | "publishedAt" | "updatedAt";
  order: "asc" | "desc";
}) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return curriculumService.getSubjectWithLessons(input);
}

export async function getCachedPublicLessons(input: {
  search?: string;
  subjectSlug?: string;
  level?: DifficultyLevel;
  page: number;
  limit: number;
  sort: "order" | "title" | "estimatedMinutes" | "publishedAt" | "updatedAt";
  order: "asc" | "desc";
}) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return lessonService.listPublicLessons(input);
}

export async function getCachedPublicLessonBySlug(
  slug: string,
  subjectSlug?: string
) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return lessonService.getPublicLessonBySlug(slug, subjectSlug);
}

export async function getCachedPublicLessonSections(
  slug: string,
  subjectSlug?: string
) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return lessonService.getPublicLessonSections(slug, subjectSlug);
}

export async function getCachedPublicLessonResources(
  slug: string,
  subjectSlug?: string
) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return lessonService.getPublicLessonResources(slug, subjectSlug);
}
