import type { ContentStatus, Prisma, PrismaClient } from "@prisma/client";
import type { SubjectSummaryDto } from "@/types/curriculum";

export interface SubjectQueryInput {
  search?: string;
  page: number;
  limit: number;
  sort: "order" | "title" | "createdAt" | "updatedAt";
  order: "asc" | "desc";
  statusFilter?: ContentStatus;
  publicOnly: boolean;
}

export interface SubjectCreateData {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  levelRange: string;
  accentColor: string;
  bgTint: string;
  iconName: string;
  outcomes: string[];
  sortOrder: number;
  status: ContentStatus;
  publishedAt: Date | null;
}

export type SubjectUpdateData = Partial<SubjectCreateData>;

export interface SubjectRepository {
  findMany(
    query: SubjectQueryInput
  ): Promise<{ items: SubjectSummaryDto[]; total: number }>;
  findBySlug(
    slug: string,
    includeUnpublished: boolean
  ): Promise<SubjectSummaryDto | null>;
  findById(id: string): Promise<SubjectSummaryDto | null>;
  countAllLessons(subjectId: string): Promise<number>;
  create(
    data: SubjectCreateData,
    actorUserId: string
  ): Promise<SubjectSummaryDto>;
  update(
    id: string,
    data: SubjectUpdateData,
    actorUserId: string,
    auditAction: string
  ): Promise<SubjectSummaryDto>;
  delete(id: string, actorUserId: string): Promise<void>;
}

function mapSubjectRow(row: {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  levelRange: string;
  accentColor: string;
  bgTint: string;
  iconName: string;
  outcomes: Prisma.JsonValue;
  sortOrder: number;
  status: ContentStatus;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  _count: { lessons: number };
}): SubjectSummaryDto {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortTitle: row.shortTitle,
    description: row.description,
    levelRange: row.levelRange,
    accentColor: row.accentColor,
    bgTint: row.bgTint,
    iconName: row.iconName,
    outcomes: Array.isArray(row.outcomes)
      ? (row.outcomes as string[])
      : [],
    sortOrder: row.sortOrder,
    status: row.status,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    lessonCount: row._count.lessons,
  };
}

function buildSubjectSelect(publicLessonCountOnly: boolean) {
  return {
    id: true,
    slug: true,
    title: true,
    shortTitle: true,
    description: true,
    levelRange: true,
    accentColor: true,
    bgTint: true,
    iconName: true,
    outcomes: true,
    sortOrder: true,
    status: true,
    publishedAt: true,
    createdAt: true,
    updatedAt: true,
    _count: {
      select: {
        lessons: {
          where: publicLessonCountOnly
            ? { status: "PUBLISHED" as const, deletedAt: null }
            : { deletedAt: null },
        },
      },
    },
  };
}

export function createPrismaSubjectRepository(
  prisma: PrismaClient
): SubjectRepository {
  return {
    async findMany(query) {
      const where: Prisma.SubjectWhereInput = {
        ...(query.publicOnly
          ? { status: "PUBLISHED" }
          : query.statusFilter
          ? { status: query.statusFilter }
          : {}),
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: "insensitive" } },
                { shortTitle: { contains: query.search, mode: "insensitive" } },
                { description: { contains: query.search, mode: "insensitive" } },
              ],
            }
          : {}),
      };

      const sortField =
        query.sort === "order" ? "sortOrder" : query.sort;

      const [rows, total] = await Promise.all([
        prisma.subject.findMany({
          where,
          orderBy: [{ [sortField]: query.order }, { title: "asc" }],
          skip: (query.page - 1) * query.limit,
          take: query.limit,
          select: buildSubjectSelect(query.publicOnly),
        }),
        prisma.subject.count({ where }),
      ]);

      return {
        items: rows.map(mapSubjectRow),
        total,
      };
    },

    async findBySlug(slug, includeUnpublished) {
      const row = await prisma.subject.findFirst({
        where: {
          slug,
          ...(includeUnpublished ? {} : { status: "PUBLISHED" }),
        },
        select: buildSubjectSelect(!includeUnpublished),
      });
      return row ? mapSubjectRow(row) : null;
    },

    async findById(id) {
      const row = await prisma.subject.findUnique({
        where: { id },
        select: buildSubjectSelect(false),
      });
      return row ? mapSubjectRow(row) : null;
    },

    async countAllLessons(subjectId) {
      return prisma.lesson.count({
        where: { subjectId, deletedAt: null },
      });
    },

    async create(data, actorUserId) {
      return prisma.$transaction(async (tx) => {
        const created = await tx.subject.create({
          data: {
            slug: data.slug,
            title: data.title,
            shortTitle: data.shortTitle,
            description: data.description,
            levelRange: data.levelRange,
            accentColor: data.accentColor,
            bgTint: data.bgTint,
            iconName: data.iconName,
            outcomes: data.outcomes as Prisma.InputJsonValue,
            sortOrder: data.sortOrder,
            status: data.status,
            publishedAt: data.publishedAt,
          },
          select: buildSubjectSelect(false),
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "SUBJECT_CREATED",
            entityType: "Subject",
            entityId: created.id,
            metadata: { slug: created.slug, status: created.status },
          },
        });

        return mapSubjectRow(created);
      });
    },

    async update(id, data, actorUserId, auditAction) {
      return prisma.$transaction(async (tx) => {
        const updated = await tx.subject.update({
          where: { id },
          data: {
            ...(data.slug !== undefined ? { slug: data.slug } : {}),
            ...(data.title !== undefined ? { title: data.title } : {}),
            ...(data.shortTitle !== undefined
              ? { shortTitle: data.shortTitle }
              : {}),
            ...(data.description !== undefined
              ? { description: data.description }
              : {}),
            ...(data.levelRange !== undefined
              ? { levelRange: data.levelRange }
              : {}),
            ...(data.accentColor !== undefined
              ? { accentColor: data.accentColor }
              : {}),
            ...(data.bgTint !== undefined ? { bgTint: data.bgTint } : {}),
            ...(data.iconName !== undefined ? { iconName: data.iconName } : {}),
            ...(data.outcomes !== undefined
              ? { outcomes: data.outcomes as Prisma.InputJsonValue }
              : {}),
            ...(data.sortOrder !== undefined
              ? { sortOrder: data.sortOrder }
              : {}),
            ...(data.status !== undefined ? { status: data.status } : {}),
            ...(data.publishedAt !== undefined
              ? { publishedAt: data.publishedAt }
              : {}),
          },
          select: buildSubjectSelect(false),
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: auditAction,
            entityType: "Subject",
            entityId: updated.id,
            metadata: { slug: updated.slug, status: updated.status },
          },
        });

        return mapSubjectRow(updated);
      });
    },

    async delete(id, actorUserId) {
      await prisma.$transaction(async (tx) => {
        const existing = await tx.subject.findUnique({
          where: { id },
          select: { id: true, slug: true },
        });
        if (!existing) return;

        await tx.subject.delete({ where: { id } });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "SUBJECT_DELETED",
            entityType: "Subject",
            entityId: existing.id,
            metadata: { slug: existing.slug },
          },
        });
      });
    },
  };
}
