import type { ContentStatus, DifficultyLevel, Role } from "@prisma/client";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/server/errors/AppError";
import type {
  LessonCreateData,
  LessonRepository,
  LessonResourceCreateData,
  LessonResourceUpdateData,
  LessonUpdateData,
} from "@/repositories/lesson.repository";
import type { SubjectRepository } from "@/repositories/subject.repository";
import type {
  LessonDetailDto,
  LessonResourceDto,
  LessonSectionDto,
  PaginationMeta,
} from "@/types/curriculum";

export interface LessonServiceDeps {
  lessonRepo: LessonRepository;
  subjectRepo: SubjectRepository;
  onMutate?: () => void;
}

function buildMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function createLessonService(deps: LessonServiceDeps) {
  const { lessonRepo, subjectRepo, onMutate } = deps;

  return {
    async listPublicLessons(input: {
      search?: string;
      subjectSlug?: string;
      level?: DifficultyLevel;
      page: number;
      limit: number;
      sort: "order" | "title" | "estimatedMinutes" | "publishedAt" | "updatedAt";
      order: "asc" | "desc";
    }) {
      if (input.subjectSlug) {
        const subject = await subjectRepo.findBySlug(input.subjectSlug, false);
        if (!subject) {
          throw new NotFoundError("Subject not found.");
        }
      }

      const { items, total } = await lessonRepo.findMany({
        ...input,
        publicOnly: true,
      });
      return {
        items,
        meta: buildMeta(input.page, input.limit, total),
      };
    },

    async getPublicLessonBySlug(
      slug: string,
      subjectSlug?: string
    ): Promise<LessonDetailDto> {
      const lesson = await lessonRepo.findBySlug(slug, subjectSlug, false);
      if (!lesson) {
        throw new NotFoundError("Lesson not found.");
      }
      return lesson;
    },

    async getPublicLessonSections(
      slug: string,
      subjectSlug?: string
    ): Promise<{ lessonId: string; sections: LessonSectionDto[] }> {
      const data = await lessonRepo.findSectionsByLessonSlug(
        slug,
        subjectSlug,
        false
      );
      if (!data) {
        throw new NotFoundError("Lesson not found.");
      }
      return data;
    },

    async getPublicLessonResources(
      slug: string,
      subjectSlug?: string
    ): Promise<{ lessonId: string; resources: LessonResourceDto[] }> {
      const data = await lessonRepo.findResourcesByLessonSlug(
        slug,
        subjectSlug,
        false
      );
      if (!data) {
        throw new NotFoundError("Lesson not found.");
      }
      return data;
    },

    async listAdminLessons(input: {
      actorRole: Role;
      search?: string;
      subjectSlug?: string;
      level?: DifficultyLevel;
      page: number;
      limit: number;
      sort: "order" | "title" | "estimatedMinutes" | "publishedAt" | "updatedAt";
      order: "asc" | "desc";
      status?: ContentStatus;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }

      const { items, total } = await lessonRepo.findMany({
        search: input.search,
        subjectSlug: input.subjectSlug,
        level: input.level,
        page: input.page,
        limit: input.limit,
        sort: input.sort,
        order: input.order,
        statusFilter: input.status,
        publicOnly: false,
      });

      return {
        items,
        meta: buildMeta(input.page, input.limit, total),
      };
    },

    async getAdminLessonById(actorRole: Role, id: string) {
      if (actorRole !== "ADMIN" && actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const lesson = await lessonRepo.findById(id);
      if (!lesson) {
        throw new NotFoundError("Lesson not found.");
      }
      return lesson;
    },

    async createLesson(input: {
      actorUserId: string;
      actorRole: Role;
      data: Omit<LessonCreateData, "publishedAt" | "status"> & {
        status?: ContentStatus;
      };
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }

      const requestedStatus = input.data.status ?? "DRAFT";
      if (
        input.actorRole === "CONTENT_EDITOR" &&
        (requestedStatus === "PUBLISHED" || requestedStatus === "ARCHIVED")
      ) {
        throw new ForbiddenError(
          "Content Editors can save drafts or submit for review, but only Admins can publish or archive lessons.",
          "PUBLISH_FORBIDDEN"
        );
      }

      const parentSubject = await subjectRepo.findById(input.data.subjectId);
      if (!parentSubject) {
        throw new NotFoundError("Parent subject not found.");
      }

      const existing = await lessonRepo.findBySlug(
        input.data.slug,
        parentSubject.slug,
        true
      );
      if (existing) {
        throw new ConflictError(
          `A lesson with slug "${input.data.slug}" already exists in subject "${parentSubject.slug}".`,
          "SLUG_CONFLICT"
        );
      }

      const created = await lessonRepo.create(
        {
          ...input.data,
          status: requestedStatus,
          publishedAt: requestedStatus === "PUBLISHED" ? new Date() : null,
        },
        input.actorUserId
      );
      onMutate?.();
      return created;
    },

    async updateLesson(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
      data: Partial<Omit<LessonCreateData, "publishedAt">>;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }

      const existing = await lessonRepo.findById(input.id);
      if (!existing) {
        throw new NotFoundError("Lesson not found.");
      }

      if (
        input.actorRole === "CONTENT_EDITOR" &&
        (input.data.status === "PUBLISHED" || input.data.status === "ARCHIVED")
      ) {
        throw new ForbiddenError(
          "Only Admins can publish or archive lessons.",
          "PUBLISH_FORBIDDEN"
        );
      }

      let targetSubjectSlug = existing.subjectSlug;
      if (input.data.subjectId && input.data.subjectId !== existing.subjectId) {
        const nextSubject = await subjectRepo.findById(input.data.subjectId);
        if (!nextSubject) {
          throw new NotFoundError("Target subject not found.");
        }
        targetSubjectSlug = nextSubject.slug;
      }

      const nextSlug = input.data.slug ?? existing.slug;
      if (
        input.data.slug !== undefined ||
        input.data.subjectId !== undefined
      ) {
        const collision = await lessonRepo.findBySlug(
          nextSlug,
          targetSubjectSlug,
          true
        );
        if (collision && collision.id !== existing.id) {
          throw new ConflictError(
            `A lesson with slug "${nextSlug}" already exists in subject "${targetSubjectSlug}".`,
            "SLUG_CONFLICT"
          );
        }
      }

      const patch: LessonUpdateData = { ...input.data };
      if (input.data.status === "PUBLISHED" && !existing.publishedAt) {
        patch.publishedAt = new Date();
      }

      const updated = await lessonRepo.update(
        input.id,
        patch,
        input.actorUserId,
        "LESSON_UPDATED"
      );
      onMutate?.();
      return updated;
    },

    async updateLessonSections(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
      sectionsData: Partial<
        Pick<
          LessonCreateData,
          | "simpleIntro"
          | "whyItMatters"
          | "realLifeExample"
          | "visual"
          | "stepByStep"
          | "practicalExample"
          | "commonMistakes"
          | "practiceExercise"
          | "interactiveActivity"
          | "keyTakeaways"
        >
      >;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const existing = await lessonRepo.findById(input.id);
      if (!existing) {
        throw new NotFoundError("Lesson not found.");
      }

      const updated = await lessonRepo.update(
        input.id,
        input.sectionsData,
        input.actorUserId,
        "LESSON_SECTIONS_UPDATED"
      );
      onMutate?.();
      return updated;
    },

    async publishLesson(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can publish lessons.");
      }
      const existing = await lessonRepo.findById(input.id);
      if (!existing) throw new NotFoundError("Lesson not found.");

      const updated = await lessonRepo.update(
        input.id,
        { status: "PUBLISHED", publishedAt: new Date() },
        input.actorUserId,
        "LESSON_PUBLISHED"
      );
      onMutate?.();
      return updated;
    },

    async unpublishLesson(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can unpublish lessons.");
      }
      const existing = await lessonRepo.findById(input.id);
      if (!existing) throw new NotFoundError("Lesson not found.");

      const updated = await lessonRepo.update(
        input.id,
        { status: "DRAFT" },
        input.actorUserId,
        "LESSON_UNPUBLISHED"
      );
      onMutate?.();
      return updated;
    },

    async deleteLesson(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can delete lessons.");
      }
      const existing = await lessonRepo.findById(input.id);
      if (!existing) throw new NotFoundError("Lesson not found.");

      await lessonRepo.softDelete(input.id, input.actorUserId);
      onMutate?.();
    },

    async addResource(input: {
      actorUserId: string;
      actorRole: Role;
      data: LessonResourceCreateData;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const lesson = await lessonRepo.findById(input.data.lessonId);
      if (!lesson) throw new NotFoundError("Lesson not found.");

      const created = await lessonRepo.createResource(
        input.data,
        input.actorUserId
      );
      onMutate?.();
      return created;
    },

    async updateResource(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
      data: LessonResourceUpdateData;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const existing = await lessonRepo.findResourceById(input.id);
      if (!existing) throw new NotFoundError("Lesson resource not found.");

      const updated = await lessonRepo.updateResource(
        input.id,
        input.data,
        input.actorUserId
      );
      onMutate?.();
      return updated;
    },

    async deleteResource(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can delete lesson resources.");
      }
      const existing = await lessonRepo.findResourceById(input.id);
      if (!existing) throw new NotFoundError("Lesson resource not found.");

      await lessonRepo.deleteResource(input.id, input.actorUserId);
      onMutate?.();
    },
  };
}
