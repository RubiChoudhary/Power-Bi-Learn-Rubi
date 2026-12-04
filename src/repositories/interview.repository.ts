import type {
  AttemptStatus,
  ContentStatus,
  DifficultyLevel,
  InterviewAttemptMode,
  InterviewCategory,
  LearningActivityType,
  Prisma,
  PrismaClient,
} from "@prisma/client";
import type {
  AdminInterviewQuestionDto,
  InterviewAttemptDetailDto,
  InterviewAttemptQuestionDto,
  InterviewCategoryCountDto,
  InterviewHubSummaryDto,
  InterviewQuestionPublicDto,
  InterviewResponseReviewDto,
} from "@/types/career";
import {
  formatDateInTimezone,
  parseIsoDateToUtcMidnight,
} from "@/services/streakCalculator";

export interface InterviewQuestionQueryInput {
  search?: string;
  subjectSlug?: string;
  difficulty?: DifficultyLevel;
  category?: InterviewCategory;
  status: "all" | "practiced" | "unpracticed";
  hasQuickCheck?: boolean;
  page: number;
  limit: number;
}

export interface InterviewHistoryQueryInput {
  mode?: InterviewAttemptMode;
  category?: InterviewCategory;
  subjectSlug?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
}

export interface InternalInterviewQuestionRecord {
  id: string;
  slug: string;
  subjectId: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccentColor: string;
  subjectBgTint: string;
  subjectStatus: ContentStatus;
  lessonId: string;
  lessonSlug: string;
  lessonTitle: string;
  lessonStatus: ContentStatus;
  lessonDeletedAt: Date | null;
  question: string;
  difficulty: DifficultyLevel;
  category: InterviewCategory;
  whatInterviewerLooksFor: string;
  sampleAnswer: string;
  keyPoints: string[];
  followUpTip: string | null;
  quickCheckPrompt: string | null;
  quickCheckExplanation: string | null;
  status: ContentStatus;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    sortOrder: number;
  }[];
}

export interface InternalInterviewAttemptRecord {
  id: string;
  userId: string;
  mode: InterviewAttemptMode;
  subjectFilter: string | null;
  difficultyFilter: DifficultyLevel | null;
  categoryFilter: InterviewCategory | null;
  questionIds: string[];
  status: AttemptStatus;
  score: number;
  total: number;
  percentage: number;
  startedAt: Date;
  submittedAt: Date | null;
  responses: {
    questionId: string;
    selectedOptionId: string | null;
    isCorrect: boolean;
  }[];
  questions: InternalInterviewQuestionRecord[];
}

export interface AdminInterviewCreateData {
  slug: string;
  subjectId: string;
  lessonId: string;
  question: string;
  difficulty: DifficultyLevel;
  category: InterviewCategory;
  whatInterviewerLooksFor: string;
  sampleAnswer: string;
  keyPoints: string[];
  followUpTip?: string | null;
  quickCheckPrompt?: string | null;
  quickCheckExplanation?: string | null;
  options?: { label: string; isCorrect: boolean; sortOrder?: number }[];
  sortOrder: number;
  status: ContentStatus;
}

export type AdminInterviewUpdateData = Partial<AdminInterviewCreateData>;

export interface InterviewRepository {
  getHubSummary(userId?: string): Promise<InterviewHubSummaryDto>;
  listPublicQuestions(
    query: InterviewQuestionQueryInput,
    userId?: string
  ): Promise<{ items: InterviewQuestionPublicDto[]; total: number }>;
  findInternalQuestionByIdOrSlug(
    idOrSlug: string
  ): Promise<InternalInterviewQuestionRecord | null>;
  isQuestionPracticedByUser(userId: string, questionId: string): Promise<boolean>;
  setQuestionPracticedTx(input: {
    userId: string;
    questionId: string;
    practiced: boolean;
    timezone: string;
    now: Date;
  }): Promise<{ practiced: boolean; practicedCount: number }>;

  findCandidateQuickCheckQuestions(filters: {
    subjectSlug?: string;
    difficulty?: DifficultyLevel;
    category?: InterviewCategory;
    lessonId?: string;
    questionIds?: string[];
  }): Promise<InternalInterviewQuestionRecord[]>;

  createAttempt(input: {
    userId: string;
    mode: InterviewAttemptMode;
    subjectFilter: string | null;
    difficultyFilter: DifficultyLevel | null;
    categoryFilter: InterviewCategory | null;
    questionIds: string[];
    total: number;
    now: Date;
  }): Promise<InternalInterviewAttemptRecord>;

