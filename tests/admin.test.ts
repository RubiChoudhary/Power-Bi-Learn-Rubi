import test from "node:test";
import assert from "node:assert/strict";
import { AccountStatus, Role } from "@prisma/client";
import {
  AdminAnalyticsQuerySchema,
  AdminUsersQuerySchema,
  CreateAdminAnnouncementSchema,
  UpdateSystemSettingsSchema,
} from "../src/lib/validations/admin.schema";
import { hasPermission } from "../src/server/auth/permissions";
import {
  DEFAULT_PLATFORM_SETTINGS,
  scrubAuditMetadata,
  type AdminAuditQueryInput,
  type AdminRepository,
  type AdminUserListQueryInput,
  type AdminUserUpdateData,
} from "../src/repositories/admin.repository";
import { createAdminUserService } from "../src/services/adminUser.service";
import { createAdminAuditService } from "../src/services/adminAudit.service";
import { createAdminSettingsService } from "../src/services/adminSettings.service";
import { createAdminAnalyticsService } from "../src/services/adminAnalytics.service";
import { createAdminNotificationService } from "../src/services/adminNotification.service";
import { createProjectService } from "../src/services/project.service";
import type {
  InternalProjectRecord,
  ProjectRepository,
} from "../src/repositories/project.repository";
import { AppError } from "../src/server/errors/AppError";
import type {
  AdminAuditLogDto,
  AdminDashboardStatsDto,
  AdminEmailDeliveryRecordDto,
  AdminNotificationRecordDto,
  AdminUserDetailDto,
  AdminUserListItemDto,
  PlatformSettingsDto,
} from "../src/types/admin";

