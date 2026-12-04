import type {
  AttemptStatus,
  ContentStatus,
  DataSource,
  LearningActivityType,
  Prisma,
  PrismaClient,
} from "@prisma/client";
import type {
  AdminQuizDto,
  QuizAttemptDetailDto,
  QuizAttemptSummaryDto,
  QuizDetailPublicDto,
  QuizQuestionPublicDto,
  QuizResponseReviewDto,
  QuizSummaryDto,
} from "@/types/assessment";
import {
  formatDateInTimezone,
  parseIsoDateToUtcMidnight,
} from "@/services/streakCalculator";

export interface QuizQueryInput {
  search?: string;
  subjectSlug?: string;
  lessonId?: string;
  page: number;
  limit: number;
  sort: "order" | "title" | "createdAt";
  order: "asc" | "desc";
}

export interface QuizAttemptHistoryQueryInput {
  quizId?: string;
  subjectSlug?: string;
  passed?: boolean;
  page: number;
  limit: number;
}

export interface InternalQuizQuestion {
  id: string;
  sourceId: string;
  prompt: string;
  explanation: string;
  points: number;
  sortOrder: number;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    sortOrder: number;
  }[];
}

export interface InternalQuizRecord {
  id: string;
  lessonId: string;
  lessonSlug: string;
  lessonTitle: string;
  lessonStatus: ContentStatus;
  lessonDeletedAt: Date | null;
  subjectSlug: string;
  subjectTitle: string;
  subjectShortTitle: string;
  subjectAccentColor: string;
  subjectStatus: ContentStatus;
  title: string;
  description: string | null;
  instructions: string | null;
  passingScorePct: number;
  maxAttempts: number | null;
  timeLimitSeconds: number | null;
  status: ContentStatus;
  questions: InternalQuizQuestion[];
}

export interface InternalQuizAttemptRecord {
  id: string;
  userId: string;
  quizId: string;
  attemptNumber: number;
  status: AttemptStatus;
  score: number;
  maxScore: number;
  total: number;
  percentage: number;
  passed: boolean;
  source: DataSource;
  startedAt: Date;
  expiresAt: Date | null;
  submittedAt: Date | null;
  quiz: InternalQuizRecord;
  responses: {
    questionId: string;
    selectedOptionId: string | null;
    isCorrect: boolean;
  }[];
}

export interface AdminQuizCreateData {
  lessonId: string;
  title: string;
  description?: string | null;
  instructions?: string | null;
  passingScorePct: number;
  maxAttempts?: number | null;
  timeLimitSeconds?: number | null;
  status: ContentStatus;
  questions: {
    sourceId: string;
    prompt: string;
    explanation: string;
    points: number;
    sortOrder?: number;
    options: {
      label: string;
      isCorrect: boolean;
      sortOrder?: number;
    }[];
  }[];
}

export type AdminQuizUpdateData = Partial<Omit<AdminQuizCreateData, "lessonId">>;

export interface QuizRepository {
  findPublicQuizzes(
    query: QuizQueryInput,
    userId?: string
  ): Promise<{ items: QuizSummaryDto[]; total: number }>;
  findPublicQuizById(
    quizId: string,
    userId?: string
  ): Promise<QuizDetailPublicDto | null>;
  findInternalQuizById(quizId: string): Promise<InternalQuizRecord | null>;

  findActiveAttempt(
    userId: string,
    quizId: string
  ): Promise<InternalQuizAttemptRecord | null>;
  countUserAttemptsForQuiz(userId: string, quizId: string): Promise<number>;
  createAttempt(input: {
    userId: string;
    quizId: string;
    attemptNumber: number;
    maxScore: number;
    totalQuestions: number;
    now: Date;
    expiresAt: Date | null;
  }): Promise<InternalQuizAttemptRecord>;
  markAttemptExpired(attemptId: string): Promise<void>;
  findAttemptWithQuizById(
    attemptId: string
  ): Promise<InternalQuizAttemptRecord | null>;
  submitAttemptTx(input: {
    attemptId: string;
    userId: string;
    quizId: string;
    timezone: string;
    now: Date;
    score: number;
    maxScore: number;
    totalQuestions: number;
    percentage: number;
    passed: boolean;
    responses: {
      questionId: string;
      selectedOptionId: string | null;
      isCorrect: boolean;
    }[];
  }): Promise<{
    alreadySubmitted: boolean;
    attempt: InternalQuizAttemptRecord;
  }>;

