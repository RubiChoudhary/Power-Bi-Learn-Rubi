import type { ContentStatus, Role } from "@prisma/client";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/server/errors/AppError";
import {
  type AdminQuizCreateData,
  type AdminQuizUpdateData,
  type InternalQuizQuestion,
  type InternalQuizRecord,
  type QuizAttemptHistoryQueryInput,
  type QuizQueryInput,
  type QuizRepository,
  mapAttemptDetailFromRecord,
  mapQuizPublicQuestions,
} from "@/repositories/quiz.repository";
import type {
  QuizAttemptDetailDto,
  QuizAttemptStartDto,
} from "@/types/assessment";
import type { PaginationMeta } from "@/types/curriculum";
import type { LearningEngagementEvent } from "@/services/engagementEventHub";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";

export interface QuizSubmitAnswerInput {
  questionId: string;
  selectedOptionId: string | null;
}

export function evaluateQuizSubmission(input: {
  questions: InternalQuizQuestion[];
  answers: QuizSubmitAnswerInput[];
  passingScorePct: number;
}) {
  const questionMap = new Map(input.questions.map((q) => [q.id, q]));
  const answerByQuestionId = new Map<string, string | null>();

  for (const item of input.answers) {
    if (!questionMap.has(item.questionId)) {
      throw new BadRequestError(
        `Question "${item.questionId}" does not belong to this quiz.`
      );
    }
    if (answerByQuestionId.has(item.questionId)) {
      throw new BadRequestError(
        `Duplicate answer submitted for question "${item.questionId}".`
      );
    }

    const question = questionMap.get(item.questionId)!;
    if (item.selectedOptionId !== null) {
      const validOption = question.options.some(
        (o) => o.id === item.selectedOptionId
      );
      if (!validOption) {
        throw new BadRequestError(
          `Selected option "${item.selectedOptionId}" does not belong to question "${item.questionId}".`
        );
      }
    }

    answerByQuestionId.set(item.questionId, item.selectedOptionId);
  }

  let score = 0;
  let maxScore = 0;
  const responses: {
    questionId: string;
    selectedOptionId: string | null;
    isCorrect: boolean;
  }[] = [];

  for (const q of input.questions) {
    maxScore += q.points;
    const selectedOptionId = answerByQuestionId.get(q.id) ?? null;
    const selectedOpt =
      selectedOptionId !== null
        ? q.options.find((o) => o.id === selectedOptionId)
        : undefined;
    const isCorrect = Boolean(selectedOpt?.isCorrect);
    if (isCorrect) {
      score += q.points;
    }
    responses.push({
      questionId: q.id,
      selectedOptionId,
      isCorrect,
    });
  }

  const percentage =
    maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const passed = percentage >= input.passingScorePct;

  return {
    score,
    maxScore,
    totalQuestions: input.questions.length,
    percentage,
    passed,
    responses,
  };
}

