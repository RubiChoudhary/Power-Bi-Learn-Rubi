import crypto from "node:crypto";
import type {
  ContentStatus,
  DifficultyLevel,
  InterviewAttemptMode,
  InterviewCategory,
  Role,
} from "@prisma/client";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/server/errors/AppError";
import {
  type AdminInterviewCreateData,
  type AdminInterviewUpdateData,
  type InternalInterviewQuestionRecord,
  type InterviewHistoryQueryInput,
  type InterviewQuestionQueryInput,
  type InterviewRepository,
  isInterviewQuestionPublic,
  mapAttemptDetailFromRecord,
  mapAttemptDetailFromRecord as mapAttemptDetail,
  mapQuestionToAttemptItem,
  mapQuestionToPublicDto,
} from "@/repositories/interview.repository";
import type {
  InterviewAttemptDetailDto,
  InterviewAttemptStartDto,
} from "@/types/career";
import type { PaginationMeta } from "@/types/curriculum";
import type { LearningEngagementEvent } from "@/services/engagementEventHub";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";

export function evaluateInterviewSubmission(input: {
  questions: InternalInterviewQuestionRecord[];
  answers: { questionId: string; selectedOptionId: string | null }[];
}) {
  const questionMap = new Map(input.questions.map((q) => [q.id, q]));
  const answerByQid = new Map<string, string | null>();

  for (const item of input.answers) {
    if (!questionMap.has(item.questionId)) {
      throw new BadRequestError(
        `Question "${item.questionId}" does not belong to this interview attempt.`
      );
    }
    if (answerByQid.has(item.questionId)) {
      throw new BadRequestError(
        `Duplicate answer submitted for question "${item.questionId}".`
      );
    }

    const q = questionMap.get(item.questionId)!;
    if (item.selectedOptionId !== null) {
      const validOpt = q.options.some((o) => o.id === item.selectedOptionId);
      if (!validOpt) {
        throw new BadRequestError(
          `Selected option "${item.selectedOptionId}" does not belong to question "${item.questionId}".`
        );
      }
    }
    answerByQid.set(item.questionId, item.selectedOptionId);
  }

  let score = 0;
  const responses: {
    questionId: string;
    selectedOptionId: string | null;
    isCorrect: boolean;
  }[] = [];

  for (const q of input.questions) {
    const pickedOptId = answerByQid.get(q.id) ?? null;
    const opt =
      pickedOptId !== null ? q.options.find((o) => o.id === pickedOptId) : null;
    const isCorrect = Boolean(opt?.isCorrect);
    if (isCorrect) score += 1;

    responses.push({
      questionId: q.id,
      selectedOptionId: pickedOptId,
      isCorrect,
    });
  }

  const total = input.questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  return { score, total, percentage, responses };
}

function shuffleWithCrypto<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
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

