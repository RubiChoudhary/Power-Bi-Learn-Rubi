import type {
  ContentStatus,
  DifficultyLevel,
  Prisma,
  PrismaClient,
  ResourceType,
} from "@prisma/client";
import type {
  LessonDetailDto,
  LessonInterviewQuestionDto,
  LessonQuizPublicDto,
  LessonResourceDto,
  LessonSectionDto,
  LessonSummaryDto,
} from "@/types/curriculum";
import type {
  InteractiveActivity,
  PracticalExample,
  VisualDiagramSpec,
} from "@/utils/types";

export interface LessonQueryInput {
  search?: string;
  subjectSlug?: string;
  level?: DifficultyLevel;
  page: number;
  limit: number;
  sort: "order" | "title" | "estimatedMinutes" | "publishedAt" | "updatedAt";
  order: "asc" | "desc";
  statusFilter?: ContentStatus;
  publicOnly: boolean;
}

export interface LessonCreateData {
  subjectId: string;
  slug: string;
  title: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  sortOrder: number;
  simpleIntro: string;
  whyItMatters: string;
  realLifeExample: { industry: string; scenario: string };
  visual: VisualDiagramSpec;
  stepByStep: { stepTitle: string; detail: string }[];
  practicalExample: PracticalExample;
  commonMistakes: { mistake: string; fix: string }[];
  practiceExercise: { prompt: string; hint: string; solution: string };
  interactiveActivity: InteractiveActivity;
  keyTakeaways: string[];
  relatedSlugs?: { subjectId: string; slug: string; title: string }[] | null;
  status: ContentStatus;
  publishedAt: Date | null;
}

export type LessonUpdateData = Partial<LessonCreateData>;

export interface LessonResourceCreateData {
  lessonId: string;
  title: string;
  resourceType: ResourceType;
  url: string;
  sortOrder: number;
}

export type LessonResourceUpdateData = Partial<
  Omit<LessonResourceCreateData, "lessonId">
>;

export interface LessonRepository {
  findMany(
    query: LessonQueryInput
  ): Promise<{ items: LessonSummaryDto[]; total: number }>;
  findBySlug(
    slug: string,
    subjectSlug: string | undefined,
    includeUnpublished: boolean
  ): Promise<LessonDetailDto | null>;
  findById(id: string): Promise<LessonDetailDto | null>;
  findSectionsByLessonSlug(
    slug: string,
    subjectSlug: string | undefined,
    includeUnpublished: boolean
  ): Promise<{ lessonId: string; sections: LessonSectionDto[] } | null>;
  findResourcesByLessonSlug(
    slug: string,
    subjectSlug: string | undefined,
    includeUnpublished: boolean
  ): Promise<{ lessonId: string; resources: LessonResourceDto[] } | null>;
  create(
    data: LessonCreateData,
    actorUserId: string
  ): Promise<LessonDetailDto>;
  update(
    id: string,
    data: LessonUpdateData,
    actorUserId: string,
    auditAction: string
  ): Promise<LessonDetailDto>;
  softDelete(id: string, actorUserId: string): Promise<void>;
  createResource(
    data: LessonResourceCreateData,
    actorUserId: string
  ): Promise<LessonResourceDto>;
  findResourceById(id: string): Promise<LessonResourceDto | null>;
  updateResource(
    id: string,
    data: LessonResourceUpdateData,
    actorUserId: string
  ): Promise<LessonResourceDto>;
  deleteResource(id: string, actorUserId: string): Promise<void>;
}

const LESSON_SUMMARY_SELECT = {
  id: true,
  sourceId: true,
  subjectId: true,
  slug: true,
  title: true,
  level: true,
  estimatedMinutes: true,
  sortOrder: true,
  simpleIntro: true,
  status: true,
  version: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  subject: {
    select: {
      slug: true,
      title: true,
      shortTitle: true,
      accentColor: true,
      bgTint: true,
    },
  },
} satisfies Prisma.LessonSelect;

type LessonSummaryRow = Prisma.LessonGetPayload<{
  select: typeof LESSON_SUMMARY_SELECT;
}>;

