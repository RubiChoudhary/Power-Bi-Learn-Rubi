import type {
  ContentStatus,
  PracticeSubmissionStatus,
  Role,
} from "@prisma/client";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/server/errors/AppError";
import { normalizeAnswer } from "@/utils/formatters";
import {
  type AdminPracticeCreateData,
  type AdminPracticeUpdateData,
  type InternalPracticeChallengeRecord,
  type PracticeListQueryInput,
  type PracticeRepository,
  type PracticeSubmissionHistoryQueryInput,
  mapChallengeToPublicDto,
} from "@/repositories/practice.repository";
import type { PaginationMeta } from "@/types/curriculum";
import type { LearningEngagementEvent } from "@/services/engagementEventHub";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";

export function evaluatePracticeAnswer(input: {
  challenge: InternalPracticeChallengeRecord;
  submittedAnswer: string;
}): {
  isCorrect: boolean;
  evaluationStatus: PracticeSubmissionStatus;
  score: number;
  feedback: string;
} {
  const { challenge, submittedAnswer } = input;

  if (challenge.evaluationType === "MANUAL_REVIEW") {
    return {
      isCorrect: false,
      evaluationStatus: "PENDING_REVIEW",
      score: 0,
      feedback:
        "Submission recorded and queued for review. Automatic execution is intentionally disabled for this exercise.",
    };
  }

  if (challenge.evaluationType === "MULTIPLE_CHOICE") {
    const normalizedInput = submittedAnswer.trim().toLowerCase();
    const isCorrect = challenge.acceptedAnswers.some(
      (a) => a.trim().toLowerCase() === normalizedInput
    );
    return {
      isCorrect,
      evaluationStatus: "EVALUATED",
      score: isCorrect ? 100 : 0,
      feedback: isCorrect
        ? challenge.explanation
        : "That choice is not correct. Review the hint or scenario constraints and try again.",
    };
  }

  // EXACT_NORMALIZED (Excel, SQL, Pandas expressions, DAX, Statistics values — safe string/normalized evaluation without code execution)
  const normalized = normalizeAnswer(submittedAnswer);
  const isCorrect = challenge.acceptedAnswers.some(
    (ans) => normalizeAnswer(ans) === normalized
  );

  return {
    isCorrect,
    evaluationStatus: "EVALUATED",
    score: isCorrect ? 100 : 0,
    feedback: isCorrect
      ? challenge.explanation
      : "Not quite—check spacing, column names, or syntax against the prompt and click Show Hint if needed.",
  };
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

export function createPracticeService(deps: {
  repo: PracticeRepository;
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
    async listPublicChallenges(query: PracticeListQueryInput, userId?: string) {
      const { items, total } = await repo.findPublicChallenges(query, userId);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getPublicChallenge(
      idOrSlug: string,
      options?: { userId?: string; revealSolution?: boolean }
    ) {
      const challenge = await repo.findInternalChallengeByIdOrSlug(idOrSlug);
      if (!challenge || challenge.status !== "PUBLISHED") {
        throw new NotFoundError("Practice challenge not found.");
      }

      if (!options?.userId) {
        return mapChallengeToPublicDto(challenge, { includeSolution: false });
      }

      const summary = await repo.getUserChallengeSummary(
        options.userId,
        challenge.id
      );
      return mapChallengeToPublicDto(challenge, {
        solvedByCurrentUser: summary.solved,
        attemptsCount: summary.attemptsCount,
        includeSolution: Boolean(summary.solved || options.revealSolution),
      });
    },

    async submitAnswer(input: {
      userId: string;
      idOrSlug: string;
      answer: string;
      usedHint: boolean;
    }) {
      const challenge = await repo.findInternalChallengeByIdOrSlug(
        input.idOrSlug
      );
      if (!challenge || challenge.status !== "PUBLISHED") {
        throw new NotFoundError("Practice challenge not found.");
      }

      const summary = await repo.getUserChallengeSummary(
        input.userId,
        challenge.id
      );

      if (
        challenge.maxAttempts !== null &&
        summary.attemptsCount >= challenge.maxAttempts
      ) {
        throw new ConflictError(
          `Maximum attempts (${challenge.maxAttempts}) reached for this challenge.`,
          "MAX_ATTEMPTS_REACHED"
        );
      }

      const evaluated = evaluatePracticeAnswer({
        challenge,
        submittedAnswer: input.answer,
      });

      const timezone = await getUserTimezone(input.userId);
      const now = nowProvider();

      // Prevent spamming activity entries on repeated incorrect tries; log on first solve or first attempt
      const shouldRecordActivity =
        (evaluated.isCorrect && !summary.solved) || summary.attemptsCount === 0;

      const created = await repo.createSubmissionTx({
        userId: input.userId,
        challenge,
        attemptNumber: summary.attemptsCount + 1,
        submittedAnswer: input.answer,
        isCorrect: evaluated.isCorrect,
        evaluationStatus: evaluated.evaluationStatus,
        score: evaluated.score,
        feedback: evaluated.feedback,
        usedHint: input.usedHint,
        timezone,
        now,
        shouldRecordActivity,
      });

      if (onLearningEvent) {
        const unlocked = await onLearningEvent({
          type: "PRACTICE_SUBMITTED",
          userId: input.userId,
          challengeId: challenge.id,
          challengeSlug: challenge.slug,
          challengeTitle: challenge.title,
          isCorrect: evaluated.isCorrect,
        });
        if (unlocked.length > 0) {
          return { ...created, newlyUnlockedAchievements: unlocked };
        }
      }

      return created;
    },

    async listUserSubmissions(
      userId: string,
      query: PracticeSubmissionHistoryQueryInput
    ) {
      const { items, total } = await repo.listUserSubmissions(userId, query);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getSubmissionById(userId: string, submissionId: string) {
      const found = await repo.findSubmissionById(submissionId);
      if (!found) {
        throw new NotFoundError("Practice submission not found.");
      }
      if (found.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to view this submission."
        );
      }
      return found.submission;
    },

    // =========================================================================
    // Admin & Content Editor Management
    // =========================================================================

    async listAdminChallenges(
      actorRole: Role,
      query: PracticeListQueryInput & { status?: ContentStatus }
    ) {
      if (actorRole !== "ADMIN" && actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const { items, total } = await repo.listAdminChallenges(query);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async createAdminChallenge(input: {
      actorUserId: string;
      actorRole: Role;
      data: Omit<AdminPracticeCreateData, "status"> & {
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
          "Content Editors can save draft challenges, but only Admins can publish or archive.",
          "PUBLISH_FORBIDDEN"
        );
      }

      const collision = await repo.findAdminChallengeBySlug(input.data.slug);
      if (collision) {
        throw new ConflictError(
          `Practice challenge with slug "${input.data.slug}" already exists.`,
          "SLUG_CONFLICT"
        );
      }

      const created = await repo.createAdminChallenge(
        { ...input.data, status: requestedStatus },
        input.actorUserId
      );
      onMutate?.();
      return created;
    },

    async updateAdminChallenge(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
      data: AdminPracticeUpdateData;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const existing = await repo.findAdminChallengeById(input.id);
      if (!existing) throw new NotFoundError("Practice challenge not found.");

      if (
        input.actorRole === "CONTENT_EDITOR" &&
        (input.data.status === "PUBLISHED" || input.data.status === "ARCHIVED")
      ) {
        throw new ForbiddenError(
          "Only Admins can publish or archive practice challenges.",
          "PUBLISH_FORBIDDEN"
        );
      }

      if (input.data.slug && input.data.slug !== existing.slug) {
        const collision = await repo.findAdminChallengeBySlug(input.data.slug);
        if (collision && collision.id !== existing.id) {
          throw new ConflictError(
            `Practice challenge with slug "${input.data.slug}" already exists.`,
            "SLUG_CONFLICT"
          );
        }
      }

      const updated = await repo.updateAdminChallenge(
        input.id,
        input.data,
        input.actorUserId,
        "PRACTICE_UPDATED"
      );
      onMutate?.();
      return updated;
    },

    async publishChallenge(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can publish practice challenges.");
      }
      const existing = await repo.findAdminChallengeById(input.id);
      if (!existing) throw new NotFoundError("Practice challenge not found.");

      const updated = await repo.updateAdminChallenge(
        input.id,
        { status: "PUBLISHED" },
        input.actorUserId,
        "PRACTICE_PUBLISHED"
      );
      onMutate?.();
      return updated;
    },

    async deleteChallenge(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can delete practice challenges.");
      }
      const existing = await repo.findAdminChallengeById(input.id);
      if (!existing) throw new NotFoundError("Practice challenge not found.");

      await repo.deleteAdminChallenge(input.id, input.actorUserId);
      onMutate?.();
    },
  };
}