function createAdminInMemoryEnv() {
  const now = new Date("2026-12-05T15:00:00.000Z");
  let seq = 1;
  const nextId = (p: string) => `${p}_${seq++}`;

  const users: Array<{
    id: string;
    name: string;
    email: string;
    role: Role;
    status: AccountStatus;
    emailVerifiedAt: Date | null;
    lastLoginAt: Date | null;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    bio: string | null;
    targetRole: string | null;
    experienceLevel: "Beginner" | "Intermediate" | "Advanced" | null;
    timezone: string;
  }> = [
    {
      id: "admin_1",
      name: "Root Admin",
      email: "root@learnrubi.com",
      role: Role.ADMIN,
      status: AccountStatus.ACTIVE,
      emailVerifiedAt: now,
      lastLoginAt: now,
      deletedAt: null,
      createdAt: new Date("2026-11-01T00:00:00.000Z"),
      updatedAt: now,
      bio: "Platform administrator",
      targetRole: "Admin",
      experienceLevel: "Advanced",
      timezone: "UTC",
    },
    {
      id: "admin_2",
      name: "Second Admin",
      email: "admin2@learnrubi.com",
      role: Role.ADMIN,
      status: AccountStatus.ACTIVE,
      emailVerifiedAt: now,
      lastLoginAt: now,
      deletedAt: null,
      createdAt: new Date("2026-11-05T00:00:00.000Z"),
      updatedAt: now,
      bio: null,
      targetRole: null,
      experienceLevel: null,
      timezone: "UTC",
    },
    {
      id: "editor_1",
      name: "Curriculum Editor",
      email: "editor@learnrubi.com",
      role: Role.CONTENT_EDITOR,
      status: AccountStatus.ACTIVE,
      emailVerifiedAt: now,
      lastLoginAt: now,
      deletedAt: null,
      createdAt: new Date("2026-11-10T00:00:00.000Z"),
      updatedAt: now,
      bio: null,
      targetRole: "Author",
      experienceLevel: "Advanced",
      timezone: "UTC",
    },
    {
      id: "learner_1",
      name: "Alice Analyst",
      email: "alice@example.com",
      role: Role.LEARNER,
      status: AccountStatus.ACTIVE,
      emailVerifiedAt: now,
      lastLoginAt: now,
      deletedAt: null,
      createdAt: new Date("2026-12-01T00:00:00.000Z"),
      updatedAt: now,
      bio: "Aspiring BI Analyst",
      targetRole: "Data Analyst",
      experienceLevel: "Beginner",
      timezone: "UTC",
    },
    {
      id: "learner_2",
      name: "Bob Unverified",
      email: "bob@example.com",
      role: Role.LEARNER,
      status: AccountStatus.ACTIVE,
      emailVerifiedAt: null,
      lastLoginAt: null,
      deletedAt: null,
      createdAt: new Date("2026-12-03T00:00:00.000Z"),
      updatedAt: now,
      bio: null,
      targetRole: null,
      experienceLevel: null,
      timezone: "UTC",
    },
  ];

  const activeSessions = [
    { id: "sess_l1", userId: "learner_1", revokedAt: null as Date | null },
    { id: "sess_e1", userId: "editor_1", revokedAt: null as Date | null },
  ];

  const auditLogs: AdminAuditLogDto[] = [];
  let platformSettings: PlatformSettingsDto = { ...DEFAULT_PLATFORM_SETTINGS };
  const announcementDedupeKeys = new Set<string>();
  const createdNotifications: AdminNotificationRecordDto[] = [];
  const emailLogs: AdminEmailDeliveryRecordDto[] = [
    {
      id: "elog_1",
      userId: "learner_1",
      templateKey: "ACHIEVEMENT_UNLOCKED",
      dedupeKey: "ach_email:learner_1:first-step",
      status: "SENT",
      attempts: 1,
      provider: "resend",
      lastError: null,
      sentAt: now.toISOString(),
      createdAt: now.toISOString(),
    },
  ];

  const toListItem = (u: (typeof users)[number]): AdminUserListItemDto => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    emailVerifiedAt: u.emailVerifiedAt ? u.emailVerifiedAt.toISOString() : null,
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    createdAt: u.createdAt.toISOString(),
    activitySummary: {
      completedLessonsCount: u.id === "learner_1" ? 4 : 0,
      quizAttemptsCount: u.id === "learner_1" ? 2 : 0,
      completedProjectsCount: u.id === "learner_1" ? 1 : 0,
      unlockedAchievementsCount: u.id === "learner_1" ? 2 : 0,
      currentStreak: u.id === "learner_1" ? 3 : 0,
    },
  });

  const adminRepo: AdminRepository = {
    async listUsers(query: AdminUserListQueryInput) {
      const term = query.search?.toLowerCase();
      const filtered = users.filter((u) => {
        if (u.deletedAt !== null) return false;
        if (query.role && u.role !== query.role) return false;
        if (query.status && u.status !== query.status) return false;
        if (query.verified === true && !u.emailVerifiedAt) return false;
        if (query.verified === false && u.emailVerifiedAt) return false;
        if (
          term &&
          !u.name.toLowerCase().includes(term) &&
          !u.email.toLowerCase().includes(term)
        ) {
          return false;
        }
        return true;
      });
      const start = (query.page - 1) * query.limit;
      return {
        items: filtered.slice(start, start + query.limit).map(toListItem),
        total: filtered.length,
      };
    },

    async findUserAuthTarget(id) {
      const u = users.find((x) => x.id === id && x.deletedAt === null);
      if (!u) return null;
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        deletedAt: u.deletedAt,
      };
    },

    async countActiveAdmins() {
      return users.filter(
        (u) =>
          u.role === Role.ADMIN &&
          u.status === AccountStatus.ACTIVE &&
          u.deletedAt === null
      ).length;
    },

    async findUserDetail(id): Promise<AdminUserDetailDto | null> {
      const u = users.find((x) => x.id === id && x.deletedAt === null);
      if (!u) return null;
      return {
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
        updatedAt: u.updatedAt.toISOString(),
        profile: {
          bio: u.bio,
          targetRole: u.targetRole,
          experienceLevel: u.experienceLevel,
          timezone: u.timezone,
        },
        lessonProgressSummary: {
          completedCount: u.id === "learner_1" ? 4 : 0,
          inProgressCount: 1,
          totalTimeSpentSeconds: 1800,
          completedLessons: [],
        },
        quizSummary: { attemptsCount: 2, passedCount: 2, averagePercentage: 85 },
        practiceSummary: { submissionsCount: 3, solvedChallengesCount: 2 },
        interviewSummary: {
          practicedQuestionsCount: 5,
          mockAttemptsCount: 1,
          averageMockPercentage: 80,
        },
        projectSummary: {
          startedCount: 1,
          completedCount: 1,
          submissionsCount: 1,
          projects: [],
        },
        achievementSummary: {
          unlockedCount: 2,
          recentUnlockedTitles: ["First Step Taken"],
        },
        recentActivity: [],
      };
    },

    async updateUserAdminTx(input) {
      const u = users.find((x) => x.id === input.targetUserId);
      if (!u) throw new Error("Missing user");
      const d: AdminUserUpdateData = input.data;
      if (d.name !== undefined) u.name = d.name;
      if (d.role !== undefined) u.role = d.role;
      if (d.status !== undefined) u.status = d.status;
      if (d.targetRole !== undefined) u.targetRole = d.targetRole;
      if (d.bio !== undefined) u.bio = d.bio;
      u.updatedAt = now;

      if (input.revokeSessions) {
        for (const s of activeSessions) {
          if (s.userId === u.id && s.revokedAt === null) {
            s.revokedAt = now;
          }
        }
      }

      const actor = users.find((a) => a.id === input.actorAdminId) ?? null;
      auditLogs.unshift({
        id: nextId("aud"),
        action: input.auditAction,
        entityType: "User",
        entityId: u.id,
        metadata: scrubAuditMetadata({
          previousRole: input.previousRole,
          newRole: u.role,
          previousStatus: input.previousStatus,
          newStatus: u.status,
          sessionsRevoked: input.revokeSessions,
        }),
        ipAddress: input.ipAddress ?? null,
        createdAt: now.toISOString(),
        actor: actor
          ? {
              id: actor.id,
              name: actor.name,
              email: actor.email,
              role: actor.role,
            }
          : null,
      });

      return toListItem(u);
    },

    async listAuditLogs(query: AdminAuditQueryInput) {
      const filtered = auditLogs.filter((l) => {
        if (
          query.action &&
          !l.action.toLowerCase().includes(query.action.toLowerCase())
        ) {
          return false;
        }
        if (query.entityType && l.entityType !== query.entityType) return false;
        if (query.entityId && l.entityId !== query.entityId) return false;
        if (query.actorUserId && l.actor?.id !== query.actorUserId) return false;
        return true;
      });
      const start = (query.page - 1) * query.limit;
      return {
        items: filtered.slice(start, start + query.limit),
        total: filtered.length,
      };
    },

    async createAuditLog(input) {
      auditLogs.unshift({
        id: nextId("aud"),
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        metadata: scrubAuditMetadata(input.metadata ?? null),
        ipAddress: input.ipAddress ?? null,
        createdAt: now.toISOString(),
        actor: null,
      });
    },

    async getPlatformSettings() {
      return { ...platformSettings };
    },

    async updatePlatformSettingsTx({ actorUserId, data, ipAddress }) {
      platformSettings = {
        ...platformSettings,
        ...data,
        updatedAt: now.toISOString(),
      };
      const actor = users.find((a) => a.id === actorUserId) ?? null;
      auditLogs.unshift({
        id: nextId("aud"),
        action: "SYSTEM_SETTINGS_UPDATED",
        entityType: "SystemSetting",
        entityId: "platform_config",
        metadata: { updatedKeys: Object.keys(data) },
        ipAddress: ipAddress ?? null,
        createdAt: now.toISOString(),
        actor: actor
          ? {
              id: actor.id,
              name: actor.name,
              email: actor.email,
              role: actor.role,
            }
          : null,
      });
      return { ...platformSettings };
    },

    async getDashboardStats(ts): Promise<AdminDashboardStatsDto> {
      return {
        generatedAt: ts.toISOString(),
        users: {
          total: users.length,
          active: users.filter((u) => u.status === "ACTIVE").length,
          suspended: users.filter((u) => u.status === "SUSPENDED").length,
          newLast30Days: users.length,
          byRole: {
            LEARNER: users.filter((u) => u.role === Role.LEARNER).length,
            CONTENT_EDITOR: users.filter((u) => u.role === Role.CONTENT_EDITOR)
              .length,
            ADMIN: users.filter((u) => u.role === Role.ADMIN).length,
          },
        },
        learning: {
          publishedSubjects: 10,
          publishedLessons: 80,
          lessonCompletions: 120,
          lessonsInProgress: 18,
          averageReadingProgressPct: 68,
          bookmarksCount: 25,
        },
        quizzesAndPractice: {
          quizAttempts: 40,
          averageQuizScorePct: 82,
          quizPassCount: 34,
          practiceSubmissions: 55,
          practiceCorrectCount: 42,
        },
        interviews: {
          totalAttempts: 16,
          mcqAttempts: 10,
          mockAttempts: 6,
          averageScorePct: 78,
          practicedMarkersCount: 64,
        },
        projects: {
          publishedProjects: 8,
          totalStarts: 12,
          inProgress: 5,
          completed: 7,
          submissionsCount: 6,
        },
        achievements: {
          activeDefinitions: 9,
          totalUnlocked: 31,
          topUnlocked: [
            {
              id: "ach_1",
              slug: "first-step",
              title: "First Step Taken",
              unlocksCount: 15,
            },
          ],
        },
        notifications: {
          totalCreated: createdNotifications.length,
          unreadCount: createdNotifications.filter((n) => !n.read).length,
          emailSent: emailLogs.filter((l) => l.status === "SENT").length,
          emailFailed: 0,
          emailSkipped: 0,
        },
      };
    },

    async getUsersAnalytics(filters) {
      return {
        totalInRange: users.filter(
          (u) => !filters.role || u.role === filters.role
        ).length,
        verifiedCount: users.filter((u) => Boolean(u.emailVerifiedAt)).length,
        registrationsByDate: [{ date: "2026-12-01", count: 1 }],
      };
    },

    async getLearningAnalytics(filters) {
      return {
        subjects: [
          {
            subjectId: "sub_sql",
            slug: filters.subject ?? "sql",
            title: "SQL",
            lessonCount: 10,
            completionsCount: 40,
          },
        ],
        dailyCompletions: [],
      };
    },

    async getQuizzesAnalytics() {
      return { items: [] };
    },
    async getPracticeAnalytics() {
      return { items: [] };
    },
    async getInterviewsAnalytics() {
      return { totalAttempts: 16, averageAttemptScorePct: 78, categories: [] };
    },
    async getProjectsAnalytics() {
      return { items: [] };
    },
    async getAchievementsAnalytics() {
      return { items: [] };
    },

    async listAdminNotifications(query) {
      const start = (query.page - 1) * query.limit;
      return {
        items: createdNotifications.slice(start, start + query.limit),
        total: createdNotifications.length,
      };
    },

    async listEmailDeliveries(query) {
      const filtered = emailLogs.filter(
        (l) => !query.status || l.status === query.status
      );
      const start = (query.page - 1) * query.limit;
      return {
        items: filtered.slice(start, start + query.limit),
        total: filtered.length,
      };
    },

    async listAnnouncementRecipients(audience) {
      return users
        .filter((u) => {
          if (u.deletedAt !== null || u.status !== "ACTIVE") return false;
          if (audience === "LEARNERS") return u.role === Role.LEARNER;
          if (audience === "EDITORS") return u.role === Role.CONTENT_EDITOR;
          if (audience === "VERIFIED_ONLY") return u.emailVerifiedAt !== null;
          return true;
        })
        .map((u) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          emailProductAnnouncements: false,
        }));
    },

    async createAnnouncementNotifications(input) {
      let count = 0;
      for (const uid of input.recipientIds) {
        const key = `${uid}:${input.announcementKey}`;
        if (announcementDedupeKeys.has(key)) continue;
        announcementDedupeKeys.add(key);
        const u = users.find((x) => x.id === uid);
        createdNotifications.unshift({
          id: nextId("n"),
          userId: uid,
          userName: u?.name ?? uid,
          userRole: u?.role ?? Role.LEARNER,
          type: input.type,
          title: input.title,
          linkUrl: input.linkUrl,
          entityType: "Announcement",
          entityId: input.announcementKey,
          read: false,
          createdAt: now.toISOString(),
        });
        count += 1;
      }

      auditLogs.unshift({
        id: nextId("aud"),
        action: "ANNOUNCEMENT_CREATED",
        entityType: "Announcement",
        entityId: input.announcementKey,
        metadata: { audience: input.audience, notificationsCreated: count },
        ipAddress: null,
        createdAt: now.toISOString(),
        actor: null,
      });
      return count;
    },
  };

  return {
    adminRepo,
    users,
    activeSessions,
    auditLogs,
    createdNotifications,
    adminUserService: createAdminUserService({ repo: adminRepo }),
    adminAuditService: createAdminAuditService({ repo: adminRepo }),
    adminSettingsService: createAdminSettingsService({ repo: adminRepo }),
    adminAnalyticsService: createAdminAnalyticsService({
      repo: adminRepo,
      nowProvider: () => now,
    }),
    adminNotificationService: createAdminNotificationService({
      repo: adminRepo,
      isProductionEnv: () => false,
    }),
  };
}

