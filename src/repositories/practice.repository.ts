import type {
  ContentStatus,
  DifficultyLevel,
  LearningActivityType,
  PracticeEvaluationType,
  PracticeSubmissionStatus,
  PracticeTrack,
  Prisma,
  PrismaClient,
} from "@prisma/client";
import type {
  AdminPracticeChallengeDto,
  PracticeChallengePublicDto,
  PracticeSampleTableDto,
  PracticeSubmissionDto,
} from "@/types/assessment";
import {
  formatDateInTimezone,
  parseIsoDateToUtcMidnight,
} from "@/services/streakCalculator";

export const TRACK_LABELS: Record<PracticeTrack, string> = {
  EXCEL: "Excel",
  SQL: "SQL",
  PYTHON: "Python",
  STATISTICS: "Statistics",
  POWER_BI: "Power BI",
  DAX: "DAX",
};

export interface PracticeListQueryInput {
  search?: string;
  track?: PracticeTrack;
  level?: DifficultyLevel;
  page: number;
  limit: number;
  sort: "order" | "title" | "level" | "createdAt";
  order: "asc" | "desc";
}

export interface PracticeSubmissionHistoryQueryInput {
  challengeId?: string;
  track?: PracticeTrack;
  isCorrect?: boolean;
  page: number;
  limit: number;
}

export interface InternalPracticeChallengeRecord {
  id: string;
  slug: string;
  track: PracticeTrack;
  level: DifficultyLevel;
  title: string;
  scenario: string;
  sampleTable: PracticeSampleTableDto | null;
  prompt: string;
  evaluationType: PracticeEvaluationType;
  acceptedAnswers: string[];
  placeholder: string;
  hint: string;
  solutionCode: string;
  explanation: string;
  maxAttempts: number | null;
  status: ContentStatus;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminPracticeCreateData {
  slug: string;
  track: PracticeTrack;
  level: DifficultyLevel;
  title: string;
  scenario: string;
  sampleTable?: PracticeSampleTableDto | null;
  prompt: string;
  evaluationType: PracticeEvaluationType;
  acceptedAnswers: string[];
  placeholder: string;
  hint: string;
  solutionCode: string;
  explanation: string;
  maxAttempts?: number | null;
  sortOrder: number;
  status: ContentStatus;
}

export type AdminPracticeUpdateData = Partial<AdminPracticeCreateData>;

export interface PracticeRepository {
  findPublicChallenges(
    query: PracticeListQueryInput,
    userId?: string
  ): Promise<{ items: PracticeChallengePublicDto[]; total: number }>;
  findInternalChallengeByIdOrSlug(
    idOrSlug: string
  ): Promise<InternalPracticeChallengeRecord | null>;
  getUserChallengeSummary(
    userId: string,
    challengeId: string
  ): Promise<{ solved: boolean; attemptsCount: number }>;

  createSubmissionTx(input: {
    userId: string;
    challenge: InternalPracticeChallengeRecord;
    attemptNumber: number;
    submittedAnswer: string;
    isCorrect: boolean;
    evaluationStatus: PracticeSubmissionStatus;
    score: number;
    feedback: string;
    usedHint: boolean;
    timezone: string;
    now: Date;
    shouldRecordActivity: boolean;
  }): Promise<PracticeSubmissionDto>;

  listUserSubmissions(
    userId: string,
    query: PracticeSubmissionHistoryQueryInput
  ): Promise<{ items: PracticeSubmissionDto[]; total: number }>;
  findSubmissionById(
    submissionId: string
  ): Promise<{
    submission: PracticeSubmissionDto;
    userId: string;
  } | null>;

