import type { AchievementRuleType, Role } from "@prisma/client";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/server/errors/AppError";
import {
  mapAdminAchievementDto,
  type CreateAdminAchievementData,
  type EngagementRepository,
  type InternalAchievementRecord,
  type UpdateAdminAchievementData,
  type UserLearningMetrics,
} from "@/repositories/engagement.repository";
import type { EmailProvider } from "@/server/integrations/email";
import type { createEmailDeliveryService } from "@/services/emailDelivery.service";
import type { createNotificationService } from "@/services/notification.service";
import type {
  AchievementProgressDto,
  AchievementPublicDto,
  MyAchievementsSummaryDto,
  UnlockedAchievementNoticeDto,
} from "@/types/engagement";

export type AchievementTriggerHint =
  | "LESSON"
  | "QUIZ"
  | "PRACTICE"
  | "INTERVIEW"
  | "PROJECT"
  | "STREAK"
  | "ALL";

const TRIGGER_RULE_MAP: Record<AchievementTriggerHint, AchievementRuleType[] | null> = {
  LESSON: ["COMPLETED_LESSONS", "SUBJECT_LESSONS_COMPLETED", "SUBJECT_COMPLETED", "STREAK_DAYS"],
  QUIZ: ["PASSED_QUIZZES", "STREAK_DAYS"],
  PRACTICE: ["SOLVED_CHALLENGES", "STREAK_DAYS"],
  INTERVIEW: ["PRACTICED_INTERVIEWS", "STREAK_DAYS"],
  PROJECT: ["COMPLETED_PROJECTS", "STREAK_DAYS"],
  STREAK: ["STREAK_DAYS"],
  ALL: null,
};