  findAttemptWithQuestionsById(
    attemptId: string
  ): Promise<InternalInterviewAttemptRecord | null>;

  saveAttemptResponsesTx(input: {
    attemptId: string;
    responses: { questionId: string; selectedOptionId: string | null }[];
  }): Promise<{ savedCount: number }>;

  submitAttemptTx(input: {
    attemptId: string;
    userId: string;
    timezone: string;
    now: Date;
    score: number;
    total: number;
    percentage: number;
    responses: {
      questionId: string;
      selectedOptionId: string | null;
      isCorrect: boolean;
    }[];
  }): Promise<{
    alreadySubmitted: boolean;
    attempt: InternalInterviewAttemptRecord;
  }>;

  listUserAttempts(
    userId: string,
    query: InterviewHistoryQueryInput
  ): Promise<{ items: InterviewAttemptDetailDto[]; total: number }>;

  // Admin & Content Editor CRUD
  listAdminQuestions?(query: {
    search?: string;
    subjectSlug?: string;
    difficulty?: DifficultyLevel;
    category?: InterviewCategory;
    status?: ContentStatus;
    page: number;
    limit: number;
  }): Promise<{ items: AdminInterviewQuestionDto[]; total: number }>;
  findAdminQuestionById(id: string): Promise<AdminInterviewQuestionDto | null>;
  findAdminQuestionBySlug(slug: string): Promise<AdminInterviewQuestionDto | null>;
  createAdminQuestion(
    data: AdminInterviewCreateData,
    actorUserId: string
  ): Promise<AdminInterviewQuestionDto>;
  updateAdminQuestion(
    id: string,
    data: AdminInterviewUpdateData,
    actorUserId: string,
    auditAction: string
  ): Promise<AdminInterviewQuestionDto>;
  deleteAdminQuestion(id: string, actorUserId: string): Promise<void>;
}

const INTERNAL_INTERVIEW_SELECT = {
  id: true,
  slug: true,
  subjectId: true,
  lessonId: true,
  question: true,
  difficulty: true,
  category: true,
  whatInterviewerLooksFor: true,
  sampleAnswer: true,
  keyPoints: true,
  followUpTip: true,
  quickCheckPrompt: true,
  quickCheckExplanation: true,
  status: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
  subject: {
    select: {
      slug: true,
      title: true,
      shortTitle: true,
      accentColor: true,
      bgTint: true,
      status: true,
    },
  },
  lesson: {
    select: {
      slug: true,
      title: true,
      status: true,
      deletedAt: true,
    },
  },
  options: {
    orderBy: { sortOrder: "asc" as const },
    select: {
      id: true,
      label: true,
      isCorrect: true,
      sortOrder: true,
    },
  },
} satisfies Prisma.InterviewQuestionSelect;

type InternalInterviewRow = Prisma.InterviewQuestionGetPayload<{
  select: typeof INTERNAL_INTERVIEW_SELECT;
}>;

function toInternalRecord(
  row: InternalInterviewRow
): InternalInterviewQuestionRecord {
  return {
    id: row.id,
    slug: row.slug,
    subjectId: row.subjectId,
    subjectSlug: row.subject.slug,
    subjectTitle: row.subject.title,
    subjectShortTitle: row.subject.shortTitle,
    subjectAccentColor: row.subject.accentColor,
    subjectBgTint: row.subject.bgTint,
    subjectStatus: row.subject.status,
    lessonId: row.lessonId,
    lessonSlug: row.lesson.slug,
    lessonTitle: row.lesson.title,
    lessonStatus: row.lesson.status,
    lessonDeletedAt: row.lesson.deletedAt,
    question: row.question,
    difficulty: row.difficulty,
    category: row.category,
    whatInterviewerLooksFor: row.whatInterviewerLooksFor,
    sampleAnswer: row.sampleAnswer,
    keyPoints: Array.isArray(row.keyPoints) ? (row.keyPoints as string[]) : [],
    followUpTip: row.followUpTip,
    quickCheckPrompt: row.quickCheckPrompt,
    quickCheckExplanation: row.quickCheckExplanation,
    status: row.status,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    options: row.options,
  };
}