function isQuizPubliclyAccessible(quiz: InternalQuizRecord): boolean {
  return (
    quiz.status === "PUBLISHED" &&
    quiz.lessonDeletedAt === null &&
    quiz.lessonStatus === "PUBLISHED" &&
    quiz.subjectStatus === "PUBLISHED"
  );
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

export function createQuizService(deps: {
  repo: QuizRepository;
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
    async listPublicQuizzes(query: QuizQueryInput, userId?: string) {
      const { items, total } = await repo.findPublicQuizzes(query, userId);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getPublicQuizDetail(quizId: string, userId?: string) {
      const quiz = await repo.findPublicQuizById(quizId, userId);
      if (!quiz) {
        throw new NotFoundError("Quiz not found or is not published.");
      }
      return quiz;
    },

    async startAttempt(
      userId: string,
      quizId: string,
      options?: { forceNew?: boolean }
    ): Promise<QuizAttemptStartDto> {
      const quiz = await repo.findInternalQuizById(quizId);
      if (!quiz || !isQuizPubliclyAccessible(quiz)) {
        throw new NotFoundError("Quiz not found or is not published.");
      }

      const now = nowProvider();
      const maxScore = quiz.questions.reduce((acc, q) => acc + q.points, 0);

      // Resume existing active non-expired attempt unless forceNew requested
      const existingActive = await repo.findActiveAttempt(userId, quiz.id);
      if (existingActive) {
        const isExpired =
          existingActive.expiresAt !== null &&
          now.getTime() > existingActive.expiresAt.getTime();

        if (isExpired) {
          await repo.markAttemptExpired(existingActive.id);
        } else if (!options?.forceNew) {
          return {
            id: existingActive.id,
            quizId: quiz.id,
            quizTitle: quiz.title,
            attemptNumber: existingActive.attemptNumber,
            status: existingActive.status,
            passingScorePct: quiz.passingScorePct,
            maxAttempts: quiz.maxAttempts,
            timeLimitSeconds: quiz.timeLimitSeconds,
            startedAt: existingActive.startedAt.toISOString(),
            expiresAt: existingActive.expiresAt
              ? existingActive.expiresAt.toISOString()
              : null,
            maxScore,
            questions: mapQuizPublicQuestions(quiz.questions),
            reusedActiveAttempt: true,
          };
        }
      }

      const usedAttempts = await repo.countUserAttemptsForQuiz(userId, quiz.id);
      if (quiz.maxAttempts !== null && usedAttempts >= quiz.maxAttempts) {
        throw new ConflictError(
          `Attempt limit reached (${quiz.maxAttempts} maximum attempt(s) allowed for this quiz).`,
          "MAX_ATTEMPTS_REACHED"
        );
      }

      const expiresAt =
        quiz.timeLimitSeconds !== null
          ? new Date(now.getTime() + quiz.timeLimitSeconds * 1000)
          : null;

      const created = await repo.createAttempt({
        userId,
        quizId: quiz.id,
        attemptNumber: usedAttempts + 1,
        maxScore,
        totalQuestions: quiz.questions.length,
        now,
        expiresAt,
      });

      return {
        id: created.id,
        quizId: quiz.id,
        quizTitle: quiz.title,
        attemptNumber: created.attemptNumber,
        status: created.status,
        passingScorePct: quiz.passingScorePct,
        maxAttempts: quiz.maxAttempts,
        timeLimitSeconds: quiz.timeLimitSeconds,
        startedAt: created.startedAt.toISOString(),
        expiresAt: created.expiresAt ? created.expiresAt.toISOString() : null,
        maxScore,
        questions: mapQuizPublicQuestions(quiz.questions),
        reusedActiveAttempt: false,
      };
    },

    async submitAttempt(
      userId: string,
      attemptId: string,
      answers: QuizSubmitAnswerInput[]
    ): Promise<QuizAttemptDetailDto> {
      const attempt = await repo.findAttemptWithQuizById(attemptId);
      if (!attempt) {
        throw new NotFoundError("Quiz attempt not found.");
      }
      if (attempt.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to submit this quiz attempt."
        );
      }
      if (!isQuizPubliclyAccessible(attempt.quiz)) {
        throw new NotFoundError("Associated quiz is no longer available.");
      }

      // Idempotent guard for repeated submit clicks/retries
      if (attempt.status === "SUBMITTED") {
        return mapAttemptDetailFromRecord(attempt, true);
      }

      if (attempt.status === "ABANDONED") {
        throw new ConflictError(
          "This quiz attempt was abandoned and cannot be submitted.",
          "ATTEMPT_ABANDONED"
        );
      }

      const now = nowProvider();
      if (
        attempt.status === "EXPIRED" ||
        (attempt.expiresAt !== null && now.getTime() > attempt.expiresAt.getTime())
      ) {
        if (attempt.status === "IN_PROGRESS") {
          await repo.markAttemptExpired(attempt.id);
        }
        throw new ConflictError(
          "Time limit expired for this quiz attempt.",
          "QUIZ_ATTEMPT_EXPIRED"
        );
      }

      const graded = evaluateQuizSubmission({
        questions: attempt.quiz.questions,
        answers,
        passingScorePct: attempt.quiz.passingScorePct,
      });

      const timezone = await getUserTimezone(userId);
      const saved = await repo.submitAttemptTx({
        attemptId: attempt.id,
        userId,
        quizId: attempt.quizId,
        timezone,
        now,
        score: graded.score,
        maxScore: graded.maxScore,
        totalQuestions: graded.totalQuestions,
        percentage: graded.percentage,
        passed: graded.passed,
        responses: graded.responses,
      });

      const detail = mapAttemptDetailFromRecord(
        saved.attempt,
        saved.alreadySubmitted
      );

      if (!saved.alreadySubmitted && onLearningEvent) {
        const unlocked = await onLearningEvent({
          type: "QUIZ_SUBMITTED",
          userId,
          attemptId: saved.attempt.id,
          quizTitle: saved.attempt.quiz.title,
          percentage: saved.attempt.percentage,
          passed: saved.attempt.passed,
          lessonUrl: `/library/${saved.attempt.quiz.subjectSlug}/${saved.attempt.quiz.lessonSlug}`,
        });
        if (unlocked.length > 0) {
          return { ...detail, newlyUnlockedAchievements: unlocked };
        }
      }

      return detail;
    },

    async listUserAttempts(userId: string, query: QuizAttemptHistoryQueryInput) {
      const { items, total } = await repo.listUserAttempts(userId, query);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getAttemptReview(
      userId: string,
      attemptId: string
    ): Promise<QuizAttemptDetailDto> {
      const attempt = await repo.findAttemptWithQuizById(attemptId);
      if (!attempt) {
        throw new NotFoundError("Quiz attempt not found.");
      }
      if (attempt.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to view this quiz attempt."
        );
      }
      return mapAttemptDetailFromRecord(attempt, false);
    },

    // =========================================================================
    // Admin & Content Editor Management
    // =========================================================================

    async listAdminQuizzes(
      actorRole: Role,
      query: QuizQueryInput & { status?: ContentStatus }
    ) {
      if (actorRole !== "ADMIN" && actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const { items, total } = await repo.listAdminQuizzes(query);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getAdminQuizById(actorRole: Role, id: string) {
      if (actorRole !== "ADMIN" && actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const quiz = await repo.findAdminQuizById(id);
      if (!quiz) throw new NotFoundError("Quiz not found.");
      return quiz;
    },

    async createAdminQuiz(input: {
      actorUserId: string;
      actorRole: Role;
      data: Omit<AdminQuizCreateData, "status"> & { status?: ContentStatus };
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
          "Content Editors can save draft quizzes, but only Admins can publish or archive quizzes.",
          "PUBLISH_FORBIDDEN"
        );
      }

      const created = await repo.createAdminQuiz(
        { ...input.data, status: requestedStatus },
        input.actorUserId
      );
      onMutate?.();
      return created;
    },

    async updateAdminQuiz(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
      data: AdminQuizUpdateData;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const existing = await repo.findAdminQuizById(input.id);
      if (!existing) throw new NotFoundError("Quiz not found.");

      if (
        input.actorRole === "CONTENT_EDITOR" &&
        (input.data.status === "PUBLISHED" || input.data.status === "ARCHIVED")
      ) {
        throw new ForbiddenError(
          "Only Admins can publish or archive quizzes.",
          "PUBLISH_FORBIDDEN"
        );
      }

      const updated = await repo.updateAdminQuiz(
        input.id,
        input.data,
        input.actorUserId,
        "QUIZ_UPDATED"
      );
      onMutate?.();
      return updated;
    },

    async publishQuiz(input: { id: string; actorUserId: string; actorRole: Role }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can publish quizzes.");
      }
      const existing = await repo.findAdminQuizById(input.id);
      if (!existing) throw new NotFoundError("Quiz not found.");

      const updated = await repo.updateAdminQuiz(
        input.id,
        { status: "PUBLISHED" },
        input.actorUserId,
        "QUIZ_PUBLISHED"
      );
      onMutate?.();
      return updated;
    },

    async deleteQuiz(input: { id: string; actorUserId: string; actorRole: Role }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can delete quizzes.");
      }
      const existing = await repo.findAdminQuizById(input.id);
      if (!existing) throw new NotFoundError("Quiz not found.");

      await repo.deleteAdminQuiz(input.id, input.actorUserId);
      onMutate?.();
    },
  };
}