export function computeAchievementProgress(
  rule: {
    ruleType: AchievementRuleType;
    threshold: number;
    subjectSlug: string | null;
  },
  metrics: UserLearningMetrics
): AchievementProgressDto {
  const safeTarget = Math.max(1, rule.threshold);
  let current = 0;
  let target = safeTarget;

  switch (rule.ruleType) {
    case "COMPLETED_LESSONS":
      current = metrics.completedLessonsCount;
      break;
    case "PASSED_QUIZZES":
      current = metrics.passedQuizzesCount;
      break;
    case "SOLVED_CHALLENGES":
      current = metrics.solvedChallengesCount;
      break;
    case "COMPLETED_PROJECTS":
      current = metrics.completedProjectsCount;
      break;
    case "PRACTICED_INTERVIEWS":
      current = metrics.practicedInterviewsCount;
      break;
    case "SUBJECT_LESSONS_COMPLETED": {
      const slugs = (rule.subjectSlug ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      current = slugs.reduce(
        (sum, slug) => sum + (metrics.completedLessonsBySubject[slug] ?? 0),
        0
      );
      break;
    }
    case "SUBJECT_COMPLETED": {
      const slugs = (rule.subjectSlug ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (slugs.length === 1) {
        const slug = slugs[0];
        const totalForSubject =
          metrics.totalPublishedLessonsBySubject[slug] ?? 0;
        if (totalForSubject > 0) {
          current = metrics.completedLessonsBySubject[slug] ?? 0;
          target = totalForSubject;
        }
      } else {
        current = slugs.filter((slug) => {
          const total = metrics.totalPublishedLessonsBySubject[slug] ?? 0;
          const done = metrics.completedLessonsBySubject[slug] ?? 0;
          return total > 0 && done >= total;
        }).length;
      }
      break;
    }
    case "STREAK_DAYS":
      current = Math.max(metrics.currentStreak, metrics.longestStreak);
      break;
  }

  const boundedCurrent = Math.max(0, Math.min(current, target));
  const percentage = Math.min(
    100,
    Math.max(0, Math.round((boundedCurrent / Math.max(1, target)) * 100))
  );

  return {
    current: boundedCurrent,
    target,
    percentage,
  };
}

function toPublicDto(
  row: InternalAchievementRecord,
  options?: {
    unlockedAt?: Date | null;
    progress?: AchievementProgressDto;
    includeUserFields?: boolean;
  }
): AchievementPublicDto {
  const base: AchievementPublicDto = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    badgeColor: row.badgeColor,
    iconName: row.iconName,
    category: row.category,
    criteriaText: row.criteriaText,
    points: row.points,
    sortOrder: row.sortOrder,
  };

  if (options?.includeUserFields) {
    base.unlocked = Boolean(options.unlockedAt);
    base.unlockedAt = options.unlockedAt
      ? options.unlockedAt.toISOString()
      : null;
  }
  if (options?.progress) {
    base.progress = options.progress;
  }

  return base;
}

export function createAchievementService(deps: {
  repo: EngagementRepository;
  notifications: ReturnType<typeof createNotificationService>;
  emailDelivery?: ReturnType<typeof createEmailDeliveryService>;
  emailProvider?: EmailProvider;
  nowProvider?: () => Date;
}) {
  const {
    repo,
    notifications,
    emailDelivery,
    emailProvider,
    nowProvider = () => new Date(),
  } = deps;

  async function buildAnnotatedAchievements(userId?: string) {
    const [definitions, unlocks, metrics] = await Promise.all([
      repo.listAchievements({ includeInactive: false }),
      userId ? repo.listUserUnlocks(userId) : Promise.resolve([]),
      userId ? repo.getUserLearningMetrics(userId) : Promise.resolve(null),
    ]);

    const unlockMap = new Map(
      unlocks.map((u) => [u.achievementId, u.unlockedAt])
    );

    const items = definitions.map((def) => {
      const unlockedAt = unlockMap.get(def.id) ?? null;
      const progress = metrics
        ? computeAchievementProgress(
            {
              ruleType: def.ruleType,
              threshold: def.threshold,
              subjectSlug: def.subjectSlug,
            },
            metrics
          )
        : undefined;

      // Ensure unlocked badges always report 100% progress even if curriculum grows later
      const normalizedProgress =
        unlockedAt && progress
          ? { current: progress.target, target: progress.target, percentage: 100 }
          : progress;

      return toPublicDto(def, {
        unlockedAt,
        progress: normalizedProgress,
        includeUserFields: Boolean(userId),
      });
    });

    const categories = Array.from(new Set(definitions.map((d) => d.category)));
    return { items, categories };
  }

  return {
    async listPublicAchievements(
      query: {
        category?: string;
        status: "all" | "unlocked" | "locked";
        page: number;
        limit: number;
      },
      userId?: string
    ) {
      const { items, categories } = await buildAnnotatedAchievements(userId);
      const filtered = items.filter((item) => {
        if (
          query.category &&
          item.category.toLowerCase() !== query.category.toLowerCase()
        ) {
          return false;
        }
        if (userId && query.status === "unlocked" && !item.unlocked) {
          return false;
        }
        if (userId && query.status === "locked" && item.unlocked) {
          return false;
        }
        return true;
      });

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / query.limit));
      const start = (query.page - 1) * query.limit;

      return {
        items: filtered.slice(start, start + query.limit),
        categories,
        meta: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages,
          hasNextPage: query.page < totalPages,
          hasPreviousPage: query.page > 1,
        },
      };
    },

    async getAchievementBySlug(idOrSlug: string, userId?: string) {
      const found = await repo.findAchievementBySlugOrId(idOrSlug);
      if (!found || !found.isActive) {
        throw new NotFoundError("Achievement not found.");
      }
      if (!userId) {
        return toPublicDto(found, { includeUserFields: false });
      }
      const [unlocks, metrics] = await Promise.all([
        repo.listUserUnlocks(userId),
        repo.getUserLearningMetrics(userId),
      ]);
      const unlock = unlocks.find((u) => u.achievementId === found.id) ?? null;
      const progress = computeAchievementProgress(found, metrics);
      return toPublicDto(found, {
        unlockedAt: unlock?.unlockedAt ?? null,
        progress: unlock
          ? { current: progress.target, target: progress.target, percentage: 100 }
          : progress,
        includeUserFields: true,
      });
    },

    async getMyAchievements(userId: string): Promise<MyAchievementsSummaryDto> {
      const { items, categories } = await buildAnnotatedAchievements(userId);
      let unlockedCount = 0;
      let totalPointsEarned = 0;
      let totalPointsPossible = 0;

      for (const item of items) {
        totalPointsPossible += item.points;
        if (item.unlocked) {
          unlockedCount += 1;
          totalPointsEarned += item.points;
        }
      }

      return {
        unlockedCount,
        totalCount: items.length,
        totalPointsEarned,
        totalPointsPossible,
        categories,
        achievements: items,
      };
    },

    async evaluateForUser(
      userId: string,
      trigger: AchievementTriggerHint = "ALL"
    ): Promise<UnlockedAchievementNoticeDto[]> {
      const [definitions, existingUnlocks] = await Promise.all([
        repo.listAchievements({ includeInactive: false }),
        repo.listUserUnlocks(userId),
      ]);

      const unlockedIds = new Set(existingUnlocks.map((u) => u.achievementId));
      const allowedRules = TRIGGER_RULE_MAP[trigger];

      const candidates = definitions.filter((def) => {
        if (unlockedIds.has(def.id)) return false;
        if (allowedRules && !allowedRules.includes(def.ruleType)) return false;
        return true;
      });

      if (candidates.length === 0) {
        return [];
      }

      const metrics = await repo.getUserLearningMetrics(userId);
      const now = nowProvider();
      const newlyUnlocked: UnlockedAchievementNoticeDto[] = [];

      for (const ach of candidates) {
        const progress = computeAchievementProgress(ach, metrics);
        if (progress.current < progress.target) {
          continue;
        }

        const unlockResult = await repo.unlockAchievementIfNew(
          userId,
          ach.id,
          now
        );
        if (!unlockResult.unlockedNow) {
          continue;
        }

        const notice: UnlockedAchievementNoticeDto = {
          id: ach.id,
          slug: ach.slug,
          title: ach.title,
          description: ach.description,
          badgeColor: ach.badgeColor,
          iconName: ach.iconName,
          category: ach.category,
          criteriaText: ach.criteriaText,
          points: ach.points,
          unlockedAt: unlockResult.record.unlockedAt.toISOString(),
        };
        newlyUnlocked.push(notice);

        try {
          await notifications.notifyAchievementUnlocked(userId, {
            id: ach.id,
            slug: ach.slug,
            title: ach.title,
            criteriaText: ach.criteriaText,
          });
        } catch (err) {
          console.error(
            "[ACHIEVEMENT_NOTIFICATION_ERROR]",
            err instanceof Error ? err.message : "Unknown error"
          );
        }

        if (emailDelivery && emailProvider?.sendAchievementUnlockedEmail) {
          const sendAchievementEmail =
            emailProvider.sendAchievementUnlockedEmail.bind(emailProvider);
          try {
            await emailDelivery.dispatchForUser({
              userId,
              templateKey: "ACHIEVEMENT_UNLOCKED",
              dedupeKey: `ach_email:${userId}:${ach.id}`,
              send: (recipient) =>
                sendAchievementEmail(recipient.email, recipient.name, {
                  title: ach.title,
                  description: ach.description,
                  criteriaText: ach.criteriaText,
                  achievementSlug: ach.slug,
                }),
            });
          } catch (err) {
            console.error(
              "[ACHIEVEMENT_EMAIL_ERROR]",
              err instanceof Error ? err.message : "Unknown error"
            );
          }
        }
      }

      return newlyUnlocked;
    },

    // =========================================================================
    // Admin Management (ADMIN only per 08-role-permission-matrix.md)
    // =========================================================================

    async listAdminAchievements(actorRole: Role) {
      if (actorRole !== "ADMIN") {
        throw new ForbiddenError(
          "Only Administrators can manage achievement definitions."
        );
      }
      const rows = await repo.listAchievements({ includeInactive: true });
      return rows.map(mapAdminAchievementDto);
    },

    async createAdminAchievement(input: {
      actorUserId: string;
      actorRole: Role;
      data: CreateAdminAchievementData;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError(
          "Only Administrators can create achievement definitions."
        );
      }
      const existing = await repo.findAchievementBySlugOrId(input.data.slug);
      if (existing) {
        throw new ConflictError(
          `Achievement slug '${input.data.slug}' already exists.`,
          "ACHIEVEMENT_SLUG_EXISTS"
        );
      }
      const created = await repo.createAdminAchievement(
        input.data,
        input.actorUserId
      );
      return mapAdminAchievementDto(created);
    },

    async updateAdminAchievement(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
      data: UpdateAdminAchievementData;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError(
          "Only Administrators can update achievement definitions."
        );
      }
      const existing = await repo.findAchievementBySlugOrId(input.id);
      if (!existing) {
        throw new NotFoundError("Achievement not found.");
      }

      if (input.data.slug && input.data.slug !== existing.slug) {
        const collision = await repo.findAchievementBySlugOrId(input.data.slug);
        if (collision && collision.id !== existing.id) {
          throw new ConflictError(
            `Achievement slug '${input.data.slug}' already exists.`,
            "ACHIEVEMENT_SLUG_EXISTS"
          );
        }
      }

      const ruleChanging =
        (input.data.ruleType !== undefined &&
          input.data.ruleType !== existing.ruleType) ||
        (input.data.threshold !== undefined &&
          input.data.threshold !== existing.threshold) ||
        (input.data.subjectSlug !== undefined &&
          input.data.subjectSlug !== existing.subjectSlug);

      if (existing.unlockedCount > 0 && ruleChanging) {
        throw new ConflictError(
          "Cannot alter unlock rules on an achievement already earned by learners. Deactivate it and create a new milestone instead.",
          "ACHIEVEMENT_LOCKED_BY_UNLOCKS"
        );
      }

      const updated = await repo.updateAdminAchievement(
        existing.id,
        input.data,
        input.actorUserId
      );
      return mapAdminAchievementDto(updated);
    },

    async deleteAdminAchievement(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError(
          "Only Administrators can delete achievement definitions."
        );
      }
      const existing = await repo.findAchievementBySlugOrId(input.id);
      if (!existing) {
        throw new NotFoundError("Achievement not found.");
      }
      if (existing.unlockedCount > 0) {
        throw new ConflictError(
          "This achievement has already been unlocked by learners. Deactivate it (isActive: false) instead of deleting historical records.",
          "ACHIEVEMENT_HAS_UNLOCKS"
        );
      }
      await repo.deleteAdminAchievement(existing.id, input.actorUserId);
    },
  };
}