  // Admin & Content Editor methods
  listAdminChallenges(
    query: PracticeListQueryInput & { status?: ContentStatus }
  ): Promise<{ items: AdminPracticeChallengeDto[]; total: number }>;
  findAdminChallengeById(
    id: string
  ): Promise<AdminPracticeChallengeDto | null>;
  findAdminChallengeBySlug(
    slug: string
  ): Promise<AdminPracticeChallengeDto | null>;
  createAdminChallenge(
    data: AdminPracticeCreateData,
    actorUserId: string
  ): Promise<AdminPracticeChallengeDto>;
  updateAdminChallenge(
    id: string,
    data: AdminPracticeUpdateData,
    actorUserId: string,
    auditAction: string
  ): Promise<AdminPracticeChallengeDto>;
  deleteAdminChallenge(id: string, actorUserId: string): Promise<void>;
}

function mapInternal(row: {
  id: string;
  slug: string;
  track: PracticeTrack;
  level: DifficultyLevel;
  title: string;
  scenario: string;
  sampleTable: Prisma.JsonValue | null;
  prompt: string;
  evaluationType: PracticeEvaluationType;
  acceptedAnswers: Prisma.JsonValue;
  placeholder: string;
  hint: string;
  solutionCode: string;
  explanation: string;
  maxAttempts: number | null;
  status: ContentStatus;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}): InternalPracticeChallengeRecord {
  return {
    id: row.id,
    slug: row.slug,
    track: row.track,
    level: row.level,
    title: row.title,
    scenario: row.scenario,
    sampleTable: row.sampleTable as PracticeSampleTableDto | null,
    prompt: row.prompt,
    evaluationType: row.evaluationType,
    acceptedAnswers: Array.isArray(row.acceptedAnswers)
      ? (row.acceptedAnswers as string[])
      : [],
    placeholder: row.placeholder,
    hint: row.hint,
    solutionCode: row.solutionCode,
    explanation: row.explanation,
    maxAttempts: row.maxAttempts,
    status: row.status,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function mapChallengeToPublicDto(
  c: InternalPracticeChallengeRecord,
  options?: {
    solvedByCurrentUser?: boolean;
    attemptsCount?: number;
    includeSolution?: boolean;
  }
): PracticeChallengePublicDto {
  const solved = options?.solvedByCurrentUser ?? false;
  const includeSolution = options?.includeSolution ?? solved;
  return {
    id: c.id,
    slug: c.slug,
    track: c.track,
    trackLabel: TRACK_LABELS[c.track],
    level: c.level,
    title: c.title,
    scenario: c.scenario,
    sampleTable: c.sampleTable,
    prompt: c.prompt,
    evaluationType: c.evaluationType,
    placeholder: c.placeholder,
    hint: c.hint,
    maxAttempts: c.maxAttempts,
    status: c.status,
    sortOrder: c.sortOrder,
    ...(options?.solvedByCurrentUser !== undefined
      ? { solvedByCurrentUser: solved }
      : {}),
    ...(options?.attemptsCount !== undefined
      ? { attemptsCount: options.attemptsCount }
      : {}),
    ...(includeSolution
      ? { solutionCode: c.solutionCode, explanation: c.explanation }
      : {}),
  };
}

function mapChallengeToAdminDto(
  c: InternalPracticeChallengeRecord
): AdminPracticeChallengeDto {
  return {
    ...mapChallengeToPublicDto(c, { includeSolution: true }),
    acceptedAnswers: c.acceptedAnswers,
    solutionCode: c.solutionCode,
    explanation: c.explanation,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

export function createPrismaPracticeRepository(
  prisma: PrismaClient
): PracticeRepository {
  return {
    async findPublicChallenges(query, userId) {
      const where: Prisma.PracticeChallengeWhereInput = {
        status: "PUBLISHED",
        ...(query.track ? { track: query.track } : {}),
        ...(query.level ? { level: query.level } : {}),
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: "insensitive" } },
                { scenario: { contains: query.search, mode: "insensitive" } },
                { prompt: { contains: query.search, mode: "insensitive" } },
              ],
            }
          : {}),
      };

      const orderBy: Prisma.PracticeChallengeOrderByWithRelationInput =
        query.sort === "title"
          ? { title: query.order }
          : query.sort === "level"
          ? { level: query.order }
          : query.sort === "createdAt"
          ? { createdAt: query.order }
          : { sortOrder: query.order };

      const skip = (query.page - 1) * query.limit;
      const [rows, total] = await Promise.all([
        prisma.practiceChallenge.findMany({
          where,
          orderBy,
          skip,
          take: query.limit,
        }),
        prisma.practiceChallenge.count({ where }),
      ]);

      const solvedSet = new Set<string>();
      const attemptCountMap = new Map<string, number>();

      if (userId && rows.length > 0) {
        const subs = await prisma.practiceSubmission.findMany({
          where: { userId, challengeId: { in: rows.map((r) => r.id) } },
          select: { challengeId: true, isCorrect: true },
        });
        for (const s of subs) {
          attemptCountMap.set(
            s.challengeId,
            (attemptCountMap.get(s.challengeId) ?? 0) + 1
          );
          if (s.isCorrect) solvedSet.add(s.challengeId);
        }
      }

      const items = rows.map((r) => {
        const internal = mapInternal(r);
        const solved = solvedSet.has(r.id);
        return mapChallengeToPublicDto(
          internal,
          userId
            ? {
                solvedByCurrentUser: solved,
                attemptsCount: attemptCountMap.get(r.id) ?? 0,
                includeSolution: solved,
              }
            : { includeSolution: false }
        );
      });

      return { items, total };
    },

    async findInternalChallengeByIdOrSlug(idOrSlug) {
      const row = await prisma.practiceChallenge.findFirst({
        where: {
          OR: [{ id: idOrSlug }, { slug: idOrSlug }],
        },
      });
      return row ? mapInternal(row) : null;
    },

    async getUserChallengeSummary(userId, challengeId) {
      const [attemptsCount, correctSub] = await Promise.all([
        prisma.practiceSubmission.count({ where: { userId, challengeId } }),
        prisma.practiceSubmission.findFirst({
          where: { userId, challengeId, isCorrect: true },
          select: { id: true },
        }),
      ]);
      return {
        solved: Boolean(correctSub),
        attemptsCount,
      };
    },

    async createSubmissionTx(input) {
      const activityDateStr = formatDateInTimezone(input.now, input.timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      return prisma.$transaction(async (tx) => {
        const created = await tx.practiceSubmission.create({
          data: {
            userId: input.userId,
            challengeId: input.challenge.id,
            attemptNumber: input.attemptNumber,
            submittedAnswer: input.submittedAnswer,
            isCorrect: input.isCorrect,
            evaluationStatus: input.evaluationStatus,
            score: input.score,
            feedback: input.feedback,
            usedHint: input.usedHint,
            source: "WEB",
            submittedAt: input.now,
          },
        });

        if (input.shouldRecordActivity) {
          await tx.learningActivityEvent.create({
            data: {
              userId: input.userId,
              type: "PRACTICE_SUBMITTED" as LearningActivityType,
              activityDate,
              metadata: {
                challengeId: input.challenge.id,
                challengeSlug: input.challenge.slug,
                challengeTitle: input.challenge.title,
                isCorrect: input.isCorrect,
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
              practiceSubmitted: 1,
            },
            update: {
              practiceSubmitted: { increment: 1 },
            },
          });
        }

        return {
          id: created.id,
          challengeId: input.challenge.id,
          challengeSlug: input.challenge.slug,
          challengeTitle: input.challenge.title,
          track: input.challenge.track,
          trackLabel: TRACK_LABELS[input.challenge.track],
          level: input.challenge.level,
          attemptNumber: created.attemptNumber,
          submittedAnswer: created.submittedAnswer,
          isCorrect: created.isCorrect,
          evaluationStatus: created.evaluationStatus,
          score: created.score,
          feedback: created.feedback,
          usedHint: created.usedHint,
          source: created.source,
          submittedAt: created.submittedAt.toISOString(),
          ...(created.isCorrect
            ? {
                solutionCode: input.challenge.solutionCode,
                explanation: input.challenge.explanation,
              }
            : {}),
        };
      });
    },

    async listUserSubmissions(userId, query) {
      const where: Prisma.PracticeSubmissionWhereInput = {
        userId,
        ...(query.challengeId ? { challengeId: query.challengeId } : {}),
        ...(query.isCorrect !== undefined ? { isCorrect: query.isCorrect } : {}),
        ...(query.track
          ? { challenge: { track: query.track } }
          : {}),
      };

      const skip = (query.page - 1) * query.limit;
      const [rows, total] = await Promise.all([
        prisma.practiceSubmission.findMany({
          where,
          orderBy: { submittedAt: "desc" },
          skip,
          take: query.limit,
          include: {
            challenge: true,
          },
        }),
        prisma.practiceSubmission.count({ where }),
      ]);

      return {
        items: rows.map((r) => ({
          id: r.id,
          challengeId: r.challengeId,
          challengeSlug: r.challenge.slug,
          challengeTitle: r.challenge.title,
          track: r.challenge.track,
          trackLabel: TRACK_LABELS[r.challenge.track],
          level: r.challenge.level,
          attemptNumber: r.attemptNumber,
          submittedAnswer: r.submittedAnswer,
          isCorrect: r.isCorrect,
          evaluationStatus: r.evaluationStatus,
          score: r.score,
          feedback: r.feedback,
          usedHint: r.usedHint,
          source: r.source,
          submittedAt: r.submittedAt.toISOString(),
          ...(r.isCorrect
            ? {
                solutionCode: r.challenge.solutionCode,
                explanation: r.challenge.explanation,
              }
            : {}),
        })),
        total,
      };
    },

    async findSubmissionById(submissionId) {
      const r = await prisma.practiceSubmission.findUnique({
        where: { id: submissionId },
        include: { challenge: true },
      });
      if (!r) return null;
      return {
        userId: r.userId,
        submission: {
          id: r.id,
          challengeId: r.challengeId,
          challengeSlug: r.challenge.slug,
          challengeTitle: r.challenge.title,
          track: r.challenge.track,
          trackLabel: TRACK_LABELS[r.challenge.track],
          level: r.challenge.level,
          attemptNumber: r.attemptNumber,
          submittedAnswer: r.submittedAnswer,
          isCorrect: r.isCorrect,
          evaluationStatus: r.evaluationStatus,
          score: r.score,
          feedback: r.feedback,
          usedHint: r.usedHint,
          source: r.source,
          submittedAt: r.submittedAt.toISOString(),
          ...(r.isCorrect
            ? {
                solutionCode: r.challenge.solutionCode,
                explanation: r.challenge.explanation,
              }
            : {}),
        },
      };
    },

    async listAdminChallenges(query) {
      const where: Prisma.PracticeChallengeWhereInput = {
        ...(query.status ? { status: query.status } : {}),
        ...(query.track ? { track: query.track } : {}),
        ...(query.level ? { level: query.level } : {}),
        ...(query.search
          ? { title: { contains: query.search, mode: "insensitive" } }
          : {}),
      };
      const skip = (query.page - 1) * query.limit;
      const [rows, total] = await Promise.all([
        prisma.practiceChallenge.findMany({
          where,
          orderBy: { sortOrder: "asc" },
          skip,
          take: query.limit,
        }),
        prisma.practiceChallenge.count({ where }),
      ]);
      return {
        items: rows.map((r) => mapChallengeToAdminDto(mapInternal(r))),
        total,
      };
    },

    async findAdminChallengeById(id) {
      const row = await prisma.practiceChallenge.findUnique({ where: { id } });
      return row ? mapChallengeToAdminDto(mapInternal(row)) : null;
    },

    async findAdminChallengeBySlug(slug) {
      const row = await prisma.practiceChallenge.findUnique({ where: { slug } });
      return row ? mapChallengeToAdminDto(mapInternal(row)) : null;
    },

    async createAdminChallenge(data, actorUserId) {
      return prisma.$transaction(async (tx) => {
        const created = await tx.practiceChallenge.create({
          data: {
            slug: data.slug,
            track: data.track,
            level: data.level,
            title: data.title,
            scenario: data.scenario,
            sampleTable: data.sampleTable
              ? (data.sampleTable as unknown as Prisma.InputJsonValue)
              : undefined,
            prompt: data.prompt,
            evaluationType: data.evaluationType,
            acceptedAnswers:
              data.acceptedAnswers as unknown as Prisma.InputJsonValue,
            placeholder: data.placeholder,
            hint: data.hint,
            solutionCode: data.solutionCode,
            explanation: data.explanation,
            maxAttempts: data.maxAttempts ?? null,
            sortOrder: data.sortOrder,
            status: data.status,
          },
        });
        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "PRACTICE_CREATED",
            entityType: "PracticeChallenge",
            entityId: created.id,
          },
        });
        return mapChallengeToAdminDto(mapInternal(created));
      });
    },

