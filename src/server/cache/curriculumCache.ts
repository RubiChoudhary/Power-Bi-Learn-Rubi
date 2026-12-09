import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { DifficultyLevel } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createPrismaLearnerRepository } from "@/repositories/learner.repository";
import {
  CURRICULUM_CACHE_TAG,
  curriculumService,
  lessonService,
  subjectService,
} from "@/server/services/defaultCurriculumServices";

function assertDatabaseConfigured(): void {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Configure your PostgreSQL connection string in .env before accessing the database."
    );
  }
}

async function cachedPublicSubjects(input: {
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

export async function getCachedPublicSubjects(input: {
  search?: string;
  page: number;
  limit: number;
  sort: "order" | "title" | "createdAt" | "updatedAt";
  order: "asc" | "desc";
}) {
  assertDatabaseConfigured();
  return cachedPublicSubjects(input);
}

async function cachedPublicSubjectDetail(slug: string) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return curriculumService.getSubjectWithLessons({ slug, limit: 100 });
}

export async function getCachedPublicSubjectDetail(slug: string) {
  assertDatabaseConfigured();
  return cachedPublicSubjectDetail(slug);
}

async function cachedPublicSubjectLessons(input: {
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

export async function getCachedPublicSubjectLessons(input: {
  slug: string;
  search?: string;
  level?: DifficultyLevel;
  page: number;
  limit: number;
  sort: "order" | "title" | "estimatedMinutes" | "publishedAt" | "updatedAt";
  order: "asc" | "desc";
}) {
  assertDatabaseConfigured();
  return cachedPublicSubjectLessons(input);
}

async function cachedPublicLessons(input: {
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

export async function getCachedPublicLessons(input: {
  search?: string;
  subjectSlug?: string;
  level?: DifficultyLevel;
  page: number;
  limit: number;
  sort: "order" | "title" | "estimatedMinutes" | "publishedAt" | "updatedAt";
  order: "asc" | "desc";
}) {
  assertDatabaseConfigured();
  return cachedPublicLessons(input);
}

async function cachedPublicLessonBySlug(slug: string, subjectSlug?: string) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return lessonService.getPublicLessonBySlug(slug, subjectSlug);
}

export async function getCachedPublicLessonBySlug(
  slug: string,
  subjectSlug?: string
) {
  assertDatabaseConfigured();
  return cachedPublicLessonBySlug(slug, subjectSlug);
}

async function cachedPublicLessonSections(slug: string, subjectSlug?: string) {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  return lessonService.getPublicLessonSections(slug, subjectSlug);
}

export async function getCachedPublicLessonSections(
  slug: string,
  subjectSlug?: string
) {
  assertDatabaseConfigured();
  return cachedPublicLessonSections(slug, subjectSlug);
}

async function cachedCurriculumForStats() {
  "use cache";
  cacheTag(CURRICULUM_CACHE_TAG);
  cacheLife("minutes");
  const learnerRepo = createPrismaLearnerRepository(prisma);
  return learnerRepo.listPublishedCurriculumForStats();
}

export async function getCachedCurriculumForStats() {
  assertDatabaseConfigured();
  return cachedCurriculumForStats();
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