export function isInterviewQuestionPublic(
  q: InternalInterviewQuestionRecord
): boolean {
  return (
    q.status === "PUBLISHED" &&
    q.lessonDeletedAt === null &&
    q.lessonStatus === "PUBLISHED" &&
    q.subjectStatus === "PUBLISHED"
  );
}

/**
 * Maps an interview question to its learner-facing DTO.
 * Keeps self-study reference answers (`sampleAnswer`, `whatInterviewerLooksFor`),
 * while STRICTLY stripping MCQ `isCorrect` and `quickCheckExplanation`.
 */
export function mapQuestionToPublicDto(
  q: InternalInterviewQuestionRecord,
  practiced?: boolean
): InterviewQuestionPublicDto {
  const hasQuickCheck = Boolean(q.quickCheckPrompt && q.options.length > 0);
  return {
    id: q.id,
    slug: q.slug,
    subjectId: q.subjectId,
    subjectSlug: q.subjectSlug,
    subjectTitle: q.subjectTitle,
    subjectShortTitle: q.subjectShortTitle,
    subjectAccentColor: q.subjectAccentColor,
    subjectBgTint: q.subjectBgTint,
    lessonId: q.lessonId,
    lessonSlug: q.lessonSlug,
    lessonTitle: q.lessonTitle,
    question: q.question,
    difficulty: q.difficulty,
    category: q.category,
    whatInterviewerLooksFor: q.whatInterviewerLooksFor,
    sampleAnswer: q.sampleAnswer,
    keyPoints: q.keyPoints,
    followUpTip: q.followUpTip,
    quickCheck: hasQuickCheck
      ? {
          prompt: q.quickCheckPrompt!,
          options: q.options.map((o) => ({
            id: o.id,
            label: o.label,
            sortOrder: o.sortOrder,
          })),
        }
      : null,
    ...(practiced !== undefined ? { practiced } : {}),
  };
}

export function mapQuestionToAttemptItem(
  q: InternalInterviewQuestionRecord
): InterviewAttemptQuestionDto {
  return {
    id: q.id,
    slug: q.slug,
    subjectSlug: q.subjectSlug,
    subjectTitle: q.subjectTitle,
    subjectShortTitle: q.subjectShortTitle,
    subjectAccentColor: q.subjectAccentColor,
    subjectBgTint: q.subjectBgTint,
    lessonSlug: q.lessonSlug,
    lessonTitle: q.lessonTitle,
    difficulty: q.difficulty,
    category: q.category,
    prompt: q.quickCheckPrompt || q.question,
    options: q.options.map((o) => ({
      id: o.id,
      label: o.label,
      sortOrder: o.sortOrder,
    })),
  };
}

export function mapAttemptDetailFromRecord(
  rec: InternalInterviewAttemptRecord,
  alreadySubmitted = false
): InterviewAttemptDetailDto {
  const responseByQid = new Map(
    rec.responses.map((r) => [r.questionId, r])
  );
  const canRevealAnswers = rec.status === "SUBMITTED";

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  const reviews: InterviewResponseReviewDto[] = [];

  for (const q of rec.questions) {
    const resp = responseByQid.get(q.id);
    const selectedOptionId = resp?.selectedOptionId ?? null;
    const isCorrect = resp?.isCorrect ?? false;

    if (selectedOptionId === null) unansweredCount += 1;
    else if (isCorrect) correctCount += 1;
    else incorrectCount += 1;

    if (canRevealAnswers) {
      const pickedOpt = selectedOptionId
        ? q.options.find((o) => o.id === selectedOptionId)
        : undefined;
      const correctOpt = q.options.find((o) => o.isCorrect);

      reviews.push({
        questionId: q.id,
        questionSlug: q.slug,
        lessonUrl: `/library/${q.subjectSlug}/${q.lessonSlug}#interview`,
        prompt: q.quickCheckPrompt || q.question,
        selectedOptionId,
        selectedOptionLabel: pickedOpt?.label ?? null,
        correctOptionId: correctOpt?.id ?? null,
        correctOptionLabel: correctOpt?.label ?? null,
        isCorrect,
        explanation: q.quickCheckExplanation ?? q.sampleAnswer,
        options: q.options.map((o) => ({
          id: o.id,
          label: o.label,
          isCorrect: o.isCorrect,
        })),
      });
    }
  }

  return {
    id: rec.id,
    mode: rec.mode,
    status: rec.status,
    subjectFilter: rec.subjectFilter,
    difficultyFilter: rec.difficultyFilter,
    categoryFilter: rec.categoryFilter,
    score: rec.score,
    total: rec.total,
    correctCount,
    incorrectCount,
    unansweredCount,
    percentage: rec.percentage,
    startedAt: rec.startedAt.toISOString(),
    submittedAt: rec.submittedAt ? rec.submittedAt.toISOString() : null,
    responses: reviews,
    ...(alreadySubmitted ? { alreadySubmitted: true } : {}),
  };
}