export function createInterviewService(deps: {
  repo: InterviewRepository;
  getUserTimezone?: (userId: string) => Promise<string>;
  onMutate?: () => void;
  onLearningEvent?: (
    event: LearningEngagementEvent
  ) => Promise<UnlockedAchievementNoticeDto[]>;
  nowProvider?: () => Date;
}) {
  const {
    repo,
    getUserTimezone = async () => "UTC",
    onMutate,
    onLearningEvent,
    nowProvider = () => new Date(),
  } = deps;

  return {
    async getHubSummary(userId?: string) {
      return repo.getHubSummary(userId);
    },

    async getCategories(userId?: string) {
      const summary = await repo.getHubSummary(userId);
      return summary.categories;
    },

    async listQuestions(query: InterviewQuestionQueryInput, userId?: string) {
      const { items, total } = await repo.listPublicQuestions(query, userId);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getQuestionDetail(idOrSlug: string, userId?: string) {
      const found = await repo.findInternalQuestionByIdOrSlug(idOrSlug);
      if (!found || !isInterviewQuestionPublic(found)) {
        throw new NotFoundError("Interview question not found.");
      }
      const practiced = userId
        ? await repo.isQuestionPracticedByUser(userId, found.id)
        : undefined;
      return mapQuestionToPublicDto(found, practiced);
    },

    async togglePracticed(
      userId: string,
      idOrSlug: string,
      practiced: boolean
    ) {
      const found = await repo.findInternalQuestionByIdOrSlug(idOrSlug);
      if (!found || !isInterviewQuestionPublic(found)) {
        throw new NotFoundError("Interview question not found.");
      }

      const timezone = await getUserTimezone(userId);
      const res = await repo.setQuestionPracticedTx({
        userId,
        questionId: found.id,
        practiced,
        timezone,
        now: nowProvider(),
      });

      const unlocked =
        practiced && onLearningEvent
          ? await onLearningEvent({
              type: "INTERVIEW_PRACTICED",
              userId,
              practiced,
            })
          : [];

      return {
        questionId: found.id,
        slug: found.slug,
        ...res,
        ...(unlocked.length > 0 ? { newlyUnlockedAchievements: unlocked } : {}),
      };
    },

    async startAttempt(
      userId: string,
      input: {
        mode: InterviewAttemptMode;
        subjectSlug?: string;
        difficulty?: DifficultyLevel;
        category?: InterviewCategory;
        lessonId?: string;
        questionIds?: string[];
        count: number;
      }
    ): Promise<InterviewAttemptStartDto> {
      const pool = await repo.findCandidateQuickCheckQuestions({
        subjectSlug: input.subjectSlug,
        difficulty: input.difficulty,
        category: input.category,
        lessonId: input.lessonId,
        questionIds: input.questionIds,
      });

      if (pool.length === 0) {
        throw new BadRequestError(
          "No interview MCQ questions match the selected filters.",
          { filters: ["NO_MATCHING_QUESTIONS"] }
        );
      }

      const selected = input.questionIds?.length
        ? pool
        : shuffleWithCrypto(pool).slice(0, Math.min(input.count, pool.length));

      const created = await repo.createAttempt({
        userId,
        mode: input.mode,
        subjectFilter: input.subjectSlug ?? null,
        difficultyFilter: input.difficulty ?? null,
        categoryFilter: input.category ?? null,
        questionIds: selected.map((q) => q.id),
        total: selected.length,
        now: nowProvider(),
      });

      return {
        id: created.id,
        mode: created.mode,
        status: created.status,
        subjectFilter: created.subjectFilter,
        difficultyFilter: created.difficultyFilter,
        categoryFilter: created.categoryFilter,
        total: created.total,
        startedAt: created.startedAt.toISOString(),
        questions: created.questions.map(mapQuestionToAttemptItem),
      };
    },

    async saveMockResponses(
      userId: string,
      attemptId: string,
      responses: { questionId: string; selectedOptionId: string | null }[]
    ) {
      const attempt = await repo.findAttemptWithQuestionsById(attemptId);
      if (!attempt) throw new NotFoundError("Interview attempt not found.");
      if (attempt.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to modify this attempt."
        );
      }
      if (attempt.status !== "IN_PROGRESS") {
        throw new ConflictError(
          "Responses cannot be modified after the interview attempt is submitted.",
          "ALREADY_SUBMITTED"
        );
      }

      // Validate IDs cleanly without revealing isCorrect
      const qMap = new Map(attempt.questions.map((q) => [q.id, q]));
      for (const item of responses) {
        const q = qMap.get(item.questionId);
        if (!q) {
          throw new BadRequestError(
            `Question "${item.questionId}" is not part of this attempt.`
          );
        }
        if (
          item.selectedOptionId !== null &&
          !q.options.some((o) => o.id === item.selectedOptionId)
        ) {
          throw new BadRequestError(
            `Option "${item.selectedOptionId}" does not belong to question "${item.questionId}".`
          );
        }
      }

      return repo.saveAttemptResponsesTx({ attemptId, responses });
    },

    async submitAttempt(
      userId: string,
      attemptId: string,
      answers: { questionId: string; selectedOptionId: string | null }[]
    ): Promise<InterviewAttemptDetailDto> {
      const attempt = await repo.findAttemptWithQuestionsById(attemptId);
      if (!attempt) throw new NotFoundError("Interview attempt not found.");
      if (attempt.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to submit this interview attempt."
        );
      }

      if (attempt.status === "SUBMITTED") {
        return mapAttemptDetail(attempt, true);
      }

      const graded = evaluateInterviewSubmission({
        questions: attempt.questions,
        answers,
      });

      const timezone = await getUserTimezone(userId);
      const saved = await repo.submitAttemptTx({
        attemptId: attempt.id,
        userId,
        timezone,
        now: nowProvider(),
        score: graded.score,
        total: graded.total,
        percentage: graded.percentage,
        responses: graded.responses,
      });

      const detail = mapAttemptDetailFromRecord(
        saved.attempt,
        saved.alreadySubmitted
      );
      if (!saved.alreadySubmitted && onLearningEvent) {
        const unlocked = await onLearningEvent({
          type: "INTERVIEW_SUBMITTED",
          userId,
        });
        if (unlocked.length > 0) {
          return { ...detail, newlyUnlockedAchievements: unlocked };
        }
      }
      return detail;
    },

    async listHistory(userId: string, query: InterviewHistoryQueryInput) {
      const { items, total } = await repo.listUserAttempts(userId, query);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getAttemptDetail(
      userId: string,
      attemptId: string
    ): Promise<InterviewAttemptDetailDto | InterviewAttemptStartDto> {
      const attempt = await repo.findAttemptWithQuestionsById(attemptId);
      if (!attempt) throw new NotFoundError("Interview attempt not found.");
      if (attempt.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to inspect this interview attempt."
        );
      }

      if (attempt.status === "IN_PROGRESS") {
        return {
          id: attempt.id,
          mode: attempt.mode,
          status: attempt.status,
          subjectFilter: attempt.subjectFilter,
          difficultyFilter: attempt.difficultyFilter,
          categoryFilter: attempt.categoryFilter,
          total: attempt.total,
          startedAt: attempt.startedAt.toISOString(),
          savedResponses: attempt.responses.map((r) => ({
            questionId: r.questionId,
            selectedOptionId: r.selectedOptionId,
          })),
          questions: attempt.questions.map(mapQuestionToAttemptItem),
        };
      }

      return mapAttemptDetail(attempt, false);
    },

    // =========================================================================
    // Admin & Content Editor Management
    // =========================================================================

    async listAdminQuestions(
      actorRole: Role,
      query: {
        search?: string;
        subjectSlug?: string;
        difficulty?: DifficultyLevel;
        category?: InterviewCategory;
        status?: ContentStatus;
        page: number;
        limit: number;
      }
    ) {
      if (actorRole !== "ADMIN" && actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      if (!repo.listAdminQuestions) {
        const res = await repo.listPublicQuestions({
          search: query.search,
          subjectSlug: query.subjectSlug,
          difficulty: query.difficulty,
          category: query.category,
          status: "all",
          page: query.page,
          limit: query.limit,
        });
        return {
          items: res.items,
          meta: buildMeta(query.page, query.limit, res.total),
        };
      }
      const { items, total } = await repo.listAdminQuestions(query);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getAdminQuestionById(actorRole: Role, id: string) {
      if (actorRole !== "ADMIN" && actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const found = await repo.findAdminQuestionById(id);
      if (!found) throw new NotFoundError("Interview question not found.");
      return found;
    },

    async createAdminQuestion(input: {
      actorUserId: string;
      actorRole: Role;
      data: Omit<AdminInterviewCreateData, "status"> & {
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
          "Content Editors can save drafts, but only Admins can publish or archive interview questions.",
          "PUBLISH_FORBIDDEN"
        );
      }

      const collision = await repo.findAdminQuestionBySlug(input.data.slug);
      if (collision) {
        throw new ConflictError(
          `Interview question with slug "${input.data.slug}" already exists.`,
          "SLUG_CONFLICT"
        );
      }

      const created = await repo.createAdminQuestion(
        { ...input.data, status: requestedStatus },
        input.actorUserId
      );
      onMutate?.();
      return created;
    },

    async updateAdminQuestion(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
      data: AdminInterviewUpdateData;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const existing = await repo.findAdminQuestionById(input.id);
      if (!existing) throw new NotFoundError("Interview question not found.");

      if (
        input.actorRole === "CONTENT_EDITOR" &&
        (input.data.status === "PUBLISHED" || input.data.status === "ARCHIVED")
      ) {
        throw new ForbiddenError(
          "Only Admins can publish or archive interview questions.",
          "PUBLISH_FORBIDDEN"
        );
      }

      const updated = await repo.updateAdminQuestion(
        input.id,
        input.data,
        input.actorUserId,
        "INTERVIEW_UPDATED"
      );
      onMutate?.();
      return updated;
    },

    async publishQuestion(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can publish interview questions.");
      }
      const existing = await repo.findAdminQuestionById(input.id);
      if (!existing) throw new NotFoundError("Interview question not found.");

      const updated = await repo.updateAdminQuestion(
        input.id,
        { status: "PUBLISHED" },
        input.actorUserId,
        "INTERVIEW_PUBLISHED"
      );
      onMutate?.();
      return updated;
    },

    async deleteQuestion(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can delete interview questions.");
      }
      const existing = await repo.findAdminQuestionById(input.id);
      if (!existing) throw new NotFoundError("Interview question not found.");

      await repo.deleteAdminQuestion(input.id, input.actorUserId);
      onMutate?.();
    },
  };
}
