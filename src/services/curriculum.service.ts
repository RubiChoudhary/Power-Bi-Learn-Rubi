import type { DifficultyLevel } from "@prisma/client";
import type { createSubjectService } from "./subject.service";
import type { createLessonService } from "./lesson.service";

export function createCurriculumService(deps: {
  subjectService: ReturnType<typeof createSubjectService>;
  lessonService: ReturnType<typeof createLessonService>;
}) {
  const { subjectService, lessonService } = deps;

  return {
    async getSubjectWithLessons(input: {
      slug: string;
      search?: string;
      level?: DifficultyLevel;
      page?: number;
      limit?: number;
      sort?: "order" | "title" | "estimatedMinutes" | "publishedAt" | "updatedAt";
      order?: "asc" | "desc";
    }) {
      const subject = await subjectService.getPublicSubjectBySlug(input.slug);
      const lessonsResult = await lessonService.listPublicLessons({
        subjectSlug: subject.slug,
        search: input.search,
        level: input.level,
        page: input.page ?? 1,
        limit: input.limit ?? 100,
        sort: input.sort ?? "order",
        order: input.order ?? "asc",
      });

      return {
        subject,
        lessons: lessonsResult.items,
        meta: lessonsResult.meta,
      };
    },
  };
}