function toAdminDto(q: InternalInterviewQuestionRecord): AdminInterviewQuestionDto {
  const correctIdx = q.options.findIndex((o) => o.isCorrect);
  return {
    ...mapQuestionToPublicDto(q),
    status: q.status,
    sortOrder: q.sortOrder,
    quickCheckExplanation: q.quickCheckExplanation,
    quickCheckCorrectIndex: correctIdx >= 0 ? correctIdx : null,
    createdAt: q.createdAt.toISOString(),
    updatedAt: q.updatedAt.toISOString(),
  };
}

export function createPrismaInterviewRepository(
  prisma: PrismaClient
): InterviewRepository {
  return {
    async getHubSummary(userId) {
      const [rows, practicedCount] = await Promise.all([
        prisma.interviewQuestion.findMany({
          where: {
            status: "PUBLISHED",
            lesson: {
              deletedAt: null,
              status: "PUBLISHED",
              subject: { status: "PUBLISHED" },
            },
          },
          select: {
            category: true,
            quickCheckPrompt: true,
            subjectId: true,
            subject: {
              select: { slug: true, title: true, shortTitle: true, sortOrder: true },
            },
            _count: { select: { options: true } },
          },
        }),
        userId
          ? prisma.userInterviewPractice.count({
              where: {
                userId,
                question: {
                  status: "PUBLISHED",
                  lesson: {
                    deletedAt: null,
                    status: "PUBLISHED",
                    subject: { status: "PUBLISHED" },
                  },
                },
              },
            })
          : Promise.resolve(undefined),
      ]);

      const categoryMap = new Map<
        InterviewCategory,
        { total: number; qc: number }
      >([
        ["Conceptual", { total: 0, qc: 0 }],
        ["Scenario", { total: 0, qc: 0 }],
        ["Technical", { total: 0, qc: 0 }],
        ["Behavioral", { total: 0, qc: 0 }],
      ]);

      const subjectMap = new Map<
        string,
        {
          subjectId: string;
          slug: string;
          title: string;
          shortTitle: string;
          sortOrder: number;
          totalQuestions: number;
        }
      >();

      let totalQuickChecks = 0;

      for (const r of rows) {
        const hasQc = Boolean(r.quickCheckPrompt && r._count.options > 0);
        if (hasQc) totalQuickChecks += 1;

        const cEntry = categoryMap.get(r.category)!;
        cEntry.total += 1;
        if (hasQc) cEntry.qc += 1;

        const existingSub = subjectMap.get(r.subjectId);
        if (existingSub) {
          existingSub.totalQuestions += 1;
        } else {
          subjectMap.set(r.subjectId, {
            subjectId: r.subjectId,
            slug: r.subject.slug,
            title: r.subject.title,
            shortTitle: r.subject.shortTitle,
            sortOrder: r.subject.sortOrder,
            totalQuestions: 1,
          });
        }
      }

      const categories: InterviewCategoryCountDto[] = Array.from(
        categoryMap.entries()
      ).map(([category, counts]) => ({
        category,
        totalQuestions: counts.total,
        quickCheckCount: counts.qc,
      }));

      const subjects = Array.from(subjectMap.values())
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(({ subjectId, slug, title, shortTitle, totalQuestions }) => ({
          subjectId,
          slug,
          title,
          shortTitle,
          totalQuestions,
        }));

      return {
        totalQuestions: rows.length,
        totalQuickChecks,
        ...(practicedCount !== undefined ? { practicedCount } : {}),
        categories,
        subjects,
      };
    },

    async listPublicQuestions(query, userId) {
      let practicedSet = new Set<string>();
      if (userId) {
        const practicedRows = await prisma.userInterviewPractice.findMany({
          where: { userId },
          select: { questionId: true },
        });
        practicedSet = new Set(practicedRows.map((p) => p.questionId));
      }

      const practicedIdsArray = Array.from(practicedSet);
      const where: Prisma.InterviewQuestionWhereInput = {
        status: "PUBLISHED",
        lesson: {
          deletedAt: null,
          status: "PUBLISHED",
          subject: { status: "PUBLISHED" },
        },
        ...(query.subjectSlug ? { subject: { slug: query.subjectSlug } } : {}),
        ...(query.difficulty ? { difficulty: query.difficulty } : {}),
        ...(query.category ? { category: query.category } : {}),
        ...(query.hasQuickCheck === true
          ? {
              quickCheckPrompt: { not: null },
              options: { some: {} },
            }
          : query.hasQuickCheck === false
          ? { quickCheckPrompt: null }
          : {}),
        ...(userId && query.status === "practiced"
          ? { id: { in: practicedIdsArray } }
          : userId && query.status === "unpracticed"
          ? { id: { notIn: practicedIdsArray } }
          : {}),
        ...(query.search
          ? {
              OR: [
                { question: { contains: query.search, mode: "insensitive" } },
                {
                  sampleAnswer: { contains: query.search, mode: "insensitive" },
                },
                {
                  lesson: {
                    title: { contains: query.search, mode: "insensitive" },
                  },
                },
                {
                  subject: {
                    title: { contains: query.search, mode: "insensitive" },
                  },
                },
              ],
            }
          : {}),
      };

      const skip = (query.page - 1) * query.limit;
      const [rows, total] = await Promise.all([
        prisma.interviewQuestion.findMany({
          where,
          orderBy: [
            { subject: { sortOrder: "asc" } },
            { lesson: { sortOrder: "asc" } },
            { sortOrder: "asc" },
          ],
          skip,
          take: query.limit,
          select: INTERNAL_INTERVIEW_SELECT,
        }),
        prisma.interviewQuestion.count({ where }),
      ]);

      return {
        items: rows.map((row) =>
          mapQuestionToPublicDto(
            toInternalRecord(row),
            userId ? practicedSet.has(row.id) : undefined
          )
        ),
        total,
      };
    },

    async findInternalQuestionByIdOrSlug(idOrSlug) {
      const row = await prisma.interviewQuestion.findFirst({
        where: {
          OR: [{ id: idOrSlug }, { slug: idOrSlug }],
        },
        select: INTERNAL_INTERVIEW_SELECT,
      });
      return row ? toInternalRecord(row) : null;
    },

    async isQuestionPracticedByUser(userId, questionId) {
      const found = await prisma.userInterviewPractice.findUnique({
        where: { userId_questionId: { userId, questionId } },
        select: { id: true },
      });
      return Boolean(found);
    },

    async setQuestionPracticedTx({
      userId,
      questionId,
      practiced,
      timezone,
      now,
    }) {
      const activityDateStr = formatDateInTimezone(now, timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      return prisma.$transaction(async (tx) => {
        const existing = await tx.userInterviewPractice.findUnique({
          where: { userId_questionId: { userId, questionId } },
          select: { id: true },
        });

        if (practiced && !existing) {
          await tx.userInterviewPractice.create({
            data: { userId, questionId, practicedAt: now },
          });

          await tx.learningActivityEvent.create({
            data: {
              userId,
              type: "INTERVIEW_PRACTICED" as LearningActivityType,
              activityDate,
              metadata: { questionId },
            },
          });

          await tx.learningActivity.upsert({
            where: { userId_activityDate: { userId, activityDate } },
            create: {
              userId,
              activityDate,
              interviewsPracticed: 1,
            },
            update: {
              interviewsPracticed: { increment: 1 },
            },
          });
        } else if (!practiced && existing) {
          await tx.userInterviewPractice.delete({ where: { id: existing.id } });
        }

        const practicedCount = await tx.userInterviewPractice.count({
          where: { userId },
        });

        return { practiced, practicedCount };
      });
    },

    async findCandidateQuickCheckQuestions(filters) {
      const rows = await prisma.interviewQuestion.findMany({
        where: {
          status: "PUBLISHED",
          quickCheckPrompt: { not: null },
          options: { some: {} },
          lesson: {
            deletedAt: null,
            status: "PUBLISHED",
            subject: { status: "PUBLISHED" },
          },
          ...(filters.subjectSlug
            ? { subject: { slug: filters.subjectSlug } }
            : {}),
          ...(filters.difficulty ? { difficulty: filters.difficulty } : {}),
          ...(filters.category ? { category: filters.category } : {}),
          ...(filters.lessonId ? { lessonId: filters.lessonId } : {}),
          ...(filters.questionIds?.length
            ? {
                OR: [
                  { id: { in: filters.questionIds } },
                  { slug: { in: filters.questionIds } },
                ],
              }
            : {}),
        },
        orderBy: { sortOrder: "asc" },
        select: INTERNAL_INTERVIEW_SELECT,
      });

      return rows
        .map(toInternalRecord)
        .filter((q) => q.options.length >= 2);
    },

    async createAttempt(input) {
      const created = await prisma.interviewAttempt.create({
        data: {
          userId: input.userId,
          mode: input.mode,
          subjectFilter: input.subjectFilter,
          difficultyFilter: input.difficultyFilter,
          categoryFilter: input.categoryFilter,
          questionIds: input.questionIds as unknown as Prisma.InputJsonValue,
          status: "IN_PROGRESS",
          score: 0,
          total: input.total,
          percentage: 0,
          startedAt: input.now,
        },
      });

      const qRows = await prisma.interviewQuestion.findMany({
        where: { id: { in: input.questionIds } },
        select: INTERNAL_INTERVIEW_SELECT,
      });
      const qMap = new Map(qRows.map((r) => [r.id, toInternalRecord(r)]));
      const orderedQuestions = input.questionIds
        .map((id) => qMap.get(id))
        .filter((q): q is InternalInterviewQuestionRecord => Boolean(q));

      return {
        ...created,
        questionIds: input.questionIds,
        responses: [],
        questions: orderedQuestions,
      };
    },

    async findAttemptWithQuestionsById(attemptId) {
      const row = await prisma.interviewAttempt.findUnique({
        where: { id: attemptId },
        include: {
          responses: {
            select: {
              questionId: true,
              selectedOptionId: true,
              isCorrect: true,
            },
          },
        },
      });
      if (!row) return null;

      const qIds = Array.isArray(row.questionIds)
        ? (row.questionIds as string[])
        : row.responses.map((r) => r.questionId);

      const qRows = qIds.length
        ? await prisma.interviewQuestion.findMany({
            where: { id: { in: qIds } },
            select: INTERNAL_INTERVIEW_SELECT,
          })
        : [];
      const qMap = new Map(qRows.map((r) => [r.id, toInternalRecord(r)]));
      const orderedQuestions = qIds
        .map((id) => qMap.get(id))
        .filter((q): q is InternalInterviewQuestionRecord => Boolean(q));

      return {
        id: row.id,
        userId: row.userId,
        mode: row.mode,
        subjectFilter: row.subjectFilter,
        difficultyFilter: row.difficultyFilter,
        categoryFilter: row.categoryFilter,
        questionIds: qIds,
        status: row.status,
        score: row.score,
        total: row.total,
        percentage: row.percentage,
        startedAt: row.startedAt,
        submittedAt: row.submittedAt,
        responses: row.responses,
        questions: orderedQuestions,
      };
    },

    async saveAttemptResponsesTx({ attemptId, responses }) {
      return prisma.$transaction(async (tx) => {
        for (const resp of responses) {
          await tx.interviewResponse.upsert({
            where: {
              attemptId_questionId: {
                attemptId,
                questionId: resp.questionId,
              },
            },
            create: {
              attemptId,
              questionId: resp.questionId,
              selectedOptionId: resp.selectedOptionId,
              isCorrect: false, // Graded only upon final submit
            },
            update: {
              selectedOptionId: resp.selectedOptionId,
            },
          });
        }
        return { savedCount: responses.length };
      });
    },

    async submitAttemptTx(input) {
      const activityDateStr = formatDateInTimezone(input.now, input.timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      await prisma.$transaction(async (tx) => {
        const updatedCount = await tx.interviewAttempt.updateMany({
          where: {
            id: input.attemptId,
            userId: input.userId,
            status: "IN_PROGRESS",
          },
          data: {
            status: "SUBMITTED",
            score: input.score,
            total: input.total,
            percentage: input.percentage,
            submittedAt: input.now,
          },
        });

        if (updatedCount.count === 0) {
          return;
        }

        for (const resp of input.responses) {
          await tx.interviewResponse.upsert({
            where: {
              attemptId_questionId: {
                attemptId: input.attemptId,
                questionId: resp.questionId,
              },
            },
            create: {
              attemptId: input.attemptId,
              questionId: resp.questionId,
              selectedOptionId: resp.selectedOptionId,
              isCorrect: resp.isCorrect,
            },
            update: {
              selectedOptionId: resp.selectedOptionId,
              isCorrect: resp.isCorrect,
            },
          });
        }

        await tx.learningActivityEvent.create({
          data: {
            userId: input.userId,
            type: "INTERVIEW_SUBMITTED" as LearningActivityType,
            activityDate,
            metadata: {
              attemptId: input.attemptId,
              score: input.score,
              total: input.total,
              percentage: input.percentage,
            },
          },
        });

        await tx.learningActivity.upsert({
          where: { userId_activityDate: { userId: input.userId, activityDate } },
          create: {
            userId: input.userId,
            activityDate,
            interviewsPracticed: 1,
          },
          update: {
            interviewsPracticed: { increment: 1 },
          },
        });
      });

      const finalRec = await this.findAttemptWithQuestionsById(input.attemptId);
      return {
        alreadySubmitted: finalRec?.submittedAt?.getTime() !== input.now.getTime(),
        attempt: finalRec!,
      };
    },

    async listUserAttempts(userId, query) {
      const where: Prisma.InterviewAttemptWhereInput = {
        userId,
        ...(query.mode ? { mode: query.mode } : {}),
        ...(query.category ? { categoryFilter: query.category } : {}),
        ...(query.subjectSlug ? { subjectFilter: query.subjectSlug } : {}),
        ...(query.from || query.to
          ? {
              startedAt: {
                ...(query.from ? { gte: new Date(query.from) } : {}),
                ...(query.to ? { lte: new Date(query.to) } : {}),
              },
            }
          : {}),
      };

      const skip = (query.page - 1) * query.limit;
      const [rows, total] = await Promise.all([
        prisma.interviewAttempt.findMany({
          where,
          orderBy: [{ submittedAt: "desc" }, { startedAt: "desc" }],
          skip,
          take: query.limit,
          include: {
            responses: {
              select: {
                questionId: true,
                selectedOptionId: true,
                isCorrect: true,
              },
            },
          },
        }),
        prisma.interviewAttempt.count({ where }),
      ]);

      const allQIds = Array.from(
        new Set(
          rows.flatMap((r) =>
            Array.isArray(r.questionIds)
              ? (r.questionIds as string[])
              : r.responses.map((x) => x.questionId)
          )
        )
      );
      const qRows = allQIds.length
        ? await prisma.interviewQuestion.findMany({
            where: { id: { in: allQIds } },
            select: INTERNAL_INTERVIEW_SELECT,
          })
        : [];
      const qMap = new Map(qRows.map((r) => [r.id, toInternalRecord(r)]));

      const items = rows.map((row) => {
        const qIds = Array.isArray(row.questionIds)
          ? (row.questionIds as string[])
          : row.responses.map((x) => x.questionId);
        const questions = qIds
          .map((id) => qMap.get(id))
          .filter((q): q is InternalInterviewQuestionRecord => Boolean(q));

        return mapAttemptDetailFromRecord({
          id: row.id,
          userId: row.userId,
          mode: row.mode,
          subjectFilter: row.subjectFilter,
          difficultyFilter: row.difficultyFilter,
          categoryFilter: row.categoryFilter,
          questionIds: qIds,
          status: row.status,
          score: row.score,
          total: row.total,
          percentage: row.percentage,
          startedAt: row.startedAt,
          submittedAt: row.submittedAt,
          responses: row.responses,
          questions,
        });
      });

      return { items, total };
    },

    async listAdminQuestions(query) {
      const where: Prisma.InterviewQuestionWhereInput = {
        ...(query.status ? { status: query.status } : {}),
        ...(query.difficulty ? { difficulty: query.difficulty } : {}),
        ...(query.category ? { category: query.category } : {}),
        ...(query.subjectSlug ? { subject: { slug: query.subjectSlug } } : {}),
        ...(query.search
          ? {
              OR: [
                { question: { contains: query.search, mode: "insensitive" } },
                { slug: { contains: query.search, mode: "insensitive" } },
              ],
            }
          : {}),
      };

      const [rows, total] = await Promise.all([
        prisma.interviewQuestion.findMany({
          where,
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          skip: (query.page - 1) * query.limit,
          take: query.limit,
          select: INTERNAL_INTERVIEW_SELECT,
        }),
        prisma.interviewQuestion.count({ where }),
      ]);

      return {
        items: rows.map((r) => toAdminDto(toInternalRecord(r))),
        total,
      };
    },

    async findAdminQuestionById(id) {
      const row = await prisma.interviewQuestion.findUnique({
        where: { id },
        select: INTERNAL_INTERVIEW_SELECT,
      });
      return row ? toAdminDto(toInternalRecord(row)) : null;
    },

    async findAdminQuestionBySlug(slug) {
      const row = await prisma.interviewQuestion.findUnique({
        where: { slug },
        select: INTERNAL_INTERVIEW_SELECT,
      });
      return row ? toAdminDto(toInternalRecord(row)) : null;
    },

    async createAdminQuestion(data, actorUserId) {
      return prisma.$transaction(async (tx) => {
        const created = await tx.interviewQuestion.create({
          data: {
            slug: data.slug,
            subjectId: data.subjectId,
            lessonId: data.lessonId,
            question: data.question,
            difficulty: data.difficulty,
            category: data.category,
            whatInterviewerLooksFor: data.whatInterviewerLooksFor,
            sampleAnswer: data.sampleAnswer,
            keyPoints: data.keyPoints as unknown as Prisma.InputJsonValue,
            followUpTip: data.followUpTip ?? null,
            quickCheckPrompt: data.quickCheckPrompt ?? null,
            quickCheckExplanation: data.quickCheckExplanation ?? null,
            sortOrder: data.sortOrder,
            status: data.status,
            ...(data.options
              ? {
                  options: {
                    create: data.options.map((o, idx) => ({
                      label: o.label,
                      isCorrect: o.isCorrect,
                      sortOrder: o.sortOrder ?? idx + 1,
                    })),
                  },
                }
              : {}),
          },
          select: INTERNAL_INTERVIEW_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "INTERVIEW_CREATED",
            entityType: "InterviewQuestion",
            entityId: created.id,
          },
        });

        return toAdminDto(toInternalRecord(created));
      });
    },

    async updateAdminQuestion(id, data, actorUserId, auditAction) {
      return prisma.$transaction(async (tx) => {
        if (data.options) {
          await tx.interviewOption.deleteMany({ where: { questionId: id } });
        }

        const updated = await tx.interviewQuestion.update({
          where: { id },
          data: {
            ...(data.slug !== undefined ? { slug: data.slug } : {}),
            ...(data.subjectId !== undefined ? { subjectId: data.subjectId } : {}),
            ...(data.lessonId !== undefined ? { lessonId: data.lessonId } : {}),
            ...(data.question !== undefined ? { question: data.question } : {}),
            ...(data.difficulty !== undefined ? { difficulty: data.difficulty } : {}),
            ...(data.category !== undefined ? { category: data.category } : {}),
            ...(data.whatInterviewerLooksFor !== undefined
              ? { whatInterviewerLooksFor: data.whatInterviewerLooksFor }
              : {}),
            ...(data.sampleAnswer !== undefined
              ? { sampleAnswer: data.sampleAnswer }
              : {}),
            ...(data.keyPoints !== undefined
              ? { keyPoints: data.keyPoints as unknown as Prisma.InputJsonValue }
              : {}),
            ...(data.followUpTip !== undefined
              ? { followUpTip: data.followUpTip }
              : {}),
            ...(data.quickCheckPrompt !== undefined
              ? { quickCheckPrompt: data.quickCheckPrompt }
              : {}),
            ...(data.quickCheckExplanation !== undefined
              ? { quickCheckExplanation: data.quickCheckExplanation }
              : {}),
            ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
            ...(data.status !== undefined ? { status: data.status } : {}),
            ...(data.options
              ? {
                  options: {
                    create: data.options.map((o, idx) => ({
                      label: o.label,
                      isCorrect: o.isCorrect,
                      sortOrder: o.sortOrder ?? idx + 1,
                    })),
                  },
                }
              : {}),
          },
          select: INTERNAL_INTERVIEW_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: auditAction,
            entityType: "InterviewQuestion",
            entityId: id,
          },
        });

        return toAdminDto(toInternalRecord(updated));
      });
    },

    async deleteAdminQuestion(id, actorUserId) {
      await prisma.$transaction([
        prisma.interviewQuestion.delete({ where: { id } }),
        prisma.auditLog.create({
          data: {
            actorUserId,
            action: "INTERVIEW_DELETED",
            entityType: "InterviewQuestion",
            entityId: id,
          },
        }),
      ]);
    },
  };
}
