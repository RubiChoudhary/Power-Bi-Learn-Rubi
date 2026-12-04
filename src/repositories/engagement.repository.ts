import type {
  AchievementRuleType,
  EmailDeliveryStatus,
  NotificationType,
  Prisma,
  PrismaClient,
} from "@prisma/client";
import type {
  EmailDeliveryStore,
  EmailRecipientLookup,
} from "@/services/emailDelivery.service";
import type {
  AdminAchievementDto,
  EmailDeliveryLogDto,
  EmailTemplateKey,
  NotificationDto,
  NotificationPreferencesDto,
} from "@/types/engagement";

export interface InternalAchievementRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  badgeColor: string;
  iconName: string;
  category: string;
  criteriaText: string;
  ruleType: AchievementRuleType;
  threshold: number;
  subjectSlug: string | null;
  points: number;
  isActive: boolean;
  sortOrder: number;
  unlockedCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserUnlockRecord {
  achievementId: string;
  unlockedAt: Date;
}

export interface UserLearningMetrics {
  completedLessonsCount: number;
  passedQuizzesCount: number;
  solvedChallengesCount: number;
  completedProjectsCount: number;
  practicedInterviewsCount: number;
  completedLessonsBySubject: Record<string, number>;
  totalPublishedLessonsBySubject: Record<string, number>;
  currentStreak: number;
  longestStreak: number;
}

export interface CreateAdminAchievementData {
  slug: string;
  title: string;
  description: string;
  badgeColor: string;
  iconName: string;
  category: string;
  criteriaText: string;
  ruleType: AchievementRuleType;
  threshold: number;
  subjectSlug?: string | null;
  points: number;
  isActive: boolean;
  sortOrder: number;
}

export type UpdateAdminAchievementData = Partial<CreateAdminAchievementData>;

export interface NotificationCreateInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  linkUrl: string | null;
  entityType: string | null;
  entityId: string | null;
  dedupeKey: string | null;
}

export interface EngagementRepository {
  // Achievements
  listAchievements(options: { includeInactive?: boolean }): Promise<InternalAchievementRecord[]>;
  findAchievementBySlugOrId(idOrSlug: string): Promise<InternalAchievementRecord | null>;
  listUserUnlocks(userId: string): Promise<UserUnlockRecord[]>;
  getUserLearningMetrics(userId: string): Promise<UserLearningMetrics>;
  unlockAchievementIfNew(
    userId: string,
    achievementId: string,
    unlockedAt: Date
  ): Promise<{ unlockedNow: boolean; record: UserUnlockRecord }>;

  // Admin Achievements
  createAdminAchievement(
    data: CreateAdminAchievementData,
    actorUserId: string
  ): Promise<InternalAchievementRecord>;
  updateAdminAchievement(
    id: string,
    data: UpdateAdminAchievementData,
    actorUserId: string
  ): Promise<InternalAchievementRecord>;
  deleteAdminAchievement(id: string, actorUserId: string): Promise<void>;

  // Notifications
  createNotificationIfAbsent(
    input: NotificationCreateInput,
    now: Date
  ): Promise<{ created: boolean; notification: NotificationDto }>;
  listNotifications(
    userId: string,
    query: {
      unreadOnly: boolean;
      type?: NotificationType;
      page: number;
      limit: number;
    }
  ): Promise<{ items: NotificationDto[]; total: number; unreadCount: number }>;
  getUnreadCount(userId: string): Promise<number>;
  findNotificationOwnerAndRecord(
    id: string
  ): Promise<{ userId: string; notification: NotificationDto } | null>;
  setNotificationRead(
    id: string,
    read: boolean,
    now: Date
  ): Promise<NotificationDto>;
  markAllNotificationsRead(userId: string, now: Date): Promise<number>;
  deleteNotification(id: string): Promise<void>;

  // Notification Preferences
  getOrCreatePreferences(userId: string): Promise<NotificationPreferencesDto>;
  updatePreferences(
    userId: string,
    input: Partial<{
      emailAchievementAlerts: boolean;
      emailMilestoneAlerts: boolean;
      emailStreakReminders: boolean;
      emailWeeklyDigest: boolean;
      emailProductAnnouncements: boolean;
      inAppToasts: boolean;
      inAppAchievementAlerts: boolean;
    }>
  ): Promise<NotificationPreferencesDto>;