// ============================================================================
// 1. VALIDATIONS & PERMISSION TESTS
// ============================================================================

test("Admin RBAC permissions and strict Zod schemas reject invalid or unsafe inputs", () => {
  assert.equal(hasPermission(Role.LEARNER, "admin:users:read"), false);
  assert.equal(hasPermission(Role.CONTENT_EDITOR, "admin:users:read"), false);
  assert.equal(
    hasPermission(Role.CONTENT_EDITOR, "admin:achievements:manage"),
    false
  );
  assert.equal(hasPermission(Role.ADMIN, "admin:achievements:manage"), true);
  assert.equal(hasPermission(Role.ADMIN, "admin:announcements:manage"), true);

  // Analytics max 366-day window check
  assert.equal(
    AdminAnalyticsQuerySchema.safeParse({
      from: "2024-01-01T00:00:00.000Z",
      to: "2026-12-01T00:00:00.000Z",
    }).success,
    false
  );

  // Settings schema rejects unknown secret keys
  assert.equal(
    UpdateSystemSettingsSchema.safeParse({
      resendApiKey: "re_should_never_be_stored_here",
    }).success,
    false
  );

  // Announcement requires explicit confirmation
  assert.equal(
    CreateAdminAnnouncementSchema.safeParse({
      title: "New Power BI Module",
      body: "Explore the new Power BI optimization lesson.",
      confirmed: false,
    }).success,
    false
  );
  assert.equal(
    CreateAdminAnnouncementSchema.safeParse({
      title: "New Power BI Module",
      body: "Explore the new Power BI optimization lesson.",
      confirmed: true,
    }).success,
    true
  );

  assert.equal(
    AdminUsersQuerySchema.safeParse({ limit: 500 }).success,
    false
  );
});