function mapSummaryRow(row: LessonSummaryRow): LessonSummaryDto {
  return {
    id: row.id,
    sourceId: row.sourceId,
    subjectId: row.subjectId,
    subjectSlug: row.subject.slug,
    subjectTitle: row.subject.title,
    subjectShortTitle: row.subject.shortTitle,
    subjectAccentColor: row.subject.accentColor,
    subjectBgTint: row.subject.bgTint,
    slug: row.slug,
    title: row.title,
    level: row.level,
    estimatedMinutes: row.estimatedMinutes,
    sortOrder: row.sortOrder,
    simpleIntro: row.simpleIntro,
    status: row.status,
    version: row.version,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function buildOrderedSectionsFromLesson(row: {
  simpleIntro: string;
  whyItMatters: string;
  realLifeExample: unknown;
  visual: unknown;
  stepByStep: unknown;
  practicalExample: unknown;
  commonMistakes: unknown;
  practiceExercise: unknown;
  interactiveActivity: unknown;
  keyTakeaways: unknown;
}): LessonSectionDto[] {
  return [
    {
      key: "intro",
      title: "1. In Plain English",
      type: "introduction",
      sortOrder: 1,
      content: row.simpleIntro,
    },
    {
      key: "why",
      title: "2. Why It Matters",
      type: "explanation",
      sortOrder: 2,
      content: row.whyItMatters,
    },
    {
      key: "scenario",
      title: "3. Real-Life Example",
      type: "business-scenario",
      sortOrder: 3,
      content: row.realLifeExample,
    },
    {
      key: "visual",
      title: "4. Visual Explanation",
      type: "diagram",
      sortOrder: 4,
      content: row.visual,
    },
    {
      key: "steps",
      title: "5. Step-by-Step Breakdown",
      type: "step-by-step",
      sortOrder: 5,
      content: row.stepByStep,
    },
    {
      key: "example",
      title: "6. Practical Example",
      type: "code-example",
      sortOrder: 6,
      content: row.practicalExample,
    },
    {
      key: "mistakes",
      title: "7. Common Mistakes",
      type: "common-mistakes",
      sortOrder: 7,
      content: row.commonMistakes,
    },
    {
      key: "activity",
      title: "Interactive Activity",
      type: "activity",
      sortOrder: 8,
      content: row.interactiveActivity,
    },
    {
      key: "practice",
      title: "8. Practice Exercise",
      type: "practice-exercise",
      sortOrder: 9,
      content: row.practiceExercise,
    },
    {
      key: "takeaways",
      title: "Key Takeaways",
      type: "key-takeaways",
      sortOrder: 10,
      content: row.keyTakeaways,
    },
  ];
}

const LESSON_DETAIL_SELECT = {
  ...LESSON_SUMMARY_SELECT,
  whyItMatters: true,
  realLifeExample: true,
  visual: true,
  stepByStep: true,
  practicalExample: true,
  commonMistakes: true,
  practiceExercise: true,
  interactiveActivity: true,
  keyTakeaways: true,
  relatedSlugs: true,
  resources: {
    orderBy: { sortOrder: "asc" as const },
    select: {
      id: true,
      lessonId: true,
      title: true,
      resourceType: true,
      url: true,
      sortOrder: true,
      createdAt: true,
    },
  },
  quiz: {
    select: {
      id: true,
      title: true,
      description: true,
      instructions: true,
      passingScorePct: true,
      maxAttempts: true,
      timeLimitSeconds: true,
      status: true,
      questions: {
        orderBy: { sortOrder: "asc" as const },
        select: {
          id: true,
          prompt: true,
          points: true,
          options: {
            orderBy: { sortOrder: "asc" as const },
            select: {
              id: true,
              label: true,
            },
          },
        },
      },
    },
  },
  interviewQuestions: {
    where: { status: "PUBLISHED" as const },
    orderBy: { sortOrder: "asc" as const },
    select: {
      id: true,
      slug: true,
      question: true,
      difficulty: true,
      category: true,
      whatInterviewerLooksFor: true,
      sampleAnswer: true,
      keyPoints: true,
      followUpTip: true,
      quickCheckPrompt: true,
      quickCheckExplanation: true,
      options: {
        orderBy: { sortOrder: "asc" as const },
        select: {
          label: true,
          isCorrect: true,
        },
      },
    },
  },
} satisfies Prisma.LessonSelect;

type LessonDetailRow = Prisma.LessonGetPayload<{
  select: typeof LESSON_DETAIL_SELECT;
}>;

function mapDetailRow(
  row: LessonDetailRow,
  adjacent: LessonDetailDto["adjacent"]
): LessonDetailDto {
  const quiz: LessonQuizPublicDto | null =
    row.quiz && row.quiz.status === "PUBLISHED" && row.quiz.questions.length > 0
      ? {
          id: row.quiz.id,
          title: row.quiz.title,
          description: row.quiz.description,
          instructions: row.quiz.instructions,
          passingScorePct: row.quiz.passingScorePct,
          maxAttempts: row.quiz.maxAttempts,
          timeLimitSeconds: row.quiz.timeLimitSeconds,
          questionCount: row.quiz.questions.length,
          questions: row.quiz.questions.map((q) => ({
            id: q.id,
            prompt: q.prompt,
            points: q.points,
            options: q.options.map((o) => ({
              id: o.id,
              label: o.label,
            })),
          })),
        }
      : null;

  const interviewQuestions: LessonInterviewQuestionDto[] =
    row.interviewQuestions.map((iq) => {
      const hasQuickCheck = Boolean(iq.quickCheckPrompt && iq.options.length > 0);
      const correctIndex = Math.max(
        0,
        iq.options.findIndex((o) => o.isCorrect)
      );
      return {
        id: iq.slug || iq.id,
        question: iq.question,
        difficulty: iq.difficulty,
        category: iq.category,
        whatInterviewerLooksFor: iq.whatInterviewerLooksFor,
        sampleAnswer: iq.sampleAnswer,
        keyPoints: Array.isArray(iq.keyPoints) ? (iq.keyPoints as string[]) : [],
        followUpTip: iq.followUpTip ?? undefined,
        ...(hasQuickCheck
          ? {
              quickCheck: {
                prompt: iq.quickCheckPrompt!,
                options: iq.options.map((o) => o.label),
                correctIndex,
                explanation: iq.quickCheckExplanation || "",
              },
            }
          : {}),
      };
    });

  return {
    ...mapSummaryRow(row),
    whyItMatters: row.whyItMatters,
    realLifeExample: row.realLifeExample as {
      industry: string;
      scenario: string;
    },
    visual: row.visual as unknown as VisualDiagramSpec,
    stepByStep: row.stepByStep as { stepTitle: string; detail: string }[],
    practicalExample: row.practicalExample as unknown as PracticalExample,
    commonMistakes: row.commonMistakes as { mistake: string; fix: string }[],
    practiceExercise: row.practiceExercise as {
      prompt: string;
      hint: string;
      solution: string;
    },
    interactiveActivity:
      row.interactiveActivity as unknown as InteractiveActivity,
    keyTakeaways: Array.isArray(row.keyTakeaways)
      ? (row.keyTakeaways as string[])
      : [],
    relatedSlugs: Array.isArray(row.relatedSlugs)
      ? (row.relatedSlugs as {
          subjectId: string;
          slug: string;
          title: string;
        }[])
      : [],
    quiz,
    interviewQuestions,
    resources: row.resources.map((r) => ({
      id: r.id,
      lessonId: r.lessonId,
      title: r.title,
      resourceType: r.resourceType,
      url: r.url,
      sortOrder: r.sortOrder,
      createdAt: r.createdAt.toISOString(),
    })),
    sections: buildOrderedSectionsFromLesson(row),
    adjacent,
  };
}

export function createPrismaLessonRepository(
  prisma: PrismaClient
): LessonRepository {
  async function findAdjacent(
    lessonId: string,
    includeUnpublished: boolean
  ): Promise<LessonDetailDto["adjacent"]> {
    const ordered = await prisma.lesson.findMany({
      where: {
        deletedAt: null,
        ...(includeUnpublished
          ? {}
          : { status: "PUBLISHED", subject: { status: "PUBLISHED" } }),
      },
      orderBy: [
        { subject: { sortOrder: "asc" } },
        { sortOrder: "asc" },
        { title: "asc" },
      ],
      select: {
        id: true,
        slug: true,
        title: true,
        subject: { select: { slug: true } },
      },
    });

    const idx = ordered.findIndex((item) => item.id === lessonId);
    if (idx === -1) return { prev: null, next: null };

    const prevRow = idx > 0 ? ordered[idx - 1] : null;
    const nextRow = idx < ordered.length - 1 ? ordered[idx + 1] : null;

    return {
      prev: prevRow
        ? {
            subjectSlug: prevRow.subject.slug,
            slug: prevRow.slug,
            title: prevRow.title,
          }
        : null,
      next: nextRow
        ? {
            subjectSlug: nextRow.subject.slug,
            slug: nextRow.slug,
            title: nextRow.title,
          }
        : null,
    };
  }

  return {
    async findMany(query) {
      const where: Prisma.LessonWhereInput = {
        deletedAt: null,
        ...(query.publicOnly
          ? { status: "PUBLISHED", subject: { status: "PUBLISHED" } }
          : query.statusFilter
          ? { status: query.statusFilter }
          : {}),
        ...(query.subjectSlug
          ? { subject: { slug: query.subjectSlug } }
          : {}),
        ...(query.level ? { level: query.level } : {}),
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: "insensitive" } },
                { simpleIntro: { contains: query.search, mode: "insensitive" } },
                { whyItMatters: { contains: query.search, mode: "insensitive" } },
              ],
            }
          : {}),
      };

      const orderBy: Prisma.LessonOrderByWithRelationInput[] =
        query.sort === "order"
          ? [
              { subject: { sortOrder: query.order } },
              { sortOrder: query.order },
              { title: "asc" },
            ]
          : [{ [query.sort]: query.order }, { sortOrder: "asc" }];

      const [rows, total] = await Promise.all([
        prisma.lesson.findMany({
          where,
          orderBy,
          skip: (query.page - 1) * query.limit,
          take: query.limit,
          select: LESSON_SUMMARY_SELECT,
        }),
        prisma.lesson.count({ where }),
      ]);

      return {
        items: rows.map(mapSummaryRow),
        total,
      };
    },

    async findBySlug(slug, subjectSlug, includeUnpublished) {
      const row = await prisma.lesson.findFirst({
        where: {
          slug,
          deletedAt: null,
          ...(subjectSlug ? { subject: { slug: subjectSlug } } : {}),
          ...(includeUnpublished
            ? {}
            : { status: "PUBLISHED", subject: { status: "PUBLISHED" } }),
        },
        select: LESSON_DETAIL_SELECT,
      });

      if (!row) return null;
      const adjacent = await findAdjacent(row.id, includeUnpublished);
      return mapDetailRow(row, adjacent);
    },

    async findById(id) {
      const row = await prisma.lesson.findFirst({
        where: { id, deletedAt: null },
        select: LESSON_DETAIL_SELECT,
      });
      if (!row) return null;
      const adjacent = await findAdjacent(row.id, true);
      return mapDetailRow(row, adjacent);
    },

    async findSectionsByLessonSlug(slug, subjectSlug, includeUnpublished) {
      const row = await prisma.lesson.findFirst({
        where: {
          slug,
          deletedAt: null,
          ...(subjectSlug ? { subject: { slug: subjectSlug } } : {}),
          ...(includeUnpublished
            ? {}
            : { status: "PUBLISHED", subject: { status: "PUBLISHED" } }),
        },
        select: {
          id: true,
          simpleIntro: true,
          whyItMatters: true,
          realLifeExample: true,
          visual: true,
          stepByStep: true,
          practicalExample: true,
          commonMistakes: true,
          practiceExercise: true,
          interactiveActivity: true,
          keyTakeaways: true,
        },
      });

      if (!row) return null;
      return {
        lessonId: row.id,
        sections: buildOrderedSectionsFromLesson(row),
      };
    },

    async findResourcesByLessonSlug(slug, subjectSlug, includeUnpublished) {
      const row = await prisma.lesson.findFirst({
        where: {
          slug,
          deletedAt: null,
          ...(subjectSlug ? { subject: { slug: subjectSlug } } : {}),
          ...(includeUnpublished
            ? {}
            : { status: "PUBLISHED", subject: { status: "PUBLISHED" } }),
        },
        select: {
          id: true,
          resources: {
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              lessonId: true,
              title: true,
              resourceType: true,
              url: true,
              sortOrder: true,
              createdAt: true,
            },
          },
        },
      });

      if (!row) return null;
      return {
        lessonId: row.id,
        resources: row.resources.map((r) => ({
          id: r.id,
          lessonId: r.lessonId,
          title: r.title,
          resourceType: r.resourceType,
          url: r.url,
          sortOrder: r.sortOrder,
          createdAt: r.createdAt.toISOString(),
        })),
      };
    },

    async create(data, actorUserId) {
      const created = await prisma.$transaction(async (tx) => {
        const lesson = await tx.lesson.create({
          data: {
            subjectId: data.subjectId,
            slug: data.slug,
            title: data.title,
            level: data.level,
            estimatedMinutes: data.estimatedMinutes,
            sortOrder: data.sortOrder,
            simpleIntro: data.simpleIntro,
            whyItMatters: data.whyItMatters,
            realLifeExample: data.realLifeExample as Prisma.InputJsonValue,
            visual: data.visual as unknown as Prisma.InputJsonValue,
            stepByStep: data.stepByStep as Prisma.InputJsonValue,
            practicalExample:
              data.practicalExample as unknown as Prisma.InputJsonValue,
            commonMistakes: data.commonMistakes as Prisma.InputJsonValue,
            practiceExercise: data.practiceExercise as Prisma.InputJsonValue,
            interactiveActivity:
              data.interactiveActivity as unknown as Prisma.InputJsonValue,
            keyTakeaways: data.keyTakeaways as Prisma.InputJsonValue,
            relatedSlugs: data.relatedSlugs
              ? (data.relatedSlugs as Prisma.InputJsonValue)
              : undefined,
            status: data.status,
            publishedAt: data.publishedAt,
          },
          select: LESSON_DETAIL_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "LESSON_CREATED",
            entityType: "Lesson",
            entityId: lesson.id,
            metadata: { slug: lesson.slug, status: lesson.status },
          },
        });

        return lesson;
      });

      const adjacent = await findAdjacent(created.id, true);
      return mapDetailRow(created, adjacent);
    },

    async update(id, data, actorUserId, auditAction) {
      const updated = await prisma.$transaction(async (tx) => {
        const lesson = await tx.lesson.update({
          where: { id },
          data: {
            ...(data.subjectId !== undefined
              ? { subjectId: data.subjectId }
              : {}),
            ...(data.slug !== undefined ? { slug: data.slug } : {}),
            ...(data.title !== undefined ? { title: data.title } : {}),
            ...(data.level !== undefined ? { level: data.level } : {}),
            ...(data.estimatedMinutes !== undefined
              ? { estimatedMinutes: data.estimatedMinutes }
              : {}),
            ...(data.sortOrder !== undefined
              ? { sortOrder: data.sortOrder }
              : {}),
            ...(data.simpleIntro !== undefined
              ? { simpleIntro: data.simpleIntro }
              : {}),
            ...(data.whyItMatters !== undefined
              ? { whyItMatters: data.whyItMatters }
              : {}),
            ...(data.realLifeExample !== undefined
              ? {
                  realLifeExample:
                    data.realLifeExample as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.visual !== undefined
              ? { visual: data.visual as unknown as Prisma.InputJsonValue }
              : {}),
            ...(data.stepByStep !== undefined
              ? { stepByStep: data.stepByStep as Prisma.InputJsonValue }
              : {}),
            ...(data.practicalExample !== undefined
              ? {
                  practicalExample:
                    data.practicalExample as unknown as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.commonMistakes !== undefined
              ? {
                  commonMistakes: data.commonMistakes as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.practiceExercise !== undefined
              ? {
                  practiceExercise:
                    data.practiceExercise as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.interactiveActivity !== undefined
              ? {
                  interactiveActivity:
                    data.interactiveActivity as unknown as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.keyTakeaways !== undefined
              ? { keyTakeaways: data.keyTakeaways as Prisma.InputJsonValue }
              : {}),
            ...(data.relatedSlugs !== undefined
              ? {
                  relatedSlugs: data.relatedSlugs
                    ? (data.relatedSlugs as Prisma.InputJsonValue)
                    : undefined,
                }
              : {}),
            ...(data.status !== undefined ? { status: data.status } : {}),
            ...(data.publishedAt !== undefined
              ? { publishedAt: data.publishedAt }
              : {}),
            version: { increment: 1 },
          },
          select: LESSON_DETAIL_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: auditAction,
            entityType: "Lesson",
            entityId: lesson.id,
            metadata: {
              slug: lesson.slug,
              status: lesson.status,
              version: lesson.version,
            },
          },
        });

        return lesson;
      });

      const adjacent = await findAdjacent(updated.id, true);
      return mapDetailRow(updated, adjacent);
    },

    async softDelete(id, actorUserId) {
      await prisma.$transaction(async (tx) => {
        const existing = await tx.lesson.findUnique({
          where: { id },
          select: { id: true, slug: true },
        });
        if (!existing) return;

        await tx.lesson.update({
          where: { id },
          data: { deletedAt: new Date(), status: "ARCHIVED" },
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "LESSON_DELETED",
            entityType: "Lesson",
            entityId: existing.id,
            metadata: { slug: existing.slug },
          },
        });
      });
    },

    async createResource(data, actorUserId) {
      return prisma.$transaction(async (tx) => {
        const res = await tx.lessonResource.create({
          data: {
            lessonId: data.lessonId,
            title: data.title,
            resourceType: data.resourceType,
            url: data.url,
            sortOrder: data.sortOrder,
          },
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "LESSON_RESOURCE_CREATED",
            entityType: "LessonResource",
            entityId: res.id,
            metadata: { lessonId: res.lessonId, title: res.title },
          },
        });

        return {
          id: res.id,
          lessonId: res.lessonId,
          title: res.title,
          resourceType: res.resourceType,
          url: res.url,
          sortOrder: res.sortOrder,
          createdAt: res.createdAt.toISOString(),
        };
      });
    },

    async findResourceById(id) {
      const res = await prisma.lessonResource.findUnique({ where: { id } });
      if (!res) return null;
      return {
        id: res.id,
        lessonId: res.lessonId,
        title: res.title,
        resourceType: res.resourceType,
        url: res.url,
        sortOrder: res.sortOrder,
        createdAt: res.createdAt.toISOString(),
      };
    },

    async updateResource(id, data, actorUserId) {
      return prisma.$transaction(async (tx) => {
        const res = await tx.lessonResource.update({
          where: { id },
          data: {
            ...(data.title !== undefined ? { title: data.title } : {}),
            ...(data.resourceType !== undefined
              ? { resourceType: data.resourceType }
              : {}),
            ...(data.url !== undefined ? { url: data.url } : {}),
            ...(data.sortOrder !== undefined
              ? { sortOrder: data.sortOrder }
              : {}),
          },
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "LESSON_RESOURCE_UPDATED",
            entityType: "LessonResource",
            entityId: res.id,
            metadata: { title: res.title },
          },
        });

        return {
          id: res.id,
          lessonId: res.lessonId,
          title: res.title,
          resourceType: res.resourceType,
          url: res.url,
          sortOrder: res.sortOrder,
          createdAt: res.createdAt.toISOString(),
        };
      });
    },

    async deleteResource(id, actorUserId) {
      await prisma.$transaction(async (tx) => {
        const existing = await tx.lessonResource.findUnique({ where: { id } });
        if (!existing) return;

        await tx.lessonResource.delete({ where: { id } });
        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "LESSON_RESOURCE_DELETED",
            entityType: "LessonResource",
            entityId: existing.id,
            metadata: { lessonId: existing.lessonId, title: existing.title },
          },
        });
      });
    },
  };
}
