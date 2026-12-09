import {
  AccountStatus,
  Role,
  type ContentStatus,
  type DifficultyLevel,
  type EmailDeliveryStatus,
  type NotificationType,
  type Prisma,
  type PrismaClient,
} from "@prisma/client";
import type {
  AdminAuditLogDto,
  AdminDashboardStatsDto,
  AdminEmailDeliveryRecordDto,
  AdminNotificationRecordDto,
  AdminUserDetailDto,
  AdminUserListItemDto,
  PlatformSettingsDto,
} from "@/types/admin";

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettingsDto = {
  platformName: "Skill Bloom",
  platformDescription:
    "Interactive self-paced Data Analytics & Power BI learning platform.",
  supportEmail: "support@skillbloom.academy",
  maintenanceMode: false,
  publicRegistrationEnabled: true,
  defaultDailyGoalMinutes: 20,
  defaultQuizPassPct: 60,
  defaultInAppToasts: true,
  defaultEmailAchievementAlerts: true,
  updatedAt: null,
};

const FORBIDDEN_AUDIT_KEY_PATTERN =
  /password|token|secret|apikey|api_key|authorization|cookie/i;

export function scrubAuditMetadata(
  raw: Record<string, unknown> | null | undefined
): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object") return null;
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (FORBIDDEN_AUDIT_KEY_PATTERN.test(k)) {
      clean[k] = "[REDACTED]";
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      clean[k] = scrubAuditMetadata(v as Record<string, unknown>);
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

export interface AdminUserListQueryInput {
  search?: string;
  role?: Role;
  status?: AccountStatus;
  verified?: boolean;
  from?: string;
  to?: string;
  sort: "createdAt" | "name" | "lastLoginAt";
  order: "asc" | "desc";
  page: number;
  limit: number;
}

export interface AdminUserUpdateData {
  name?: string;
  bio?: string | null;
  targetRole?: string | null;
  experienceLevel?: DifficultyLevel | null;
  timezone?: string;
  role?: Role;
  status?: AccountStatus;
}

export interface AdminAuditQueryInput {
  action?: string;
  entityType?: string;
  entityId?: string;
  actorUserId?: string;
  from?: string;
  to?: string;
  page: number;
  limit: number;
}

export interface AdminAnalyticsFilters {
  from?: string;
  to?: string;
  subject?: string;
  difficulty?: DifficultyLevel;
  role?: Role;
  status?: ContentStatus;
  quizId?: string;
  projectId?: string;
  page: number;
  limit: number;
}

export interface AdminRepository {
  // Users
  listUsers(
    query: AdminUserListQueryInput
  ): Promise<{ items: AdminUserListItemDto[]; total: number }>;
  findUserAuthTarget(id: string): Promise<{
    id: string;
    name: string;
    email: string;
    role: Role;
    status: AccountStatus;
    deletedAt: Date | null;
  } | null>;
  countActiveAdmins(): Promise<number>;
  findUserDetail(id: string): Promise<AdminUserDetailDto | null>;
  updateUserAdminTx(input: {
    actorAdminId: string;
    targetUserId: string;
    previousRole: Role;
    previousStatus: AccountStatus;
    data: AdminUserUpdateData;
    revokeSessions: boolean;
    auditAction: string;
    ipAddress?: string;
    correlationId?: string;
  }): Promise<AdminUserListItemDto>;

  // Audit Logs
  listAuditLogs(
    query: AdminAuditQueryInput
  ): Promise<{ items: AdminAuditLogDto[]; total: number }>;
  createAuditLog(input: {
    actorUserId: string | null;
    action: string;
    entityType: string;
    entityId: string;
    metadata?: Record<string, unknown> | null;
    ipAddress?: string | null;
  }): Promise<void>;

  // System Settings
  getPlatformSettings(): Promise<PlatformSettingsDto>;
  updatePlatformSettingsTx(input: {
    actorUserId: string;
    data: Partial<Omit<PlatformSettingsDto, "updatedAt">>;
    ipAddress?: string;
  }): Promise<PlatformSettingsDto>;

  // Analytics & Dashboard
  getDashboardStats(now: Date): Promise<AdminDashboardStatsDto>;
  getUsersAnalytics(filters: AdminAnalyticsFilters): Promise<Record<string, unknown>>;
  getLearningAnalytics(filters: AdminAnalyticsFilters): Promise<Record<string, unknown>>;
  getQuizzesAnalytics(filters: AdminAnalyticsFilters): Promise<Record<string, unknown>>;
  getPracticeAnalytics(filters: AdminAnalyticsFilters): Promise<Record<string, unknown>>;
  getInterviewsAnalytics(filters: AdminAnalyticsFilters): Promise<Record<string, unknown>>;
  getProjectsAnalytics(filters: AdminAnalyticsFilters): Promise<Record<string, unknown>>;
  getAchievementsAnalytics(filters: AdminAnalyticsFilters): Promise<Record<string, unknown>>;

  // Notifications & Announcements
  listAdminNotifications(query: {
    type?: NotificationType;
    unreadOnly: boolean;
    page: number;
    limit: number;
  }): Promise<{ items: AdminNotificationRecordDto[]; total: number }>;
  listEmailDeliveries(query: {
    status?: EmailDeliveryStatus;
    templateKey?: string;
    page: number;
    limit: number;
  }): Promise<{ items: AdminEmailDeliveryRecordDto[]; total: number }>;
  listAnnouncementRecipients(
    audience: "ALL" | "LEARNERS" | "EDITORS" | "VERIFIED_ONLY"
  ): Promise<
    {
      id: string;
      email: string;
      name: string;
      emailProductAnnouncements: boolean;
    }[]
  >;
  createAnnouncementNotifications(input: {
    actorUserId: string;
    announcementKey: string;
    type: NotificationType;
    title: string;
    body: string;
    linkUrl: string | null;
    audience: string;
    recipientIds: string[];
  }): Promise<number>;
}

function buildDateRangeFilter(from?: string, to?: string) {
  if (!from && !to) return undefined;
  return {
    ...(from ? { gte: new Date(from) } : {}),
    ...(to ? { lte: new Date(to) } : {}),
  };
}

export function createPrismaAdminRepository(
  prisma: PrismaClient
): AdminRepository {
  return {
    async listUsers(query) {
      const createdAtFilter = buildDateRangeFilter(query.from, query.to);
      const where: Prisma.UserWhereInput = {
        deletedAt: null,
        ...(query.role ? { role: query.role } : {}),
        ...(query.status ? { status: query.status } : {}),
        ...(query.verified === true ? { emailVerifiedAt: { not: null } } : {}),
        ...(query.verified === false ? { emailVerifiedAt: null } : {}),
        ...(createdAtFilter ? { createdAt: createdAtFilter } : {}),
        ...(query.search
          ? {
              OR: [
                { name: { contains: query.search, mode: "insensitive" } },
                { email: { contains: query.search, mode: "insensitive" } },
              ],
            }
          : {}),
      };

      const orderBy: Prisma.UserOrderByWithRelationInput =
        query.sort === "name"
          ? { name: query.order }
          : query.sort === "lastLoginAt"
          ? { lastLoginAt: query.order }
          : { createdAt: query.order };

      const [rows, total] = await Promise.all([
        prisma.user.findMany({
          where,
          orderBy,
          skip: (query.page - 1) * query.limit,
          take: query.limit,
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            status: true,
            emailVerifiedAt: true,
            lastLoginAt: true,
            createdAt: true,
            streak: { select: { currentStreak: true } },
            _count: {
              select: {
                quizAttempts: true,
                achievements: true,
              },
            },
          },
        }),
        prisma.user.count({ where }),
      ]);

      const userIds = rows.map((r) => r.id);
      const [completedLessonsGrouped, completedProjectsGrouped] =
        userIds.length > 0
          ? await Promise.all([
              prisma.lessonProgress.groupBy({
                by: ["userId"],
                where: { userId: { in: userIds }, status: "COMPLETED" },
                _count: { _all: true },
              }),
              prisma.projectProgress.groupBy({
                by: ["userId"],
                where: { userId: { in: userIds }, status: "COMPLETED" },
                _count: { _all: true },
              }),
            ])
          : [[], []];

      const lessonMap = new Map(
        completedLessonsGrouped.map((r) => [r.userId, r._count._all])
      );
      const projectMap = new Map(
        completedProjectsGrouped.map((r) => [r.userId, r._count._all])
      );

      return {
        items: rows.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          status: u.status,
          emailVerifiedAt: u.emailVerifiedAt
            ? u.emailVerifiedAt.toISOString()
            : null,
          lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
          createdAt: u.createdAt.toISOString(),
          activitySummary: {
            completedLessonsCount: lessonMap.get(u.id) ?? 0,
            quizAttemptsCount: u._count.quizAttempts,
            completedProjectsCount: projectMap.get(u.id) ?? 0,
            unlockedAchievementsCount: u._count.achievements,
            currentStreak: u.streak?.currentStreak ?? 0,
          },
        })),
        total,
      };
    },

    async findUserAuthTarget(id) {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          deletedAt: true,
        },
      });
      if (!user || user.deletedAt !== null) return null;
      return user;
    },

    async countActiveAdmins() {
      return prisma.user.count({
        where: {
          role: Role.ADMIN,
          status: AccountStatus.ACTIVE,
          deletedAt: null,
        },
      });
    },

    async findUserDetail(id) {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          lastLoginAt: true,
          deletedAt: true,
          createdAt: true,
          updatedAt: true,
          profile: {
            select: {
              bio: true,
              targetRole: true,
              experienceLevel: true,
              timezone: true,
            },
          },
        },
      });
      if (!user || user.deletedAt !== null) return null;

      const [
        lessonRows,
        quizRows,
        practiceTotal,
        practiceSolvedRows,
        practicedInterviewsCount,
        mockAttemptsRows,
        projectRows,
        projectSubmissionsCount,
        achievementRows,
        recentActivityRows,
      ] = await Promise.all([
        prisma.lessonProgress.findMany({
          where: { userId: id },
          orderBy: { updatedAt: "desc" },
          select: {
            lessonId: true,
            status: true,
            timeSpentSeconds: true,
            completedAt: true,
            lesson: {
              select: {
                title: true,
                subject: { select: { slug: true } },
              },
            },
          },
        }),
        prisma.quizAttempt.findMany({
          where: { userId: id, status: "SUBMITTED" },
          select: { passed: true, percentage: true },
        }),
        prisma.practiceSubmission.count({ where: { userId: id } }),
        prisma.practiceSubmission.findMany({
          where: { userId: id, isCorrect: true },
          distinct: ["challengeId"],
          select: { challengeId: true },
        }),
        prisma.userInterviewPractice.count({ where: { userId: id } }),
        prisma.interviewAttempt.findMany({
          where: { userId: id, status: "SUBMITTED" },
          select: { percentage: true },
        }),
        prisma.projectProgress.findMany({
          where: { userId: id },
          orderBy: { lastAccessedAt: "desc" },
          select: {
            projectId: true,
            status: true,
            completionPct: true,
            project: { select: { slug: true, title: true } },
          },
        }),
        prisma.projectSubmission.count({ where: { userId: id } }),
        prisma.userAchievement.findMany({
          where: { userId: id },
          orderBy: { unlockedAt: "desc" },
          select: {
            achievement: { select: { title: true } },
          },
        }),
        prisma.learningActivityEvent.findMany({
          where: { userId: id },
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            id: true,
            type: true,
            activityDate: true,
            createdAt: true,
            lesson: { select: { title: true } },
          },
        }),
      ]);

      const completedLessons = lessonRows.filter((l) => l.status === "COMPLETED");
      const inProgressLessons = lessonRows.filter((l) => l.status === "IN_PROGRESS");
      const totalTimeSpentSeconds = lessonRows.reduce(
        (sum, l) => sum + l.timeSpentSeconds,
        0
      );

      const passedQuizCount = quizRows.filter((q) => q.passed).length;
      const avgQuizPct =
        quizRows.length > 0
          ? Math.round(
              quizRows.reduce((s, q) => s + q.percentage, 0) / quizRows.length
            )
          : 0;

      const avgMockPct =
        mockAttemptsRows.length > 0
          ? Math.round(
              mockAttemptsRows.reduce((s, m) => s + m.percentage, 0) /
                mockAttemptsRows.length
            )
          : 0;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerifiedAt: user.emailVerifiedAt
          ? user.emailVerifiedAt.toISOString()
          : null,
        lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
        profile: user.profile,
        lessonProgressSummary: {
          completedCount: completedLessons.length,
          inProgressCount: inProgressLessons.length,
          totalTimeSpentSeconds,
          completedLessons: completedLessons.slice(0, 20).map((l) => ({
            lessonId: l.lessonId,
            lessonTitle: l.lesson.title,
            subjectSlug: l.lesson.subject.slug,
            completedAt: l.completedAt ? l.completedAt.toISOString() : null,
          })),
        },
        quizSummary: {
          attemptsCount: quizRows.length,
          passedCount: passedQuizCount,
          averagePercentage: avgQuizPct,
        },
        practiceSummary: {
          submissionsCount: practiceTotal,
          solvedChallengesCount: practiceSolvedRows.length,
        },
        interviewSummary: {
          practicedQuestionsCount: practicedInterviewsCount,
          mockAttemptsCount: mockAttemptsRows.length,
          averageMockPercentage: avgMockPct,
        },
        projectSummary: {
          startedCount: projectRows.length,
          completedCount: projectRows.filter((p) => p.status === "COMPLETED")
            .length,
          submissionsCount: projectSubmissionsCount,
          projects: projectRows.map((p) => ({
            projectId: p.projectId,
            slug: p.project.slug,
            title: p.project.title,
            status: p.status,
            completionPct: p.completionPct,
          })),
        },
        achievementSummary: {
          unlockedCount: achievementRows.length,
          recentUnlockedTitles: achievementRows
            .slice(0, 6)
            .map((a) => a.achievement.title),
        },
        recentActivity: recentActivityRows.map((ev) => ({
          id: ev.id,
          type: ev.type,
          activityDate: ev.activityDate.toISOString().slice(0, 10),
          lessonTitle: ev.lesson?.title ?? null,
          createdAt: ev.createdAt.toISOString(),
        })),
      };
    },

    async updateUserAdminTx(input) {
      const now = new Date();
      const hasProfileFields =
        input.data.bio !== undefined ||
        input.data.targetRole !== undefined ||
        input.data.experienceLevel !== undefined ||
        input.data.timezone !== undefined;

      const updated = await prisma.$transaction(async (tx) => {
        const user = await tx.user.update({
          where: { id: input.targetUserId },
          data: {
            ...(input.data.name !== undefined ? { name: input.data.name } : {}),
            ...(input.data.role !== undefined ? { role: input.data.role } : {}),
            ...(input.data.status !== undefined
              ? { status: input.data.status }
              : {}),
            ...(hasProfileFields
              ? {
                  profile: {
                    upsert: {
                      create: {
                        bio: input.data.bio ?? null,
                        targetRole: input.data.targetRole ?? null,
                        experienceLevel: input.data.experienceLevel ?? null,
                        timezone: input.data.timezone ?? "UTC",
                      },
                      update: {
                        ...(input.data.bio !== undefined
                          ? { bio: input.data.bio }
                          : {}),
                        ...(input.data.targetRole !== undefined
                          ? { targetRole: input.data.targetRole }
                          : {}),
                        ...(input.data.experienceLevel !== undefined
                          ? { experienceLevel: input.data.experienceLevel }
                          : {}),
                        ...(input.data.timezone !== undefined
                          ? { timezone: input.data.timezone }
                          : {}),
                      },
                    },
                  },
                }
              : {}),
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            status: true,
            emailVerifiedAt: true,
            lastLoginAt: true,
            createdAt: true,
            streak: { select: { currentStreak: true } },
            _count: {
              select: {
                quizAttempts: true,
                achievements: true,
              },
            },
          },
        });

        if (input.revokeSessions) {
          await tx.session.updateMany({
            where: { userId: input.targetUserId, revokedAt: null },
            data: { revokedAt: now },
          });
        }

        await tx.auditLog.create({
          data: {
            actorUserId: input.actorAdminId,
            action: input.auditAction,
            entityType: "User",
            entityId: input.targetUserId,
            ipAddress: input.ipAddress ?? null,
            metadata: {
              previousRole: input.previousRole,
              newRole: user.role,
              previousStatus: input.previousStatus,
              newStatus: user.status,
              sessionsRevoked: input.revokeSessions,
              updatedFields: Object.keys(input.data),
              ...(input.correlationId
                ? { correlationId: input.correlationId }
                : {}),
            } as Prisma.InputJsonValue,
          },
        });

        return user;
      });

      const [completedLessonsCount, completedProjectsCount] = await Promise.all([
        prisma.lessonProgress.count({
          where: { userId: updated.id, status: "COMPLETED" },
        }),
        prisma.projectProgress.count({
          where: { userId: updated.id, status: "COMPLETED" },
        }),
      ]);

      return {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        status: updated.status,
        emailVerifiedAt: updated.emailVerifiedAt
          ? updated.emailVerifiedAt.toISOString()
          : null,
        lastLoginAt: updated.lastLoginAt
          ? updated.lastLoginAt.toISOString()
          : null,
        createdAt: updated.createdAt.toISOString(),
        activitySummary: {
          completedLessonsCount,
          quizAttemptsCount: updated._count.quizAttempts,
          completedProjectsCount,
          unlockedAchievementsCount: updated._count.achievements,
          currentStreak: updated.streak?.currentStreak ?? 0,
        },
      };
    },

    async listAuditLogs(query) {
      const createdAtFilter = buildDateRangeFilter(query.from, query.to);
      const where: Prisma.AuditLogWhereInput = {
        ...(query.action
          ? { action: { contains: query.action, mode: "insensitive" } }
          : {}),
        ...(query.entityType ? { entityType: query.entityType } : {}),
        ...(query.entityId ? { entityId: query.entityId } : {}),
        ...(query.actorUserId ? { actorUserId: query.actorUserId } : {}),
        ...(createdAtFilter ? { createdAt: createdAtFilter } : {}),
      };

      const [rows, total] = await Promise.all([
        prisma.auditLog.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (query.page - 1) * query.limit,
          take: query.limit,
          select: {
            id: true,
            action: true,
            entityType: true,
            entityId: true,
            metadata: true,
            ipAddress: true,
            createdAt: true,
            actorUser: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        }),
        prisma.auditLog.count({ where }),
      ]);

      return {
        items: rows.map((r) => ({
          id: r.id,
          action: r.action,
          entityType: r.entityType,
          entityId: r.entityId,
          metadata: scrubAuditMetadata(
            r.metadata as Record<string, unknown> | null
          ),
          ipAddress: r.ipAddress,
          createdAt: r.createdAt.toISOString(),
          actor: r.actorUser,
        })),
        total,
      };
    },

    async createAuditLog(input) {
      await prisma.auditLog.create({
        data: {
          actorUserId: input.actorUserId,
          action: input.action,
          entityType: input.entityType,
          entityId: input.entityId,
          metadata: scrubAuditMetadata(
            input.metadata ?? null
          ) as Prisma.InputJsonValue,
          ipAddress: input.ipAddress ?? null,
        },
      });
    },

    async getPlatformSettings() {
      const row = await prisma.systemSetting.findUnique({
        where: { key: "platform_config" },
      });
      if (!row || typeof row.value !== "object" || row.value === null) {
        return { ...DEFAULT_PLATFORM_SETTINGS };
      }
      const val = row.value as Record<string, unknown>;
      return {
        platformName:
          typeof val.platformName === "string"
            ? val.platformName
            : DEFAULT_PLATFORM_SETTINGS.platformName,
        platformDescription:
          typeof val.platformDescription === "string"
            ? val.platformDescription
            : DEFAULT_PLATFORM_SETTINGS.platformDescription,
        supportEmail:
          typeof val.supportEmail === "string"
            ? val.supportEmail
            : DEFAULT_PLATFORM_SETTINGS.supportEmail,
        maintenanceMode:
          typeof val.maintenanceMode === "boolean"
            ? val.maintenanceMode
            : DEFAULT_PLATFORM_SETTINGS.maintenanceMode,
        publicRegistrationEnabled:
          typeof val.publicRegistrationEnabled === "boolean"
            ? val.publicRegistrationEnabled
            : DEFAULT_PLATFORM_SETTINGS.publicRegistrationEnabled,
        defaultDailyGoalMinutes:
          typeof val.defaultDailyGoalMinutes === "number"
            ? val.defaultDailyGoalMinutes
            : DEFAULT_PLATFORM_SETTINGS.defaultDailyGoalMinutes,
        defaultQuizPassPct:
          typeof val.defaultQuizPassPct === "number"
            ? val.defaultQuizPassPct
            : DEFAULT_PLATFORM_SETTINGS.defaultQuizPassPct,
        defaultInAppToasts:
          typeof val.defaultInAppToasts === "boolean"
            ? val.defaultInAppToasts
            : DEFAULT_PLATFORM_SETTINGS.defaultInAppToasts,
        defaultEmailAchievementAlerts:
          typeof val.defaultEmailAchievementAlerts === "boolean"
            ? val.defaultEmailAchievementAlerts
            : DEFAULT_PLATFORM_SETTINGS.defaultEmailAchievementAlerts,
        updatedAt: row.updatedAt.toISOString(),
      };
    },

    async updatePlatformSettingsTx({ actorUserId, data, ipAddress }) {
      const current = await this.getPlatformSettings();
      const merged = {
        platformName: data.platformName ?? current.platformName,
        platformDescription:
          data.platformDescription ?? current.platformDescription,
        supportEmail: data.supportEmail ?? current.supportEmail,
        maintenanceMode: data.maintenanceMode ?? current.maintenanceMode,
        publicRegistrationEnabled:
          data.publicRegistrationEnabled ?? current.publicRegistrationEnabled,
        defaultDailyGoalMinutes:
          data.defaultDailyGoalMinutes ?? current.defaultDailyGoalMinutes,
        defaultQuizPassPct: data.defaultQuizPassPct ?? current.defaultQuizPassPct,
        defaultInAppToasts:
          data.defaultInAppToasts ?? current.defaultInAppToasts,
        defaultEmailAchievementAlerts:
          data.defaultEmailAchievementAlerts ??
          current.defaultEmailAchievementAlerts,
      };

      const saved = await prisma.$transaction(async (tx) => {
        const setting = await tx.systemSetting.upsert({
          where: { key: "platform_config" },
          create: {
            key: "platform_config",
            value: merged as Prisma.InputJsonValue,
            updatedById: actorUserId,
          },
          update: {
            value: merged as Prisma.InputJsonValue,
            updatedById: actorUserId,
          },
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "SYSTEM_SETTINGS_UPDATED",
            entityType: "SystemSetting",
            entityId: "platform_config",
            ipAddress: ipAddress ?? null,
            metadata: {
              updatedKeys: Object.keys(data),
            },
          },
        });

        return setting;
      });

      return {
        ...merged,
        updatedAt: saved.updatedAt.toISOString(),
      };
    },

    async getDashboardStats(now) {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const [
        totalUsers,
        activeUsers,
        suspendedUsers,
        newLast30Days,
        roleGroups,
        publishedSubjects,
        publishedLessons,
        lessonCompletions,
        lessonsInProgress,
        avgLessonAgg,
        bookmarksCount,
        quizAttemptsCount,
        quizPassCount,
        quizAvgAgg,
        practiceSubmissionsCount,
        practiceCorrectCount,
        interviewAttemptGroups,
        interviewAvgAgg,
        practicedMarkersCount,
        publishedProjects,
        projectGroups,
        projectSubmissionsCount,
        activeAchievements,
        totalAchievementsUnlocked,
        topAchievementGroups,
        totalNotifications,
        unreadNotifications,
        emailGroups,
      ] = await Promise.all([
        prisma.user.count({ where: { deletedAt: null } }),
        prisma.user.count({ where: { deletedAt: null, status: "ACTIVE" } }),
        prisma.user.count({ where: { deletedAt: null, status: "SUSPENDED" } }),
        prisma.user.count({
          where: { deletedAt: null, createdAt: { gte: thirtyDaysAgo } },
        }),
        prisma.user.groupBy({
          by: ["role"],
          where: { deletedAt: null },
          _count: { _all: true },
        }),
        prisma.subject.count({ where: { status: "PUBLISHED" } }),
        prisma.lesson.count({
          where: {
            deletedAt: null,
            status: "PUBLISHED",
            subject: { status: "PUBLISHED" },
          },
        }),
        prisma.lessonProgress.count({
          where: {
            status: "COMPLETED",
            lesson: {
              deletedAt: null,
              status: "PUBLISHED",
              subject: { status: "PUBLISHED" },
            },
          },
        }),
        prisma.lessonProgress.count({
          where: {
            status: "IN_PROGRESS",
            lesson: {
              deletedAt: null,
              status: "PUBLISHED",
              subject: { status: "PUBLISHED" },
            },
          },
        }),
        prisma.lessonProgress.aggregate({
          where: {
            lesson: {
              deletedAt: null,
              status: "PUBLISHED",
              subject: { status: "PUBLISHED" },
            },
          },
          _avg: { readingProgressPct: true },
        }),
        prisma.bookmark.count({
          where: {
            lesson: {
              deletedAt: null,
              status: "PUBLISHED",
              subject: { status: "PUBLISHED" },
            },
          },
        }),
        prisma.quizAttempt.count({
          where: {
            status: "SUBMITTED",
            quiz: { status: "PUBLISHED", lesson: { deletedAt: null, status: "PUBLISHED" } },
          },
        }),
        prisma.quizAttempt.count({
          where: {
            status: "SUBMITTED",
            passed: true,
            quiz: { status: "PUBLISHED", lesson: { deletedAt: null, status: "PUBLISHED" } },
          },
        }),
        prisma.quizAttempt.aggregate({
          where: {
            status: "SUBMITTED",
            quiz: { status: "PUBLISHED", lesson: { deletedAt: null, status: "PUBLISHED" } },
          },
          _avg: { percentage: true },
        }),
        prisma.practiceSubmission.count({
          where: { challenge: { status: "PUBLISHED" } },
        }),
        prisma.practiceSubmission.count({
          where: { isCorrect: true, challenge: { status: "PUBLISHED" } },
        }),
        prisma.interviewAttempt.groupBy({
          by: ["mode"],
          where: { status: "SUBMITTED" },
          _count: { _all: true },
        }),
        prisma.interviewAttempt.aggregate({
          where: { status: "SUBMITTED" },
          _avg: { percentage: true },
        }),
        prisma.userInterviewPractice.count({
          where: { question: { status: "PUBLISHED" } },
        }),
        prisma.project.count({ where: { status: "PUBLISHED" } }),
        prisma.projectProgress.groupBy({
          by: ["status"],
          where: { project: { status: "PUBLISHED" } },
          _count: { _all: true },
        }),
        prisma.projectSubmission.count({
          where: { project: { status: "PUBLISHED" } },
        }),
        prisma.achievement.count({ where: { isActive: true } }),
        prisma.userAchievement.count(),
        prisma.userAchievement.groupBy({
          by: ["achievementId"],
          _count: { _all: true },
          orderBy: { _count: { achievementId: "desc" } },
          take: 5,
        }),
        prisma.notification.count(),
        prisma.notification.count({ where: { readAt: null } }),
        prisma.emailDeliveryLog.groupBy({
          by: ["status"],
          _count: { _all: true },
        }),
      ]);

      const byRole = { LEARNER: 0, CONTENT_EDITOR: 0, ADMIN: 0 };
      for (const rg of roleGroups) {
        byRole[rg.role] = rg._count._all;
      }

      let mcqAttempts = 0;
      let mockAttempts = 0;
      for (const ig of interviewAttemptGroups) {
        if (ig.mode === "LESSON_QUICK_CHECK") mcqAttempts = ig._count._all;
        if (ig.mode === "MOCK_QUIZ") mockAttempts = ig._count._all;
      }

      let projInProgress = 0;
      let projCompleted = 0;
      let projTotalStarts = 0;
      for (const pg of projectGroups) {
        projTotalStarts += pg._count._all;
        if (pg.status === "IN_PROGRESS") projInProgress = pg._count._all;
        if (pg.status === "COMPLETED") projCompleted = pg._count._all;
      }

      const topAchIds = topAchievementGroups.map((t) => t.achievementId);
      const topAchDefs =
        topAchIds.length > 0
          ? await prisma.achievement.findMany({
              where: { id: { in: topAchIds } },
              select: { id: true, slug: true, title: true },
            })
          : [];
      const topAchMap = new Map(topAchDefs.map((d) => [d.id, d]));

      let emailSent = 0;
      let emailFailed = 0;
      let emailSkipped = 0;
      for (const eg of emailGroups) {
        if (eg.status === "SENT") emailSent = eg._count._all;
        if (eg.status === "FAILED") emailFailed = eg._count._all;
        if (eg.status === "SKIPPED") emailSkipped = eg._count._all;
      }

      return {
        generatedAt: now.toISOString(),
        users: {
          total: totalUsers,
          active: activeUsers,
          suspended: suspendedUsers,
          newLast30Days,
          byRole,
        },
        learning: {
          publishedSubjects,
          publishedLessons,
          lessonCompletions,
          lessonsInProgress,
          averageReadingProgressPct: Math.round(
            avgLessonAgg._avg.readingProgressPct ?? 0
          ),
          bookmarksCount,
        },
        quizzesAndPractice: {
          quizAttempts: quizAttemptsCount,
          averageQuizScorePct: Math.round(quizAvgAgg._avg.percentage ?? 0),
          quizPassCount,
          practiceSubmissions: practiceSubmissionsCount,
          practiceCorrectCount,
        },
        interviews: {
          totalAttempts: mcqAttempts + mockAttempts,
          mcqAttempts,
          mockAttempts,
          averageScorePct: Math.round(interviewAvgAgg._avg.percentage ?? 0),
          practicedMarkersCount,
        },
        projects: {
          publishedProjects,
          totalStarts: projTotalStarts,
          inProgress: projInProgress,
          completed: projCompleted,
          submissionsCount: projectSubmissionsCount,
        },
        achievements: {
          activeDefinitions: activeAchievements,
          totalUnlocked: totalAchievementsUnlocked,
          topUnlocked: topAchievementGroups.map((t) => {
            const def = topAchMap.get(t.achievementId);
            return {
              id: t.achievementId,
              slug: def?.slug ?? t.achievementId,
              title: def?.title ?? "Milestone",
              unlocksCount: t._count._all,
            };
          }),
        },
        notifications: {
          totalCreated: totalNotifications,
          unreadCount: unreadNotifications,
          emailSent,
          emailFailed,
          emailSkipped,
        },
      };
    },

    async getUsersAnalytics(filters) {
      const dateRange = buildDateRangeFilter(filters.from, filters.to);
      const users = await prisma.user.findMany({
        where: {
          deletedAt: null,
          ...(filters.role ? { role: filters.role } : {}),
          ...(dateRange ? { createdAt: dateRange } : {}),
        },
        orderBy: { createdAt: "asc" },
        select: { createdAt: true, role: true, status: true, emailVerifiedAt: true },
      });

      const byDay = new Map<string, number>();
      let verifiedCount = 0;
      for (const u of users) {
        if (u.emailVerifiedAt) verifiedCount += 1;
        const day = u.createdAt.toISOString().slice(0, 10);
        byDay.set(day, (byDay.get(day) ?? 0) + 1);
      }

      return {
        totalInRange: users.length,
        verifiedCount,
        registrationsByDate: Array.from(byDay.entries()).map(([date, count]) => ({
          date,
          count,
        })),
      };
    },

    async getLearningAnalytics(filters) {
      const dateRange = buildDateRangeFilter(filters.from, filters.to);
      const subjects = await prisma.subject.findMany({
        where: {
          ...(filters.status ? { status: filters.status } : { status: "PUBLISHED" }),
          ...(filters.subject ? { slug: filters.subject } : {}),
        },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          slug: true,
          title: true,
          shortTitle: true,
          lessons: {
            where: {
              deletedAt: null,
              ...(filters.status ? { status: filters.status } : { status: "PUBLISHED" }),
              ...(filters.difficulty ? { level: filters.difficulty } : {}),
            },
            select: { id: true },
          },
        },
      });

      const allLessonIds = subjects.flatMap((s) => s.lessons.map((l) => l.id));
      const [completedRows, activityRows] =
        allLessonIds.length > 0
          ? await Promise.all([
              prisma.lessonProgress.findMany({
                where: {
                  lessonId: { in: allLessonIds },
                  status: "COMPLETED",
                  ...(dateRange ? { completedAt: dateRange } : {}),
                },
                select: { lessonId: true },
              }),
              prisma.learningActivity.findMany({
                where: dateRange ? { activityDate: dateRange } : undefined,
                orderBy: { activityDate: "asc" },
                take: 90,
                select: { activityDate: true, lessonsCompleted: true },
              }),
            ])
          : [[], []];

      const completedByLesson = new Map<string, number>();
      for (const c of completedRows) {
        completedByLesson.set(
          c.lessonId,
          (completedByLesson.get(c.lessonId) ?? 0) + 1
        );
      }

      return {
        subjects: subjects.map((s) => ({
          subjectId: s.id,
          slug: s.slug,
          title: s.shortTitle,
          lessonCount: s.lessons.length,
          completionsCount: s.lessons.reduce(
            (sum, l) => sum + (completedByLesson.get(l.id) ?? 0),
            0
          ),
        })),
        dailyCompletions: activityRows.map((a) => ({
          date: a.activityDate.toISOString().slice(0, 10),
          count: a.lessonsCompleted,
        })),
      };
    },

    async getQuizzesAnalytics(filters) {
      const dateRange = buildDateRangeFilter(filters.from, filters.to);
      const quizzes = await prisma.quiz.findMany({
        where: {
          ...(filters.status ? { status: filters.status } : { status: "PUBLISHED" }),
          ...(filters.quizId ? { id: filters.quizId } : {}),
          lesson: {
            deletedAt: null,
            ...(filters.subject ? { subject: { slug: filters.subject } } : {}),
            ...(filters.difficulty ? { level: filters.difficulty } : {}),
          },
        },
        orderBy: { createdAt: "asc" },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        select: {
          id: true,
          title: true,
          lesson: {
            select: {
              title: true,
              subject: { select: { slug: true } },
            },
          },
          attempts: {
            where: {
              status: "SUBMITTED",
              ...(dateRange ? { submittedAt: dateRange } : {}),
            },
            select: { passed: true, percentage: true },
          },
        },
      });

      return {
        items: quizzes.map((q) => {
          const count = q.attempts.length;
          const passed = q.attempts.filter((a) => a.passed).length;
          const avgScore =
            count > 0
              ? Math.round(
                  q.attempts.reduce((sum, a) => sum + a.percentage, 0) / count
                )
              : 0;
          return {
            quizId: q.id,
            title: q.title,
            subjectSlug: q.lesson.subject.slug,
            lessonTitle: q.lesson.title,
            attempts: count,
            passRatePct: count > 0 ? Math.round((passed / count) * 100) : 0,
            averageScorePct: avgScore,
          };
        }),
      };
    },

    async getPracticeAnalytics(filters) {
      const dateRange = buildDateRangeFilter(filters.from, filters.to);
      const challenges = await prisma.practiceChallenge.findMany({
        where: {
          ...(filters.status ? { status: filters.status } : { status: "PUBLISHED" }),
          ...(filters.difficulty ? { level: filters.difficulty } : {}),
        },
        orderBy: { sortOrder: "asc" },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        select: {
          id: true,
          slug: true,
          title: true,
          track: true,
          submissions: {
            where: dateRange ? { submittedAt: dateRange } : undefined,
            select: { isCorrect: true },
          },
        },
      });

      return {
        items: challenges.map((ch) => {
          const total = ch.submissions.length;
          const solved = ch.submissions.filter((s) => s.isCorrect).length;
          return {
            challengeId: ch.id,
            slug: ch.slug,
            title: ch.title,
            track: ch.track,
            submissions: total,
            solveRatePct: total > 0 ? Math.round((solved / total) * 100) : 0,
          };
        }),
      };
    },

    async getInterviewsAnalytics(filters) {
      const dateRange = buildDateRangeFilter(filters.from, filters.to);
      const questions = await prisma.interviewQuestion.findMany({
        where: {
          ...(filters.status ? { status: filters.status } : { status: "PUBLISHED" }),
          ...(filters.difficulty ? { difficulty: filters.difficulty } : {}),
          ...(filters.subject ? { subject: { slug: filters.subject } } : {}),
        },
        select: {
          category: true,
          _count: {
            select: {
              practicedUsers: true,
            },
          },
        },
      });

      const attempts = await prisma.interviewAttempt.findMany({
        where: {
          status: "SUBMITTED",
          ...(filters.subject ? { subjectFilter: filters.subject } : {}),
          ...(filters.difficulty ? { difficultyFilter: filters.difficulty } : {}),
          ...(dateRange ? { submittedAt: dateRange } : {}),
        },
        select: { mode: true, percentage: true },
      });

      const byCat = new Map<
        string,
        { category: string; questionCount: number; practicedEventsCount: number }
      >();
      for (const q of questions) {
        const cur = byCat.get(q.category) ?? {
          category: q.category,
          questionCount: 0,
          practicedEventsCount: 0,
        };
        cur.questionCount += 1;
        cur.practicedEventsCount += q._count.practicedUsers;
        byCat.set(q.category, cur);
      }

      const avgAttemptPct =
        attempts.length > 0
          ? Math.round(
              attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length
            )
          : 0;

      return {
        totalAttempts: attempts.length,
        averageAttemptScorePct: avgAttemptPct,
        categories: Array.from(byCat.values()),
      };
    },

    async getProjectsAnalytics(filters) {
      const dateRange = buildDateRangeFilter(filters.from, filters.to);
      const projects = await prisma.project.findMany({
        where: {
          ...(filters.status ? { status: filters.status } : { status: "PUBLISHED" }),
          ...(filters.difficulty ? { level: filters.difficulty } : {}),
          ...(filters.projectId ? { id: filters.projectId } : {}),
        },
        orderBy: { sortOrder: "asc" },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        select: {
          id: true,
          slug: true,
          title: true,
          level: true,
          progress: {
            where: dateRange ? { startedAt: dateRange } : undefined,
            select: { status: true },
          },
          _count: {
            select: { submissions: true },
          },
        },
      });

      return {
        items: projects.map((p) => ({
          projectId: p.id,
          slug: p.slug,
          title: p.title,
          level: p.level,
          startedCount: p.progress.length,
          completedCount: p.progress.filter((x) => x.status === "COMPLETED")
            .length,
          submissionsCount: p._count.submissions,
        })),
      };
    },

    async getAchievementsAnalytics(filters) {
      const dateRange = buildDateRangeFilter(filters.from, filters.to);
      const rows = await prisma.achievement.findMany({
        orderBy: { sortOrder: "asc" },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        select: {
          id: true,
          slug: true,
          title: true,
          category: true,
          isActive: true,
          points: true,
          unlocks: {
            where: dateRange ? { unlockedAt: dateRange } : undefined,
            select: { id: true },
          },
        },
      });

      return {
        items: rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          category: r.category,
          isActive: r.isActive,
          points: r.points,
          unlocksCount: r.unlocks.length,
        })),
      };
    },

    async listAdminNotifications(query) {
      const where: Prisma.NotificationWhereInput = {
        ...(query.type ? { type: query.type } : {}),
        ...(query.unreadOnly ? { readAt: null } : {}),
      };
      const [rows, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (query.page - 1) * query.limit,
          take: query.limit,
          select: {
            id: true,
            userId: true,
            type: true,
            title: true,
            linkUrl: true,
            entityType: true,
            entityId: true,
            readAt: true,
            createdAt: true,
            user: {
              select: { name: true, role: true },
            },
          },
        }),
        prisma.notification.count({ where }),
      ]);

      return {
        items: rows.map((n) => ({
          id: n.id,
          userId: n.userId,
          userName: n.user.name,
          userRole: n.user.role,
          type: n.type,
          title: n.title,
          linkUrl: n.linkUrl,
          entityType: n.entityType,
          entityId: n.entityId,
          read: n.readAt !== null,
          createdAt: n.createdAt.toISOString(),
        })),
        total,
      };
    },

    async listEmailDeliveries(query) {
      const where: Prisma.EmailDeliveryLogWhereInput = {
        ...(query.status ? { status: query.status } : {}),
        ...(query.templateKey
          ? { templateKey: { contains: query.templateKey, mode: "insensitive" } }
          : {}),
      };

      const [rows, total] = await Promise.all([
        prisma.emailDeliveryLog.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (query.page - 1) * query.limit,
          take: query.limit,
          select: {
            id: true,
            userId: true,
            templateKey: true,
            dedupeKey: true,
            status: true,
            attempts: true,
            provider: true,
            lastError: true,
            sentAt: true,
            createdAt: true,
          },
        }),
        prisma.emailDeliveryLog.count({ where }),
      ]);

      return {
        items: rows.map((r) => ({
          id: r.id,
          userId: r.userId,
          templateKey: r.templateKey,
          dedupeKey: r.dedupeKey,
          status: r.status,
          attempts: r.attempts,
          provider: r.provider,
          lastError: r.lastError,
          sentAt: r.sentAt ? r.sentAt.toISOString() : null,
          createdAt: r.createdAt.toISOString(),
        })),
        total,
      };
    },

    async listAnnouncementRecipients(audience) {
      const where: Prisma.UserWhereInput = {
        deletedAt: null,
        status: AccountStatus.ACTIVE,
        ...(audience === "LEARNERS" ? { role: Role.LEARNER } : {}),
        ...(audience === "EDITORS" ? { role: Role.CONTENT_EDITOR } : {}),
        ...(audience === "VERIFIED_ONLY"
          ? { emailVerifiedAt: { not: null } }
          : {}),
      };

      const rows = await prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          preference: {
            select: { emailProductAnnouncements: true },
          },
        },
      });

      return rows.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        emailProductAnnouncements:
          u.preference?.emailProductAnnouncements ?? false,
      }));
    },

    async createAnnouncementNotifications(input) {
      if (input.recipientIds.length === 0) {
        await prisma.auditLog.create({
          data: {
            actorUserId: input.actorUserId,
            action: "ANNOUNCEMENT_CREATED",
            entityType: "Announcement",
            entityId: input.announcementKey,
            metadata: {
              title: input.title,
              audience: input.audience,
              notificationsCreated: 0,
            },
          },
        });
        return 0;
      }

      return prisma.$transaction(async (tx) => {
        const result = await tx.notification.createMany({
          data: input.recipientIds.map((userId) => ({
            userId,
            type: input.type,
            title: input.title,
            body: input.body,
            linkUrl: input.linkUrl,
            entityType: "Announcement",
            entityId: input.announcementKey,
            dedupeKey: `announcement:${input.announcementKey}`,
          })),
          skipDuplicates: true,
        });

        await tx.auditLog.create({
          data: {
            actorUserId: input.actorUserId,
            action: "ANNOUNCEMENT_CREATED",
            entityType: "Announcement",
            entityId: input.announcementKey,
            metadata: {
              title: input.title,
              audience: input.audience,
              notificationsCreated: result.count,
            },
          },
        });

        return result.count;
      });
    },
  };
}