// ============================================================================
// 2. ADMIN ACCESS & USER MANAGEMENT SECURITY
// ============================================================================

test("Admin user management enforces RBAC, self-role/last-admin guards, session revocation, and audit logging", async () => {
  const env = createAdminInMemoryEnv();

  // Learners and Content Editors blocked from user list & user updates
  for (const role of [Role.LEARNER, Role.CONTENT_EDITOR] as const) {
    await assert.rejects(
      () =>
        env.adminUserService.listUsers(role, {
          sort: "createdAt",
          order: "desc",
          page: 1,
          limit: 20,
        }),
      (err: unknown) => err instanceof AppError && err.statusCode === 403
    );
  }

  // Search & filter list excludes passwordHash/tokens cleanly
  const listed = await env.adminUserService.listUsers(Role.ADMIN, {
    search: "alice",
    role: Role.LEARNER,
    sort: "createdAt",
    order: "desc",
    page: 1,
    limit: 20,
  });
  assert.equal(listed.items.length, 1);
  assert.equal(listed.items[0].email, "alice@example.com");
  assert.equal(JSON.stringify(listed).includes("passwordHash"), false);

  // Detailed user overview
  const detail = await env.adminUserService.getUserDetail(
    Role.ADMIN,
    "learner_1"
  );
  assert.equal(detail.lessonProgressSummary.completedCount, 4);
  assert.equal(detail.projectSummary.completedCount, 1);

  // Self-role change forbidden even when multiple admins exist
  await assert.rejects(
    () =>
      env.adminUserService.updateUser({
        actorAdminId: "admin_1",
        actorRole: Role.ADMIN,
        targetUserId: "admin_1",
        data: { role: Role.LEARNER },
      }),
    (err: unknown) =>
      err instanceof AppError && err.code === "SELF_ROLE_CHANGE_FORBIDDEN"
  );

  // Self-suspension forbidden
  await assert.rejects(
    () =>
      env.adminUserService.updateUser({
        actorAdminId: "admin_1",
        actorRole: Role.ADMIN,
        targetUserId: "admin_1",
        data: { status: AccountStatus.SUSPENDED },
      }),
    (err: unknown) =>
      err instanceof AppError && err.code === "SELF_SUSPEND_FORBIDDEN"
  );

  // Suspend learner -> revokes active sessions and writes audit log
  const suspended = await env.adminUserService.updateUser({
    actorAdminId: "admin_1",
    actorRole: Role.ADMIN,
    targetUserId: "learner_1",
    data: { status: AccountStatus.SUSPENDED },
  });
  assert.equal(suspended.status, AccountStatus.SUSPENDED);
  assert.notEqual(
    env.activeSessions.find((s) => s.userId === "learner_1")?.revokedAt,
    null
  );
  assert.equal(env.auditLogs[0].action, "ADMIN_USER_SUSPENDED");

  // Promote user & protect last remaining active admin
  await env.adminUserService.updateUser({
    actorAdminId: "admin_1",
    actorRole: Role.ADMIN,
    targetUserId: "admin_2",
    data: { role: Role.CONTENT_EDITOR },
  });
  // Now admin_1 is the ONLY active admin
  await assert.rejects(
    () =>
      env.adminUserService.updateUser({
        actorAdminId: "admin_2",
        actorRole: Role.ADMIN,
        targetUserId: "admin_1",
        data: { role: Role.LEARNER },
      }),
    (err: unknown) =>
      err instanceof AppError && err.code === "LAST_ADMIN_PROTECTED"
  );
});