  listUserAttempts(
    userId: string,
    query: QuizAttemptHistoryQueryInput
  ): Promise<{ items: QuizAttemptSummaryDto[]; total: number }>;

  // Admin & Content Editor CMS methods
  listAdminQuizzes(query: QuizQueryInput & { status?: ContentStatus }): Promise<{
    items: AdminQuizDto[];
    total: number;
  }>;
  findAdminQuizById(id: string): Promise<AdminQuizDto | null>;
  createAdminQuiz(
    data: AdminQuizCreateData,
    actorUserId: string
  ): Promise<AdminQuizDto>;
  updateAdminQuiz(
    id: string,
    data: AdminQuizUpdateData,
    actorUserId: string,
    auditAction: string
  ): Promise<AdminQuizDto>;
  deleteAdminQuiz(id: string, actorUserId: string): Promise<void>;
}

const INTERNAL_QUIZ_SELECT = {
  id: true,
  lessonId: true,
  title: true,
  description: true,
  instructions: true,
  passingScorePct: true,
  maxAttempts: true,
  timeLimitSeconds: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  lesson: {
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      deletedAt: true,
      subject: {
        select: {
          slug: true,
          title: true,
          shortTitle: true,
          accentColor: true,
          status: true,
        },
      },
    },
  },
  questions: {
    orderBy: { sortOrder: "asc" as const },
    select: {
      id: true,
      sourceId: true,
      prompt: true,
      explanation: true,
      points: true,
      sortOrder: true,
      options: {
        orderBy: { sortOrder: "asc" as const },
        select: {
          id: true,
          label: true,
          isCorrect: true,
          sortOrder: true,
        },
      },
    },
  },
} satisfies Prisma.QuizSelect;

type InternalQuizRow = Prisma.QuizGetPayload<{
  select: typeof INTERNAL_QUIZ_SELECT;
}>;

function toInternalQuiz(row: InternalQuizRow): InternalQuizRecord {
  return {
    id: row.id,
    lessonId: row.lessonId,
    lessonSlug: row.lesson.slug,
    lessonTitle: row.lesson.title,
    lessonStatus: row.lesson.status,
    lessonDeletedAt: row.lesson.deletedAt,
    subjectSlug: row.lesson.subject.slug,
    subjectTitle: row.lesson.subject.title,
    subjectShortTitle: row.lesson.subject.shortTitle,
    subjectAccentColor: row.lesson.subject.accentColor,
    subjectStatus: row.lesson.subject.status,
    title: row.title,
    description: row.description,
    instructions: row.instructions,
    passingScorePct: row.passingScorePct,
    maxAttempts: row.maxAttempts,
    timeLimitSeconds: row.timeLimitSeconds,
    status: row.status,
    questions: row.questions,
  };
}

export function mapQuizPublicQuestions(
  questions: InternalQuizQuestion[]
): QuizQuestionPublicDto[] {
  return questions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    points: q.points,
    sortOrder: q.sortOrder,
    options: q.options.map((o) => ({
      id: o.id,
      label: o.label,
      sortOrder: o.sortOrder,
    })),
  }));
}

