import "server-only";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createPrismaSubjectRepository } from "@/repositories/subject.repository";
import { createPrismaLessonRepository } from "@/repositories/lesson.repository";
import { createSubjectService } from "@/services/subject.service";
import { createLessonService } from "@/services/lesson.service";
import { createCurriculumService } from "@/services/curriculum.service";

export const CURRICULUM_CACHE_TAG = "curriculum";

function invalidateCurriculumCache() {
  try {
    revalidateTag(CURRICULUM_CACHE_TAG, { expire: 0 });
  } catch {
    // Ignore outside Next.js request context (e.g., unit tests / CLI)
  }
}

const subjectRepo = createPrismaSubjectRepository(prisma);
const lessonRepo = createPrismaLessonRepository(prisma);

export const subjectService = createSubjectService({
  repo: subjectRepo,
  onMutate: invalidateCurriculumCache,
});

export const lessonService = createLessonService({
  lessonRepo,
  subjectRepo,
  onMutate: invalidateCurriculumCache,
});

export const curriculumService = createCurriculumService({
  subjectService,
  lessonService,
});