// ============================================================================
// 3. ANALYTICS, ANNOUNCEMENTS, AUDIT LOGS & SYSTEM SETTINGS
// ============================================================================

test("Analytics, announcements, audit logs, and system settings enforce RBAC and immutability", async () => {
  const env = createAdminInMemoryEnv();

  // Analytics restricted to ADMIN
  await assert.rejects(
    () => env.adminAnalyticsService.getDashboardStats(Role.CONTENT_EDITOR),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  const stats = await env.adminAnalyticsService.getDashboardStats(Role.ADMIN);
  assert.equal(stats.learning.publishedLessons, 80);
  assert.equal(stats.quizzesAndPractice.averageQuizScorePct, 82);

  const userReport = await env.adminAnalyticsService.getReport(
    Role.ADMIN,
    "users",
    { role: Role.LEARNER, page: 1, limit: 20 }
  );
  assert.equal(userReport.totalInRange, 2);

  // Announcements require ADMIN & dedupe safely & skip bulk email outside production
  await assert.rejects(
    () =>
      env.adminNotificationService.createAnnouncement({
        actorUserId: "editor_1",
        actorRole: Role.CONTENT_EDITOR,
        title: "Forbidden",
        body: "Editors cannot broadcast platform announcements.",
        type: "SYSTEM",
        audience: "ALL",
        sendEmail: false,
        confirmed: true,
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  const ann = await env.adminNotificationService.createAnnouncement({
    actorUserId: "admin_1",
    actorRole: Role.ADMIN,
    announcementKey: "dec_release_notes",
    title: "Phase 9 Live",
    body: "Explore updated analytics projects today.",
    type: "CONTENT",
    audience: "VERIFIED_ONLY",
    linkUrl: "/projects",
    sendEmail: true,
    confirmed: true,
  });
  assert.equal(ann.targetCount, 4); // Verified active users only
  assert.equal(ann.notificationsCreated, 4);
  assert.equal(ann.emailsSent, 0);
  assert.equal(ann.emailDispatchSkippedInTestOrUnconfigured, true);

  // Retrying same announcementKey creates zero duplicate notifications
  const annRetry = await env.adminNotificationService.createAnnouncement({
    actorUserId: "admin_1",
    actorRole: Role.ADMIN,
    announcementKey: "dec_release_notes",
    title: "Phase 9 Live",
    body: "Explore updated analytics projects today.",
    type: "CONTENT",
    audience: "VERIFIED_ONLY",
    linkUrl: "/projects",
    sendEmail: false,
    confirmed: true,
  });
  assert.equal(annRetry.notificationsCreated, 0);

  // Settings preserve unedited fields & record audit log & scrub secret keys in metadata
  const updatedSettings = await env.adminSettingsService.updateSettings({
    actorUserId: "admin_1",
    actorRole: Role.ADMIN,
    data: { publicRegistrationEnabled: false },
  });
  assert.equal(updatedSettings.publicRegistrationEnabled, false);
  assert.equal(updatedSettings.platformName, "Learn Rubi");

  const scrubbed = scrubAuditMetadata({
    passwordHash: "secret_hash",
    nested: { apiKey: "re_123", safeField: "ok" },
  });
  assert.deepEqual(scrubbed, {
    passwordHash: "[REDACTED]",
    nested: { apiKey: "[REDACTED]", safeField: "ok" },
  });

  const logs = await env.adminAuditService.listAuditLogs(Role.ADMIN, {
    action: "SETTINGS",
    page: 1,
    limit: 20,
  });
  assert.equal(logs.items.length, 1);
  assert.equal(logs.items[0].action, "SYSTEM_SETTINGS_UPDATED");
});

// ============================================================================
// 4. PROJECT HISTORICAL RECORD DELETION PROTECTION
// ============================================================================

test("Project deletion refuses removal when historical learner records exist", async () => {
  const proj: InternalProjectRecord = {
    id: "proj_hist",
    slug: "sales-dashboard",
    title: "Sales Dashboard",
    domain: "Retail",
    level: "Beginner",
    duration: "4 hours",
    tools: ["Power BI"],
    businessProblem: "Track sales KPIs cleanly.",
    objective: "Build dashboard.",
    datasetStructure: [],
    sampleCsvFilename: "sales.csv",
    sampleCsvContent: "id\n1\n",
    cleaningSteps: ["Clean nulls"],
    analysisProcess: ["Aggregate sales"],
    kpis: [],
    dashboardRequirements: ["Regional chart"],
    expectedInsights: ["West leads"],
    presentationTips: ["Keep executive summary top"],
    sortOrder: 1,
    status: "PUBLISHED",
    checklistItems: [],
  };

  let linkedCount = 3;
  let deletedCalled = false;

  const mockProjectRepo: ProjectRepository = {
    async findPublicProjects() {
      return { items: [], total: 0 };
    },
    async findInternalProjectBySlug() {
      return proj;
    },
    async findInternalProjectById(id) {
      return id === proj.id ? proj : null;
    },
    async getUserProjectState() {
      throw new Error("Unused");
    },
    async listUserStartedOrCompletedProjects() {
      return [];
    },
    async startOrResumeProjectTx() {
      throw new Error("Unused");
    },
    async updateProjectProgressTx() {
      throw new Error("Unused");
    },
    async toggleChecklistItemTx() {
      throw new Error("Unused");
    },
    async createSubmissionTx() {
      throw new Error("Unused");
    },
    async listProjectSubmissions() {
      return [];
    },
    async findSubmissionById() {
      return null;
    },
    async updateSubmissionTx() {
      throw new Error("Unused");
    },
    async countProjectLearnerRecords() {
      return linkedCount;
    },
    async updateAdminProject() {
      throw new Error("Unused");
    },
    async deleteAdminProject() {
      deletedCalled = true;
    },
  };

  const projectService = createProjectService({ repo: mockProjectRepo });

  await assert.rejects(
    () =>
      projectService.deleteAdminProject({
        id: proj.id,
        actorUserId: "admin_1",
        actorRole: Role.ADMIN,
      }),
    (err: unknown) =>
      err instanceof AppError && err.code === "PROJECT_HAS_LEARNER_RECORDS"
  );
  assert.equal(deletedCalled, false);

  linkedCount = 0;
  await projectService.deleteAdminProject({
    id: proj.id,
    actorUserId: "admin_1",
    actorRole: Role.ADMIN,
  });
  assert.equal(deletedCalled, true);
});