  // Recipient lookup + Email Delivery Store
  getRecipientForEmail(userId: string): Promise<EmailRecipientLookup | null>;
  emailStore: EmailDeliveryStore;
}

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === "P2002"
  );
}

export function mapAdminAchievementDto(
  row: InternalAchievementRecord
): AdminAchievementDto {
  return {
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
    ruleType: row.ruleType,
    threshold: row.threshold,
    subjectSlug: row.subjectSlug,
    isActive: row.isActive,
    unlockedCount: row.unlockedCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function mapNotificationRow(row: {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  linkUrl: string | null;
  entityType: string | null;
  entityId: string | null;
  readAt: Date | null;
  createdAt: Date;
}): NotificationDto {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    body: row.body,
    linkUrl: row.linkUrl,
    entityType: row.entityType,
    entityId: row.entityId,
    read: row.readAt !== null,
    readAt: row.readAt ? row.readAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapPreferenceRow(row: {
  emailAchievementAlerts: boolean;
  emailMilestoneAlerts: boolean;
  emailStreakReminders: boolean;
  emailWeeklyDigest: boolean;
  emailProductAnnouncements: boolean;
  inAppToasts: boolean;
  inAppAchievementAlerts: boolean;
  updatedAt: Date;
}): NotificationPreferencesDto {
  return {
    emailAchievementAlerts: row.emailAchievementAlerts,
    emailMilestoneAlerts: row.emailMilestoneAlerts,
    emailStreakReminders: row.emailStreakReminders,
    emailWeeklyDigest: row.emailWeeklyDigest,
    emailProductAnnouncements: row.emailProductAnnouncements,
    inAppToasts: row.inAppToasts,
    inAppAchievementAlerts: row.inAppAchievementAlerts,
    accountSecurityEmailsLocked: true,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function mapEmailLogRow(row: {
  id: string;
  userId: string | null;
  templateKey: string;
  dedupeKey: string | null;
  status: EmailDeliveryStatus;
  attempts: number;
  provider: string;
  lastError: string | null;
  sentAt: Date | null;
  createdAt: Date;
}): EmailDeliveryLogDto {
  return {
    id: row.id,
    userId: row.userId,
    templateKey: row.templateKey,
    dedupeKey: row.dedupeKey,
    status: row.status,
    attempts: row.attempts,
    provider: row.provider,
    lastError: row.lastError,
    sentAt: row.sentAt ? row.sentAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

const ACHIEVEMENT_SELECT = {
  id: true,
  slug: true,
  title: true,
  description: true,
  badgeColor: true,
  iconName: true,
  category: true,
  criteriaText: true,
  ruleType: true,
  threshold: true,
  subjectSlug: true,
  points: true,
  isActive: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: { unlocks: true },
  },
} satisfies Prisma.AchievementSelect;

type RawAchievementRow = Prisma.AchievementGetPayload<{
  select: typeof ACHIEVEMENT_SELECT;
}>;

function toInternalAchievement(row: RawAchievementRow): InternalAchievementRecord {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    badgeColor: row.badgeColor,
    iconName: row.iconName,
    category: row.category,
    criteriaText: row.criteriaText,
    ruleType: row.ruleType,
    threshold: row.threshold,
    subjectSlug: row.subjectSlug,
    points: row.points,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    unlockedCount: row._count.unlocks,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function createPrismaEngagementRepository(
  prisma: PrismaClient
): EngagementRepository {
  const emailStore: EmailDeliveryStore = {
    async findByDedupeKey(dedupeKey: string) {
      const row = await prisma.emailDeliveryLog.findUnique({
        where: { dedupeKey },
      });
      return row ? mapEmailLogRow(row) : null;
    },

    async findById(id: string) {
      const row = await prisma.emailDeliveryLog.findUnique({ where: { id } });
      return row ? mapEmailLogRow(row) : null;
    },

    async claimOrGetDelivery(input: {
      userId: string | null;
      templateKey: EmailTemplateKey;
      dedupeKey: string;
      provider: string;
    }) {
      const existing = await prisma.emailDeliveryLog.findUnique({
        where: { dedupeKey: input.dedupeKey },
      });

      if (existing) {
        if (existing.status === "SENT" || existing.status === "SKIPPED") {
          return { log: mapEmailLogRow(existing), alreadyProcessed: true };
        }
        const updated = await prisma.emailDeliveryLog.update({
          where: { id: existing.id },
          data: {
            status: "PENDING",
            attempts: { increment: 1 },
          },
        });
        return { log: mapEmailLogRow(updated), alreadyProcessed: false };
      }

      try {
        const created = await prisma.emailDeliveryLog.create({
          data: {
            userId: input.userId,
            templateKey: input.templateKey,
            dedupeKey: input.dedupeKey,
            status: "PENDING",
            attempts: 1,
            provider: input.provider,
          },
        });
        return { log: mapEmailLogRow(created), alreadyProcessed: false };
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          const raced = await prisma.emailDeliveryLog.findUnique({
            where: { dedupeKey: input.dedupeKey },
          });
          if (raced) {
            return { log: mapEmailLogRow(raced), alreadyProcessed: true };
          }
        }
        throw err;
      }
    },

    async finalizeDelivery(input: {
      id: string;
      status: EmailDeliveryStatus;
      lastError: string | null;
      sentAt: Date | null;
    }) {
      const updated = await prisma.emailDeliveryLog.update({
        where: { id: input.id },
        data: {
          status: input.status,
          lastError: input.lastError,
          sentAt: input.sentAt,
        },
      });
      return mapEmailLogRow(updated);
    },
  };

  return {
    async listAchievements(options) {
      const rows = await prisma.achievement.findMany({
        where: options.includeInactive ? undefined : { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        select: ACHIEVEMENT_SELECT,
      });
      return rows.map(toInternalAchievement);
    },

    async findAchievementBySlugOrId(idOrSlug: string) {
      const row = await prisma.achievement.findFirst({
        where: {
          OR: [{ id: idOrSlug }, { slug: idOrSlug }],
        },
        select: ACHIEVEMENT_SELECT,
      });
      return row ? toInternalAchievement(row) : null;
    },

    async listUserUnlocks(userId: string) {
      return prisma.userAchievement.findMany({
        where: { userId },
        select: { achievementId: true, unlockedAt: true },
      });
    },

    async getUserLearningMetrics(userId: string): Promise<UserLearningMetrics> {
      const [
        completedLessonsRows,
        publishedLessonsGrouped,
        passedQuizAttempts,
        solvedPracticeRows,
        completedProjectsCount,
        practicedInterviewsCount,
        streakRow,
      ] = await Promise.all([
        prisma.lessonProgress.findMany({
          where: {
            userId,
            status: "COMPLETED",
            lesson: {
              deletedAt: null,
              status: "PUBLISHED",
              subject: { status: "PUBLISHED" },
            },
          },
          select: {
            lesson: {
              select: {
                subject: { select: { slug: true } },
              },
            },
          },
        }),
        prisma.lesson.findMany({
          where: {
            deletedAt: null,
            status: "PUBLISHED",
            subject: { status: "PUBLISHED" },
          },
          select: {
            subject: { select: { slug: true } },
          },
        }),
        prisma.quizAttempt.findMany({
          where: {
            userId,
            status: "SUBMITTED",
            passed: true,
            quiz: {
              status: "PUBLISHED",
              lesson: {
                deletedAt: null,
                status: "PUBLISHED",
                subject: { status: "PUBLISHED" },
              },
            },
          },
          distinct: ["quizId"],
          select: { quizId: true },
        }),
        prisma.practiceSubmission.findMany({
          where: {
            userId,
            isCorrect: true,
            challenge: { status: "PUBLISHED" },
          },
          distinct: ["challengeId"],
          select: { challengeId: true },
        }),
        prisma.projectProgress.count({
          where: {
            userId,
            status: "COMPLETED",
            project: { status: "PUBLISHED" },
          },
        }),
        prisma.userInterviewPractice.count({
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
        }),
        prisma.learningStreak.findUnique({
          where: { userId },
          select: { currentStreak: true, longestStreak: true },
        }),
      ]);

      const completedLessonsBySubject: Record<string, number> = {};
      for (const row of completedLessonsRows) {
        const slug = row.lesson.subject.slug;
        completedLessonsBySubject[slug] =
          (completedLessonsBySubject[slug] ?? 0) + 1;
      }

      const totalPublishedLessonsBySubject: Record<string, number> = {};
      for (const row of publishedLessonsGrouped) {
        const slug = row.subject.slug;
        totalPublishedLessonsBySubject[slug] =
          (totalPublishedLessonsBySubject[slug] ?? 0) + 1;
      }

      return {
        completedLessonsCount: completedLessonsRows.length,
        passedQuizzesCount: passedQuizAttempts.length,
        solvedChallengesCount: solvedPracticeRows.length,
        completedProjectsCount,
        practicedInterviewsCount,
        completedLessonsBySubject,
        totalPublishedLessonsBySubject,
        currentStreak: streakRow?.currentStreak ?? 0,
        longestStreak: streakRow?.longestStreak ?? 0,
      };
    },

    async unlockAchievementIfNew(userId, achievementId, unlockedAt) {
      try {
        const created = await prisma.userAchievement.create({
          data: {
            userId,
            achievementId,
            unlockedAt,
          },
          select: { achievementId: true, unlockedAt: true },
        });
        return { unlockedNow: true, record: created };
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          const existing = await prisma.userAchievement.findUnique({
            where: { userId_achievementId: { userId, achievementId } },
            select: { achievementId: true, unlockedAt: true },
          });
          if (existing) {
            return { unlockedNow: false, record: existing };
          }
        }
        throw err;
      }
    },

    async createAdminAchievement(data, actorUserId) {
      return prisma.$transaction(async (tx) => {
        const created = await tx.achievement.create({
          data: {
            slug: data.slug,
            title: data.title,
            description: data.description,
            badgeColor: data.badgeColor,
            iconName: data.iconName,
            category: data.category,
            criteriaText: data.criteriaText,
            ruleType: data.ruleType,
            threshold: data.threshold,
            subjectSlug: data.subjectSlug ?? null,
            points: data.points,
            isActive: data.isActive,
            sortOrder: data.sortOrder,
          },
          select: ACHIEVEMENT_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "ACHIEVEMENT_CREATED",
            entityType: "Achievement",
            entityId: created.id,
            metadata: { slug: created.slug, ruleType: created.ruleType },
          },
        });

        return toInternalAchievement(created);
      });
    },

    async updateAdminAchievement(id, data, actorUserId) {
      return prisma.$transaction(async (tx) => {
        const updated = await tx.achievement.update({
          where: { id },
          data: {
            ...(data.slug !== undefined ? { slug: data.slug } : {}),
            ...(data.title !== undefined ? { title: data.title } : {}),
            ...(data.description !== undefined
              ? { description: data.description }
              : {}),
            ...(data.badgeColor !== undefined
              ? { badgeColor: data.badgeColor }
              : {}),
            ...(data.iconName !== undefined ? { iconName: data.iconName } : {}),
            ...(data.category !== undefined ? { category: data.category } : {}),
            ...(data.criteriaText !== undefined
              ? { criteriaText: data.criteriaText }
              : {}),
            ...(data.ruleType !== undefined ? { ruleType: data.ruleType } : {}),
            ...(data.threshold !== undefined ? { threshold: data.threshold } : {}),
            ...(data.subjectSlug !== undefined
              ? { subjectSlug: data.subjectSlug }
              : {}),
            ...(data.points !== undefined ? { points: data.points } : {}),
            ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
            ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
          },
          select: ACHIEVEMENT_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "ACHIEVEMENT_UPDATED",
            entityType: "Achievement",
            entityId: id,
            metadata: { updatedFields: Object.keys(data) },
          },
        });

        return toInternalAchievement(updated);
      });
    },

    async deleteAdminAchievement(id, actorUserId) {
      await prisma.$transaction(async (tx) => {
        await tx.achievement.delete({ where: { id } });
        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "ACHIEVEMENT_DELETED",
            entityType: "Achievement",
            entityId: id,
          },
        });
      });
    },

    async createNotificationIfAbsent(input, now) {
      if (input.dedupeKey) {
        const existing = await prisma.notification.findUnique({
          where: {
            userId_dedupeKey: {
              userId: input.userId,
              dedupeKey: input.dedupeKey,
            },
          },
        });
        if (existing) {
          return { created: false, notification: mapNotificationRow(existing) };
        }
      }

      try {
        const created = await prisma.notification.create({
          data: {
            userId: input.userId,
            type: input.type,
            title: input.title,
            body: input.body,
            linkUrl: input.linkUrl,
            entityType: input.entityType,
            entityId: input.entityId,
            dedupeKey: input.dedupeKey,
            createdAt: now,
          },
        });
        return { created: true, notification: mapNotificationRow(created) };
      } catch (err) {
        if (isUniqueConstraintError(err) && input.dedupeKey) {
          const raced = await prisma.notification.findUnique({
            where: {
              userId_dedupeKey: {
                userId: input.userId,
                dedupeKey: input.dedupeKey,
              },
            },
          });
          if (raced) {
            return { created: false, notification: mapNotificationRow(raced) };
          }
        }
        throw err;
      }
    },

    async listNotifications(userId, query) {
      const where: Prisma.NotificationWhereInput = {
        userId,
        ...(query.unreadOnly ? { readAt: null } : {}),
        ...(query.type ? { type: query.type } : {}),
      };

      const [rows, total, unreadCount] = await Promise.all([
        prisma.notification.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (query.page - 1) * query.limit,
          take: query.limit,
        }),
        prisma.notification.count({ where }),
        prisma.notification.count({ where: { userId, readAt: null } }),
      ]);

      return {
        items: rows.map(mapNotificationRow),
        total,
        unreadCount,
      };
    },

    async getUnreadCount(userId) {
      return prisma.notification.count({
        where: { userId, readAt: null },
      });
    },

    async findNotificationOwnerAndRecord(id) {
      const row = await prisma.notification.findUnique({ where: { id } });
      if (!row) return null;
      return {
        userId: row.userId,
        notification: mapNotificationRow(row),
      };
    },

    async setNotificationRead(id, read, now) {
      const updated = await prisma.notification.update({
        where: { id },
        data: { readAt: read ? now : null },
      });
      return mapNotificationRow(updated);
    },

    async markAllNotificationsRead(userId, now) {
      const res = await prisma.notification.updateMany({
        where: { userId, readAt: null },
        data: { readAt: now },
      });
      return res.count;
    },

    async deleteNotification(id) {
      await prisma.notification.delete({ where: { id } });
    },

    async getOrCreatePreferences(userId) {
      const row = await prisma.userPreference.upsert({
        where: { userId },
        create: { userId },
        update: {},
      });
      return mapPreferenceRow(row);
    },

    async updatePreferences(userId, input) {
      const row = await prisma.userPreference.upsert({
        where: { userId },
        create: {
          userId,
          ...(input.emailAchievementAlerts !== undefined
            ? { emailAchievementAlerts: input.emailAchievementAlerts }
            : {}),
          ...(input.emailMilestoneAlerts !== undefined
            ? { emailMilestoneAlerts: input.emailMilestoneAlerts }
            : {}),
          ...(input.emailStreakReminders !== undefined
            ? { emailStreakReminders: input.emailStreakReminders }
            : {}),
          ...(input.emailWeeklyDigest !== undefined
            ? { emailWeeklyDigest: input.emailWeeklyDigest }
            : {}),
          ...(input.emailProductAnnouncements !== undefined
            ? { emailProductAnnouncements: input.emailProductAnnouncements }
            : {}),
          ...(input.inAppToasts !== undefined
            ? { inAppToasts: input.inAppToasts }
            : {}),
          ...(input.inAppAchievementAlerts !== undefined
            ? { inAppAchievementAlerts: input.inAppAchievementAlerts }
            : {}),
        },
        update: {
          ...(input.emailAchievementAlerts !== undefined
            ? { emailAchievementAlerts: input.emailAchievementAlerts }
            : {}),
          ...(input.emailMilestoneAlerts !== undefined
            ? { emailMilestoneAlerts: input.emailMilestoneAlerts }
            : {}),
          ...(input.emailStreakReminders !== undefined
            ? { emailStreakReminders: input.emailStreakReminders }
            : {}),
          ...(input.emailWeeklyDigest !== undefined
            ? { emailWeeklyDigest: input.emailWeeklyDigest }
            : {}),
          ...(input.emailProductAnnouncements !== undefined
            ? { emailProductAnnouncements: input.emailProductAnnouncements }
            : {}),
          ...(input.inAppToasts !== undefined
            ? { inAppToasts: input.inAppToasts }
            : {}),
          ...(input.inAppAchievementAlerts !== undefined
            ? { inAppAchievementAlerts: input.inAppAchievementAlerts }
            : {}),
        },
      });
      return mapPreferenceRow(row);
    },

    async getRecipientForEmail(userId) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          status: true,
          deletedAt: true,
          preference: true,
        },
      });
      if (!user || user.deletedAt !== null || user.status !== "ACTIVE") {
        return null;
      }
      const prefs = user.preference
        ? mapPreferenceRow(user.preference)
        : await this.getOrCreatePreferences(userId);
      return {
        userId: user.id,
        email: user.email,
        name: user.name,
        preferences: prefs,
      };
    },

    emailStore,
  };
}