export function mapAttemptDetailFromRecord(
  rec: InternalQuizAttemptRecord,
  alreadySubmitted = false
): QuizAttemptDetailDto {
  const responseByQid = new Map(
    rec.responses.map((r) => [r.questionId, r])
  );

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const canRevealAnswers = rec.status === "SUBMITTED";
  const detailedResponses: QuizResponseReviewDto[] = [];

  for (const q of rec.quiz.questions) {
    const picked = responseByQid.get(q.id);
    const selectedOptionId = picked?.selectedOptionId ?? null;
    const isUnanswered = selectedOptionId === null;
    const isCorrect = picked?.isCorrect ?? false;

    if (isUnanswered) unansweredCount += 1;
    else if (isCorrect) correctCount += 1;
    else incorrectCount += 1;

    if (canRevealAnswers) {
      const selectedOpt = selectedOptionId
        ? q.options.find((o) => o.id === selectedOptionId)
        : undefined;
      const correctOpt = q.options.find((o) => o.isCorrect);

      detailedResponses.push({
        questionId: q.id,
        prompt: q.prompt,
        points: q.points,
        earnedPoints: isCorrect ? q.points : 0,
        selectedOptionId,
        selectedOptionLabel: selectedOpt?.label ?? null,
        correctOptionId: correctOpt?.id ?? null,
        correctOptionLabel: correctOpt?.label ?? null,
        isCorrect,
        isUnanswered,
        explanation: q.explanation,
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
    quizId: rec.quizId,
    quizTitle: rec.quiz.title,
    lessonId: rec.quiz.lessonId,
    lessonSlug: rec.quiz.lessonSlug,
    lessonTitle: rec.quiz.lessonTitle,
    subjectSlug: rec.quiz.subjectSlug,
    subjectTitle: rec.quiz.subjectTitle,
    attemptNumber: rec.attemptNumber,
    status: rec.status,
    score: rec.score,
    maxScore: rec.maxScore,
    totalQuestions: rec.quiz.questions.length,
    correctCount,
    incorrectCount,
    unansweredCount,
    percentage: rec.percentage,
    passed: rec.passed,
    passingScorePct: rec.quiz.passingScorePct,
    source: rec.source,
    startedAt: rec.startedAt.toISOString(),
    expiresAt: rec.expiresAt ? rec.expiresAt.toISOString() : null,
    submittedAt: rec.submittedAt ? rec.submittedAt.toISOString() : null,
    responses: detailedResponses,
    ...(alreadySubmitted ? { alreadySubmitted: true } : {}),
  };
}

function toAdminQuizDto(row: InternalQuizRow): AdminQuizDto {
  const maxScore = row.questions.reduce((acc, q) => acc + q.points, 0);
  return {
    id: row.id,
    lessonId: row.lessonId,
    lessonSlug: row.lesson.slug,
    lessonTitle: row.lesson.title,
    subjectSlug: row.lesson.subject.slug,
    subjectTitle: row.lesson.subject.title,
    subjectShortTitle: row.lesson.subject.shortTitle,
    subjectAccentColor: row.lesson.subject.accentColor,
    title: row.title,
    description: row.description,
    instructions: row.instructions,
    passingScorePct: row.passingScorePct,
    maxAttempts: row.maxAttempts,
    timeLimitSeconds: row.timeLimitSeconds,
    status: row.status,
    questionCount: row.questions.length,
    maxScore,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    questions: row.questions,
  };
}

export function createPrismaQuizRepository(
  prisma: PrismaClient
): QuizRepository {
  return {
    async findPublicQuizzes(query, userId) {
      const where: Prisma.QuizWhereInput = {
        status: "PUBLISHED",
        lesson: {
          deletedAt: null,
          status: "PUBLISHED",
          subject: { status: "PUBLISHED" },
          ...(query.subjectSlug
            ? { subject: { slug: query.subjectSlug, status: "PUBLISHED" } }
            : {}),
        },
        ...(query.lessonId ? { lessonId: query.lessonId } : {}),
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: "insensitive" } },
                {
                  lesson: {
                    title: { contains: query.search, mode: "insensitive" },
                  },
                },
              ],
            }
          : {}),
      };

      const orderBy: Prisma.QuizOrderByWithRelationInput =
        query.sort === "title"
          ? { title: query.order }
          : query.sort === "createdAt"
          ? { createdAt: query.order }
          : { lesson: { sortOrder: query.order } };

      const skip = (query.page - 1) * query.limit;
      const [rows, total] = await Promise.all([
        prisma.quiz.findMany({
          where,
          orderBy,
          skip,
          take: query.limit,
          select: INTERNAL_QUIZ_SELECT,
        }),
        prisma.quiz.count({ where }),
      ]);

      const bestByQuizId = new Map<
        string,
        {
          id: string;
          score: number;
          maxScore: number;
          percentage: number;
          passed: boolean;
          submittedAt: string | null;
        }
      >();
      const attemptCountByQuizId = new Map<string, number>();

      if (userId && rows.length > 0) {
        const quizIds = rows.map((r) => r.id);
        const attempts = await prisma.quizAttempt.findMany({
          where: { userId, quizId: { in: quizIds }, status: "SUBMITTED" },
          orderBy: [{ score: "desc" }, { submittedAt: "desc" }],
          select: {
            id: true,
            quizId: true,
            score: true,
            maxScore: true,
            total: true,
            percentage: true,
            passed: true,
            submittedAt: true,
          },
        });
        for (const a of attempts) {
          attemptCountByQuizId.set(
            a.quizId,
            (attemptCountByQuizId.get(a.quizId) ?? 0) + 1
          );
          if (!bestByQuizId.has(a.quizId)) {
            bestByQuizId.set(a.quizId, {
              id: a.id,
              score: a.score,
              maxScore: a.maxScore || a.total,
              percentage: a.percentage,
              passed: a.passed,
              submittedAt: a.submittedAt ? a.submittedAt.toISOString() : null,
            });
          }
        }
      }

      const items: QuizSummaryDto[] = rows.map((r) => {
        const maxScore = r.questions.reduce((acc, q) => acc + q.points, 0);
        return {
          id: r.id,
          lessonId: r.lessonId,
          lessonSlug: r.lesson.slug,
          lessonTitle: r.lesson.title,
          subjectSlug: r.lesson.subject.slug,
          subjectTitle: r.lesson.subject.title,
          subjectShortTitle: r.lesson.subject.shortTitle,
          subjectAccentColor: r.lesson.subject.accentColor,
          title: r.title,
          description: r.description,
          passingScorePct: r.passingScorePct,
          maxAttempts: r.maxAttempts,
          timeLimitSeconds: r.timeLimitSeconds,
          status: r.status,
          questionCount: r.questions.length,
          maxScore,
          ...(userId
            ? {
                bestAttempt: bestByQuizId.get(r.id) ?? null,
                attemptsUsed: attemptCountByQuizId.get(r.id) ?? 0,
              }
            : {}),
        };
      });

      return { items, total };
    },

    async findPublicQuizById(quizId, userId) {
      const row = await prisma.quiz.findFirst({
        where: {
          id: quizId,
          status: "PUBLISHED",
          lesson: {
            deletedAt: null,
            status: "PUBLISHED",
            subject: { status: "PUBLISHED" },
          },
        },
        select: INTERNAL_QUIZ_SELECT,
      });
      if (!row) return null;

      const internal = toInternalQuiz(row);
      const maxScore = internal.questions.reduce((acc, q) => acc + q.points, 0);

      let bestAttempt: QuizSummaryDto["bestAttempt"] = null;
      let attemptsUsed = 0;
      let activeAttemptId: string | null = null;

      if (userId) {
        const [submitted, active] = await Promise.all([
          prisma.quizAttempt.findMany({
            where: { userId, quizId: row.id, status: "SUBMITTED" },
            orderBy: [{ score: "desc" }, { submittedAt: "desc" }],
            select: {
              id: true,
              score: true,
              maxScore: true,
              total: true,
              percentage: true,
              passed: true,
              submittedAt: true,
            },
          }),
          prisma.quizAttempt.findFirst({
            where: { userId, quizId: row.id, status: "IN_PROGRESS" },
            orderBy: { startedAt: "desc" },
            select: { id: true },
          }),
        ]);
        attemptsUsed = submitted.length;
        if (submitted[0]) {
          bestAttempt = {
            id: submitted[0].id,
            score: submitted[0].score,
            maxScore: submitted[0].maxScore || submitted[0].total,
            percentage: submitted[0].percentage,
            passed: submitted[0].passed,
            submittedAt: submitted[0].submittedAt
              ? submitted[0].submittedAt.toISOString()
              : null,
          };
        }
        activeAttemptId = active?.id ?? null;
      }

      return {
        id: row.id,
        lessonId: row.lessonId,
        lessonSlug: row.lesson.slug,
        lessonTitle: row.lesson.title,
        subjectSlug: row.lesson.subject.slug,
        subjectTitle: row.lesson.subject.title,
        subjectShortTitle: row.lesson.subject.shortTitle,
        subjectAccentColor: row.lesson.subject.accentColor,
        title: row.title,
        description: row.description,
        instructions: row.instructions,
        passingScorePct: row.passingScorePct,
        maxAttempts: row.maxAttempts,
        timeLimitSeconds: row.timeLimitSeconds,
        status: row.status,
        questionCount: internal.questions.length,
        maxScore,
        questions: mapQuizPublicQuestions(internal.questions),
        ...(userId
          ? {
              bestAttempt,
              attemptsUsed,
              activeAttemptId,
            }
          : {}),
      };
    },

    async findInternalQuizById(quizId) {
      const row = await prisma.quiz.findUnique({
        where: { id: quizId },
        select: INTERNAL_QUIZ_SELECT,
      });
      return row ? toInternalQuiz(row) : null;
    },

    async findActiveAttempt(userId, quizId) {
      const row = await prisma.quizAttempt.findFirst({
        where: { userId, quizId, status: "IN_PROGRESS" },
        orderBy: { startedAt: "desc" },
        include: {
          quiz: { select: INTERNAL_QUIZ_SELECT },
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
      return {
        ...row,
        quiz: toInternalQuiz(row.quiz),
      };
    },

    async countUserAttemptsForQuiz(userId, quizId) {
      return prisma.quizAttempt.count({
        where: {
          userId,
          quizId,
          status: { in: ["SUBMITTED", "EXPIRED"] },
        },
      });
    },

    async createAttempt(input) {
      const created = await prisma.quizAttempt.create({
        data: {
          userId: input.userId,
          quizId: input.quizId,
          attemptNumber: input.attemptNumber,
          status: "IN_PROGRESS",
          score: 0,
          maxScore: input.maxScore,
          total: input.totalQuestions,
          percentage: 0,
          passed: false,
          source: "WEB",
          startedAt: input.now,
          expiresAt: input.expiresAt,
        },
        include: {
          quiz: { select: INTERNAL_QUIZ_SELECT },
          responses: {
            select: {
              questionId: true,
              selectedOptionId: true,
              isCorrect: true,
            },
          },
        },
      });

      return {
        ...created,
        quiz: toInternalQuiz(created.quiz),
      };
    },

    async markAttemptExpired(attemptId) {
      await prisma.quizAttempt.updateMany({
        where: { id: attemptId, status: "IN_PROGRESS" },
        data: { status: "EXPIRED" },
      });
    },

    async findAttemptWithQuizById(attemptId) {
      const row = await prisma.quizAttempt.findUnique({
        where: { id: attemptId },
        include: {
          quiz: { select: INTERNAL_QUIZ_SELECT },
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
      return {
        ...row,
        quiz: toInternalQuiz(row.quiz),
      };
    },

    async submitAttemptTx(input) {
      const activityDateStr = formatDateInTimezone(input.now, input.timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      return prisma.$transaction(async (tx) => {
        const updatedCount = await tx.quizAttempt.updateMany({
          where: {
            id: input.attemptId,
            userId: input.userId,
            status: "IN_PROGRESS",
          },
          data: {
            status: "SUBMITTED",
            score: input.score,
            maxScore: input.maxScore,
            total: input.totalQuestions,
            percentage: input.percentage,
            passed: input.passed,
            submittedAt: input.now,
          },
        });

        if (updatedCount.count === 0) {
          const current = await tx.quizAttempt.findUniqueOrThrow({
            where: { id: input.attemptId },
            include: {
              quiz: { select: INTERNAL_QUIZ_SELECT },
              responses: {
                select: {
                  questionId: true,
                  selectedOptionId: true,
                  isCorrect: true,
                },
              },
            },
          });
          return {
            alreadySubmitted: true,
            attempt: {
              ...current,
              quiz: toInternalQuiz(current.quiz),
            },
          };
        }

        for (const resp of input.responses) {
          await tx.quizResponse.upsert({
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
            type: "QUIZ_SUBMITTED" as LearningActivityType,
            activityDate,
            metadata: {
              quizId: input.quizId,
              score: input.score,
              maxScore: input.maxScore,
              percentage: input.percentage,
              passed: input.passed,
            },
          },
        });

        await tx.learningActivity.upsert({
          where: {
            userId_activityDate: {
              userId: input.userId,
              activityDate,
            },
          },
          create: {
            userId: input.userId,
            activityDate,
            quizzesSubmitted: 1,
          },
          update: {
            quizzesSubmitted: { increment: 1 },
          },
        });

        const finalAttempt = await tx.quizAttempt.findUniqueOrThrow({
          where: { id: input.attemptId },
          include: {
            quiz: { select: INTERNAL_QUIZ_SELECT },
            responses: {
              select: {
                questionId: true,
                selectedOptionId: true,
                isCorrect: true,
              },
            },
          },
        });

        return {
          alreadySubmitted: false,
          attempt: {
            ...finalAttempt,
            quiz: toInternalQuiz(finalAttempt.quiz),
          },
        };
      });
    },

    async listUserAttempts(userId, query) {
      const where: Prisma.QuizAttemptWhereInput = {
        userId,
        status: { in: ["SUBMITTED", "EXPIRED"] },
        ...(query.quizId ? { quizId: query.quizId } : {}),
        ...(query.passed !== undefined ? { passed: query.passed } : {}),
        ...(query.subjectSlug
          ? {
              quiz: {
                lesson: { subject: { slug: query.subjectSlug } },
              },
            }
          : {}),
      };

      const skip = (query.page - 1) * query.limit;
      const [rows, total] = await Promise.all([
        prisma.quizAttempt.findMany({
          where,
          orderBy: [{ submittedAt: "desc" }, { startedAt: "desc" }],
          skip,
          take: query.limit,
          include: {
            quiz: { select: INTERNAL_QUIZ_SELECT },
            responses: {
              select: {
                questionId: true,
                selectedOptionId: true,
                isCorrect: true,
              },
            },
          },
        }),
        prisma.quizAttempt.count({ where }),
      ]);

      return {
        items: rows.map((row) => {
          const detail = mapAttemptDetailFromRecord({
            ...row,
            quiz: toInternalQuiz(row.quiz),
          });
          return {
            id: detail.id,
            quizId: detail.quizId,
            quizTitle: detail.quizTitle,
            lessonId: detail.lessonId,
            lessonSlug: detail.lessonSlug,
            lessonTitle: detail.lessonTitle,
            subjectSlug: detail.subjectSlug,
            subjectTitle: detail.subjectTitle,
            attemptNumber: detail.attemptNumber,
            status: detail.status,
            score: detail.score,
            maxScore: detail.maxScore,
            totalQuestions: detail.totalQuestions,
            correctCount: detail.correctCount,
            incorrectCount: detail.incorrectCount,
            unansweredCount: detail.unansweredCount,
            percentage: detail.percentage,
            passed: detail.passed,
            passingScorePct: detail.passingScorePct,
            source: detail.source,
            startedAt: detail.startedAt,
            expiresAt: detail.expiresAt,
            submittedAt: detail.submittedAt,
          };
        }),
        total,
      };
    },

    async listAdminQuizzes(query) {
      const where: Prisma.QuizWhereInput = {
        ...(query.status ? { status: query.status } : {}),
        ...(query.lessonId ? { lessonId: query.lessonId } : {}),
        ...(query.subjectSlug
          ? { lesson: { subject: { slug: query.subjectSlug } } }
          : {}),
        ...(query.search
          ? { title: { contains: query.search, mode: "insensitive" } }
          : {}),
      };
      const skip = (query.page - 1) * query.limit;
      const [rows, total] = await Promise.all([
        prisma.quiz.findMany({
          where,
          orderBy: { updatedAt: "desc" },
          skip,
          take: query.limit,
          select: INTERNAL_QUIZ_SELECT,
        }),
        prisma.quiz.count({ where }),
      ]);
      return { items: rows.map(toAdminQuizDto), total };
    },

    async findAdminQuizById(id) {
      const row = await prisma.quiz.findUnique({
        where: { id },
        select: INTERNAL_QUIZ_SELECT,
      });
      return row ? toAdminQuizDto(row) : null;
    },

    async createAdminQuiz(data, actorUserId) {
      return prisma.$transaction(async (tx) => {
        const created = await tx.quiz.create({
          data: {
            lessonId: data.lessonId,
            title: data.title,
            description: data.description ?? null,
            instructions: data.instructions ?? null,
            passingScorePct: data.passingScorePct,
            maxAttempts: data.maxAttempts ?? null,
            timeLimitSeconds: data.timeLimitSeconds ?? null,
            status: data.status,
            questions: {
              create: data.questions.map((q, qIdx) => ({
                sourceId: q.sourceId,
                prompt: q.prompt,
                explanation: q.explanation,
                points: q.points,
                sortOrder: q.sortOrder ?? qIdx + 1,
                options: {
                  create: q.options.map((o, oIdx) => ({
                    label: o.label,
                    isCorrect: o.isCorrect,
                    sortOrder: o.sortOrder ?? oIdx + 1,
                  })),
                },
              })),
            },
          },
          select: INTERNAL_QUIZ_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "QUIZ_CREATED",
            entityType: "Quiz",
            entityId: created.id,
          },
        });

        return toAdminQuizDto(created);
      });
    },

    async updateAdminQuiz(id, data, actorUserId, auditAction) {
      return prisma.$transaction(async (tx) => {
        if (data.questions) {
          await tx.quizQuestion.deleteMany({ where: { quizId: id } });
        }

        const updated = await tx.quiz.update({
          where: { id },
          data: {
            ...(data.title !== undefined ? { title: data.title } : {}),
            ...(data.description !== undefined
              ? { description: data.description }
              : {}),
            ...(data.instructions !== undefined
              ? { instructions: data.instructions }
              : {}),
            ...(data.passingScorePct !== undefined
              ? { passingScorePct: data.passingScorePct }
              : {}),
            ...(data.maxAttempts !== undefined
              ? { maxAttempts: data.maxAttempts }
              : {}),
            ...(data.timeLimitSeconds !== undefined
              ? { timeLimitSeconds: data.timeLimitSeconds }
              : {}),
            ...(data.status !== undefined ? { status: data.status } : {}),
            ...(data.questions
              ? {
                  questions: {
                    create: data.questions.map((q, qIdx) => ({
                      sourceId: q.sourceId,
                      prompt: q.prompt,
                      explanation: q.explanation,
                      points: q.points,
                      sortOrder: q.sortOrder ?? qIdx + 1,
                      options: {
                        create: q.options.map((o, oIdx) => ({
                          label: o.label,
                          isCorrect: o.isCorrect,
                          sortOrder: o.sortOrder ?? oIdx + 1,
                        })),
                      },
                    })),
                  },
                }
              : {}),
          },
          select: INTERNAL_QUIZ_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: auditAction,
            entityType: "Quiz",
            entityId: id,
          },
        });

        return toAdminQuizDto(updated);
      });
    },

    async deleteAdminQuiz(id, actorUserId) {
      await prisma.$transaction([
        prisma.quiz.delete({ where: { id } }),
        prisma.auditLog.create({
          data: {
            actorUserId,
            action: "QUIZ_DELETED",
            entityType: "Quiz",
            entityId: id,
          },
        }),
      ]);
    },
  };
}
