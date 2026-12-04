import type { ContentStatus, Role } from "@prisma/client";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/server/errors/AppError";
import type {
  SubjectCreateData,
  SubjectQueryInput,
  SubjectRepository,
  SubjectUpdateData,
} from "@/repositories/subject.repository";
import type { PaginationMeta, SubjectSummaryDto } from "@/types/curriculum";

export interface SubjectServiceDeps {
  repo: SubjectRepository;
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

export function createSubjectService(deps: SubjectServiceDeps) {
  const { repo, onMutate } = deps;

  return {
    async listPublicSubjects(input: {
      search?: string;
      page: number;
      limit: number;
      sort: "order" | "title" | "createdAt" | "updatedAt";
      order: "asc" | "desc";
    }) {
      const query: SubjectQueryInput = {
        ...input,
        publicOnly: true,
      };
      const { items, total } = await repo.findMany(query);
      return {
        items,
        meta: buildMeta(input.page, input.limit, total),
      };
    },

    async getPublicSubjectBySlug(slug: string): Promise<SubjectSummaryDto> {
      const subject = await repo.findBySlug(slug, false);
      if (!subject) {
        throw new NotFoundError("Subject not found.");
      }
      return subject;
    },

    async listAdminSubjects(input: {
      actorRole: Role;
      search?: string;
      page: number;
      limit: number;
      sort: "order" | "title" | "createdAt" | "updatedAt";
      order: "asc" | "desc";
      status?: ContentStatus;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const { items, total } = await repo.findMany({
        search: input.search,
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

    async getAdminSubjectById(actorRole: Role, id: string) {
      if (actorRole !== "ADMIN" && actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const subject = await repo.findById(id);
      if (!subject) {
        throw new NotFoundError("Subject not found.");
      }
      return subject;
    },

    async createSubject(input: {
      actorUserId: string;
      actorRole: Role;
      data: Omit<SubjectCreateData, "publishedAt" | "status"> & {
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
          "Content Editors can save drafts or submit for review, but only Admins can publish or archive subjects.",
          "PUBLISH_FORBIDDEN"
        );
      }

      const existingSlug = await repo.findBySlug(input.data.slug, true);
      if (existingSlug) {
        throw new ConflictError(
          `A subject with slug "${input.data.slug}" already exists.`,
          "SLUG_CONFLICT"
        );
      }

      const created = await repo.create(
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

    async updateSubject(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
      data: Partial<Omit<SubjectCreateData, "publishedAt">>;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }

      const existing = await repo.findById(input.id);
      if (!existing) {
        throw new NotFoundError("Subject not found.");
      }

      if (
        input.actorRole === "CONTENT_EDITOR" &&
        (input.data.status === "PUBLISHED" || input.data.status === "ARCHIVED")
      ) {
        throw new ForbiddenError(
          "Only Admins can publish or archive subjects.",
          "PUBLISH_FORBIDDEN"
        );
      }

      if (input.data.slug && input.data.slug !== existing.slug) {
        const collision = await repo.findBySlug(input.data.slug, true);
        if (collision && collision.id !== existing.id) {
          throw new ConflictError(
            `A subject with slug "${input.data.slug}" already exists.`,
            "SLUG_CONFLICT"
          );
        }
      }

      const updatePayload: SubjectUpdateData = { ...input.data };
      if (input.data.status === "PUBLISHED" && !existing.publishedAt) {
        updatePayload.publishedAt = new Date();
      }

      const updated = await repo.update(
        input.id,
        updatePayload,
        input.actorUserId,
        "SUBJECT_UPDATED"
      );
      onMutate?.();
      return updated;
    },

    async publishSubject(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can publish subjects.");
      }
      const existing = await repo.findById(input.id);
      if (!existing) throw new NotFoundError("Subject not found.");

      const updated = await repo.update(
        input.id,
        { status: "PUBLISHED", publishedAt: new Date() },
        input.actorUserId,
        "SUBJECT_PUBLISHED"
      );
      onMutate?.();
      return updated;
    },

    async unpublishSubject(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can unpublish subjects.");
      }
      const existing = await repo.findById(input.id);
      if (!existing) throw new NotFoundError("Subject not found.");

      const updated = await repo.update(
        input.id,
        { status: "DRAFT" },
        input.actorUserId,
        "SUBJECT_UNPUBLISHED"
      );
      onMutate?.();
      return updated;
    },

    async deleteSubject(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can delete subjects.");
      }
      const existing = await repo.findById(input.id);
      if (!existing) throw new NotFoundError("Subject not found.");

      const lessonCount = await repo.countAllLessons(input.id);
      if (lessonCount > 0) {
        throw new ConflictError(
          `Cannot delete subject "${existing.title}" because ${lessonCount} lesson(s) still reference it. Archive the subject or remove/reassign its lessons first.`,
          "SUBJECT_HAS_LESSONS"
        );
      }

      await repo.delete(input.id, input.actorUserId);
      onMutate?.();
    },
  };
}