    async updateAdminChallenge(id, data, actorUserId, auditAction) {
      return prisma.$transaction(async (tx) => {
        const updated = await tx.practiceChallenge.update({
          where: { id },
          data: {
            ...(data.slug !== undefined ? { slug: data.slug } : {}),
            ...(data.track !== undefined ? { track: data.track } : {}),
            ...(data.level !== undefined ? { level: data.level } : {}),
            ...(data.title !== undefined ? { title: data.title } : {}),
            ...(data.scenario !== undefined ? { scenario: data.scenario } : {}),
            ...(data.sampleTable !== undefined
              ? {
                  sampleTable: data.sampleTable as unknown as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.prompt !== undefined ? { prompt: data.prompt } : {}),
            ...(data.evaluationType !== undefined
              ? { evaluationType: data.evaluationType }
              : {}),
            ...(data.acceptedAnswers !== undefined
              ? {
                  acceptedAnswers:
                    data.acceptedAnswers as unknown as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.placeholder !== undefined
              ? { placeholder: data.placeholder }
              : {}),
            ...(data.hint !== undefined ? { hint: data.hint } : {}),
            ...(data.solutionCode !== undefined
              ? { solutionCode: data.solutionCode }
              : {}),
            ...(data.explanation !== undefined
              ? { explanation: data.explanation }
              : {}),
            ...(data.maxAttempts !== undefined
              ? { maxAttempts: data.maxAttempts }
              : {}),
            ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
            ...(data.status !== undefined ? { status: data.status } : {}),
          },
        });
        await tx.auditLog.create({
          data: {
            actorUserId,
            action: auditAction,
            entityType: "PracticeChallenge",
            entityId: id,
          },
        });
        return mapChallengeToAdminDto(mapInternal(updated));
      });
    },

    async deleteAdminChallenge(id, actorUserId) {
      await prisma.$transaction([
        prisma.practiceChallenge.delete({ where: { id } }),
        prisma.auditLog.create({
          data: {
            actorUserId,
            action: "PRACTICE_DELETED",
            entityType: "PracticeChallenge",
            entityId: id,
          },
        }),
      ]);
    },
  };
}
