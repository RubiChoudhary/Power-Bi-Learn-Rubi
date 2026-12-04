import test from "node:test";
import assert from "node:assert/strict";
import type { EmailDeliveryStatus, NotificationType } from "@prisma/client";
import {
  CreateAdminAchievementSchema,
  UpdateNotificationPreferencesSchema,
  sanitizeInternalNotificationLink,
} from "../src/lib/validations/engagement.schema";
import {
  buildAchievementUnlockedEmail,
  buildLearningMilestoneEmail,
  buildStreakMilestoneEmail,
  buildWelcomeEmail,
  type EmailProvider,
  type EmailSendResult,
} from "../src/server/integrations/email";
import {
  createEmailDeliveryService,
  isEmailTemplateAllowedByPreferences,
  sanitizeDeliveryError,
} from "../src/services/emailDelivery.service";
import {
  type CreateAdminAchievementData,
  type EngagementRepository,
  type InternalAchievementRecord,
  type NotificationCreateInput,
  type UpdateAdminAchievementData,
  type UserLearningMetrics,
} from "../src/repositories/engagement.repository";
import { createNotificationService } from "../src/services/notification.service";
import {
  computeAchievementProgress,
  createAchievementService,
} from "../src/services/achievement.service";
import { createEngagementEventHub } from "../src/services/engagementEventHub";
import { AppError } from "../src/server/errors/AppError";
import type {
  EmailDeliveryLogDto,
  NotificationDto,
  NotificationPreferencesDto,
} from "../src/types/engagement";

function createEngagementInMemoryEnv() {
  let now = new Date("2026-12-05T12:00:00.000Z");
  let seq = 1;
  const nextId = (prefix: string) => `${prefix}_${seq++}`;

  const achievements: InternalAchievementRecord[] = [
    {
      id: "ach_first_step",
      slug: "first-step",
      title: "First Step Taken",
      description: "Complete your very first lesson on Learn Rubi.",
      badgeColor: "#10B981",
      iconName: "award",
      category: "Lessons",
      criteriaText: "Complete 1 lesson",
      ruleType: "COMPLETED_LESSONS",
      threshold: 1,
      subjectSlug: null,
      points: 10,
      isActive: true,
      sortOrder: 1,
      unlockedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ach_momentum_5",
      slug: "momentum-5",
      title: "Building Momentum",
      description: "Complete 5 lessons across any subjects.",
      badgeColor: "#0EA5E9",
      iconName: "award",
      category: "Lessons",
      criteriaText: "Complete 5 lessons",
      ruleType: "COMPLETED_LESSONS",
      threshold: 5,
      subjectSlug: null,
      points: 25,
      isActive: true,
      sortOrder: 2,
      unlockedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ach_sql_3",
      slug: "sql-querier",
      title: "SQL Querier",
      description: "Complete at least 3 lessons in SQL for Data Analysis.",
      badgeColor: "#0284C7",
      iconName: "database",
      category: "Subjects",
      criteriaText: "Complete 3 SQL lessons",
      ruleType: "SUBJECT_LESSONS_COMPLETED",
      threshold: 3,
      subjectSlug: "sql",
      points: 30,
      isActive: true,
      sortOrder: 3,
      unlockedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ach_streak_7",
      slug: "week-warrior",
      title: "7-Day Streak",
      description: "Maintain a 7-day learning streak.",
      badgeColor: "#D97706",
      iconName: "award",
      category: "Streaks",
      criteriaText: "7 consecutive active days",
      ruleType: "STREAK_DAYS",
      threshold: 7,
      subjectSlug: null,
      points: 40,
      isActive: true,
      sortOrder: 4,
      unlockedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ach_inactive",
      slug: "archived-badge",
      title: "Archived Milestone",
      description: "Retired milestone.",
      badgeColor: "#64748B",
      iconName: "award",
      category: "Legacy",
      criteriaText: "Complete 1 lesson",
      ruleType: "COMPLETED_LESSONS",
      threshold: 1,
      subjectSlug: null,
      points: 5,
      isActive: false,
      sortOrder: 99,
      unlockedCount: 0,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const users = [
    { id: "user_1", email: "user1@example.com", name: "Ada Learner" },
    { id: "user_2", email: "user2@example.com", name: "Bob Analyst" },
  ];

  const metricsByUser = new Map<string, UserLearningMetrics>();
  const defaultMetrics = (): UserLearningMetrics => ({
    completedLessonsCount: 0,
    passedQuizzesCount: 0,
    solvedChallengesCount: 0,
    completedProjectsCount: 0,
    practicedInterviewsCount: 0,
    completedLessonsBySubject: {},
    totalPublishedLessonsBySubject: { sql: 4, "power-bi": 5 },
    currentStreak: 0,
    longestStreak: 0,
  });

  const getMetrics = (userId: string): UserLearningMetrics => {
    const existing = metricsByUser.get(userId);
    if (existing) return existing;
    const created = defaultMetrics();
    metricsByUser.set(userId, created);
    return created;
  };

  const unlocks: { userId: string; achievementId: string; unlockedAt: Date }[] = [];
  const notifications: Array<
    NotificationDto & { userId: string; dedupeKey: string | null }
  > = [];
  const preferencesByUser = new Map<string, NotificationPreferencesDto>();
  const emailLogs: EmailDeliveryLogDto[] = [];
  const auditLogs: { actorUserId: string; action: string; entityId: string }[] = [];
  const sentEmails: {
    to: string;
    template: string;
    payload: unknown;
  }[] = [];
  let shouldFailEmailSend = false;

  const mockEmailProvider: EmailProvider = {
    isConfigured: () => true,
    async sendVerificationEmail() {
      return { delivered: true, configured: true };
    },
    async sendPasswordResetEmail() {
      return { delivered: true, configured: true };
    },
    async sendPasswordChangedNotice() {
      return { delivered: true, configured: true };
    },
    async sendWelcomeEmail(to, name): Promise<EmailSendResult> {
      if (shouldFailEmailSend) {
        return {
          delivered: false,
          configured: true,
          reason: "Simulated Resend API failure re_secret_12345",
        };
      }
      sentEmails.push({ to, template: "WELCOME", payload: { name } });
      return { delivered: true, configured: true };
    },
    async sendAchievementUnlockedEmail(to, name, payload) {
      if (shouldFailEmailSend) {
        return {
          delivered: false,
          configured: true,
          reason: "Provider 503 temporary outage",
        };
      }
      sentEmails.push({
        to,
        template: "ACHIEVEMENT_UNLOCKED",
        payload: { name, ...payload },
      });
      return { delivered: true, configured: true };
    },
    async sendStreakMilestoneEmail(to, name, payload) {
      if (shouldFailEmailSend) {
        return { delivered: false, configured: true, reason: "Timeout" };
      }
      sentEmails.push({
        to,
        template: "STREAK_MILESTONE",
        payload: { name, ...payload },
      });
      return { delivered: true, configured: true };
    },
  };

  const repo: EngagementRepository = {
    async listAchievements({ includeInactive }) {
      return achievements
        .filter((a) => includeInactive || a.isActive)
        .map((a) => ({
          ...a,
          unlockedCount: unlocks.filter((u) => u.achievementId === a.id).length,
        }));
    },

    async findAchievementBySlugOrId(idOrSlug) {
      const a = achievements.find((x) => x.id === idOrSlug || x.slug === idOrSlug);
      if (!a) return null;
      return {
        ...a,
        unlockedCount: unlocks.filter((u) => u.achievementId === a.id).length,
      };
    },

    async listUserUnlocks(userId) {
      return unlocks
        .filter((u) => u.userId === userId)
        .map((u) => ({ achievementId: u.achievementId, unlockedAt: u.unlockedAt }));
    },

    async getUserLearningMetrics(userId) {
      return getMetrics(userId);
    },

    async unlockAchievementIfNew(userId, achievementId, unlockedAt) {
      const existing = unlocks.find(
        (u) => u.userId === userId && u.achievementId === achievementId
      );
      if (existing) {
        return {
          unlockedNow: false,
          record: { achievementId, unlockedAt: existing.unlockedAt },
        };
      }
      const created = { userId, achievementId, unlockedAt };
      unlocks.push(created);
      return {
        unlockedNow: true,
        record: { achievementId, unlockedAt },
      };
    },

    async createAdminAchievement(data: CreateAdminAchievementData, actorUserId) {
      const id = nextId("ach");
      const rec: InternalAchievementRecord = {
        id,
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
        unlockedCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      achievements.push(rec);
      auditLogs.push({
        actorUserId,
        action: "ACHIEVEMENT_CREATED",
        entityId: id,
      });
      return rec;
    },

    async updateAdminAchievement(
      id,
      data: UpdateAdminAchievementData,
      actorUserId
    ) {
      const a = achievements.find((x) => x.id === id);
      if (!a) throw new Error("Missing");
      Object.assign(a, data, { updatedAt: now });
      auditLogs.push({
        actorUserId,
        action: "ACHIEVEMENT_UPDATED",
        entityId: id,
      });
      return {
        ...a,
        unlockedCount: unlocks.filter((u) => u.achievementId === a.id).length,
      };
    },

    async deleteAdminAchievement(id, actorUserId) {
      const idx = achievements.findIndex((x) => x.id === id);
      if (idx >= 0) achievements.splice(idx, 1);
      auditLogs.push({
        actorUserId,
        action: "ACHIEVEMENT_DELETED",
        entityId: id,
      });
    },

    async createNotificationIfAbsent(input: NotificationCreateInput, ts: Date) {
      if (input.dedupeKey) {
        const dup = notifications.find(
          (n) => n.userId === input.userId && n.dedupeKey === input.dedupeKey
        );
        if (dup) {
          return { created: false, notification: dup };
        }
      }
      const rec = {
        id: nextId("notif"),
        userId: input.userId,
        dedupeKey: input.dedupeKey,
        type: input.type as NotificationType,
        title: input.title,
        body: input.body,
        linkUrl: input.linkUrl,
        entityType: input.entityType,
        entityId: input.entityId,
        read: false,
        readAt: null,
        createdAt: ts.toISOString(),
      };
      notifications.push(rec);
      return { created: true, notification: rec };
    },

    async listNotifications(userId, query) {
      const filtered = notifications
        .filter((n) => {
          if (n.userId !== userId) return false;
          if (query.unreadOnly && n.read) return false;
          if (query.type && n.type !== query.type) return false;
          return true;
        })
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      const start = (query.page - 1) * query.limit;
      const unreadCount = notifications.filter(
        (n) => n.userId === userId && !n.read
      ).length;
      return {
        items: filtered.slice(start, start + query.limit),
        total: filtered.length,
        unreadCount,
      };
    },

    async getUnreadCount(userId) {
      return notifications.filter((n) => n.userId === userId && !n.read).length;
    },

    async findNotificationOwnerAndRecord(id) {
      const n = notifications.find((x) => x.id === id);
      if (!n) return null;
      return { userId: n.userId, notification: n };
    },

    async setNotificationRead(id, read, ts) {
      const n = notifications.find((x) => x.id === id);
      if (!n) throw new Error("Missing");
      n.read = read;
      n.readAt = read ? ts.toISOString() : null;
      return n;
    },

    async markAllNotificationsRead(userId, ts) {
      let count = 0;
      for (const n of notifications) {
        if (n.userId === userId && !n.read) {
          n.read = true;
          n.readAt = ts.toISOString();
          count += 1;
        }
      }
      return count;
    },

    async deleteNotification(id) {
      const idx = notifications.findIndex((x) => x.id === id);
      if (idx >= 0) notifications.splice(idx, 1);
    },

    async getOrCreatePreferences(userId) {
      const existing = preferencesByUser.get(userId);
      if (existing) return existing;
      const created: NotificationPreferencesDto = {
        emailAchievementAlerts: true,
        emailMilestoneAlerts: true,
        emailStreakReminders: false,
        emailWeeklyDigest: false,
        emailProductAnnouncements: false,
        inAppToasts: true,
        inAppAchievementAlerts: true,
        accountSecurityEmailsLocked: true,
        updatedAt: now.toISOString(),
      };
      preferencesByUser.set(userId, created);
      return created;
    },

    async updatePreferences(userId, input) {
      const cur = await this.getOrCreatePreferences(userId);
      const next: NotificationPreferencesDto = {
        ...cur,
        ...input,
        accountSecurityEmailsLocked: true,
        updatedAt: now.toISOString(),
      };
      preferencesByUser.set(userId, next);
      return next;
    },

    async getRecipientForEmail(userId) {
      const u = users.find((x) => x.id === userId);
      if (!u) return null;
      const prefs = await this.getOrCreatePreferences(userId);
      return {
        userId: u.id,
        email: u.email,
        name: u.name,
        preferences: prefs,
      };
    },

    emailStore: {
      async findByDedupeKey(dedupeKey) {
        return emailLogs.find((l) => l.dedupeKey === dedupeKey) ?? null;
      },
      async findById(id) {
        return emailLogs.find((l) => l.id === id) ?? null;
      },
      async claimOrGetDelivery(input) {
        const existing = emailLogs.find(
          (l) => l.dedupeKey === input.dedupeKey
        );
        if (existing) {
          if (existing.status === "SENT" || existing.status === "SKIPPED") {
            return { log: existing, alreadyProcessed: true };
          }
          existing.status = "PENDING";
          existing.attempts += 1;
          return { log: existing, alreadyProcessed: false };
        }
        const created: EmailDeliveryLogDto = {
          id: nextId("elog"),
          userId: input.userId,
          templateKey: input.templateKey,
          dedupeKey: input.dedupeKey,
          status: "PENDING" as EmailDeliveryStatus,
          attempts: 1,
          provider: input.provider,
          lastError: null,
          sentAt: null,
          createdAt: now.toISOString(),
        };
        emailLogs.push(created);
        return { log: created, alreadyProcessed: false };
      },
      async finalizeDelivery(input) {
        const log = emailLogs.find((l) => l.id === input.id);
        if (!log) throw new Error("Missing log");
        log.status = input.status;
        log.lastError = input.lastError;
        log.sentAt = input.sentAt ? input.sentAt.toISOString() : null;
        return log;
      },
    },
  };

  const notificationsService = createNotificationService({
    repo,
    nowProvider: () => now,
  });

  const emailDeliveryService = createEmailDeliveryService({
    store: repo.emailStore,
    getRecipient: (userId) => repo.getRecipientForEmail(userId),
    nowProvider: () => now,
  });

  const achievementService = createAchievementService({
    repo,
    notifications: notificationsService,
    emailDelivery: emailDeliveryService,
    emailProvider: mockEmailProvider,
    nowProvider: () => now,
  });

  const eventHub = createEngagementEventHub({
    repo,
    achievements: achievementService,
    notifications: notificationsService,
    emailDelivery: emailDeliveryService,
    emailProvider: mockEmailProvider,
  });

  return {
    repo,
    notificationsService,
    emailDeliveryService,
    achievementService,
    eventHub,
    mockEmailProvider,
    getMetrics,
    unlocks,
    notifications,
    emailLogs,
    auditLogs,
    sentEmails,
    setFailEmail: (val: boolean) => {
      shouldFailEmailSend = val;
    },
    advanceSeconds: (sec: number) => {
      now = new Date(now.getTime() + sec * 1000);
    },
  };
}

// ============================================================================
// 1. VALIDATION & LINK SAFETY TESTS
// ============================================================================

test("Engagement validation enforces strict schemas and safe internal notification links", () => {
  assert.equal(
    CreateAdminAchievementSchema.safeParse({
      slug: "sql-master",
      title: "SQL Master",
      description: "Complete all SQL topics.",
      badgeColor: "#10B981",
      criteriaText: "Complete 4 SQL lessons",
      ruleType: "SUBJECT_LESSONS_COMPLETED",
      threshold: 4,
    }).success,
    false
  );

  assert.equal(
    UpdateNotificationPreferencesSchema.safeParse({}).success,
    false
  );
  assert.equal(
    UpdateNotificationPreferencesSchema.safeParse({
      emailAchievementAlerts: false,
      role: "ADMIN",
    }).success,
    false
  );
  assert.equal(
    UpdateNotificationPreferencesSchema.safeParse({
      emailAchievementAlerts: false,
    }).success,
    true
  );

  assert.equal(
    sanitizeInternalNotificationLink("/achievements?highlight=first-step"),
    "/achievements?highlight=first-step"
  );
  assert.equal(sanitizeInternalNotificationLink("https://evil.com"), null);
  assert.equal(sanitizeInternalNotificationLink("//evil.com/phish"), null);
  assert.equal(sanitizeInternalNotificationLink("javascript:alert(1)"), null);
});

// ============================================================================
// 2. ACHIEVEMENT PROGRESS, IDEMPOTENT UNLOCKING & ADMIN RBAC
// ============================================================================

test("Achievement evaluation tracks progress, unlocks at threshold cleanly, and stays idempotent on retries", async () => {
  const env = createEngagementInMemoryEnv();

  // Inactive achievements never appear in public catalog
  const publicCat = await env.achievementService.listPublicAchievements(
    { status: "all", page: 1, limit: 20 },
    "user_1"
  );
  assert.equal(publicCat.items.length, 4);
  assert.equal(publicCat.items[0].unlocked, false);

  // User completes 1 lesson -> unlocks first-step, does NOT unlock momentum-5
  const m1 = env.getMetrics("user_1");
  m1.completedLessonsCount = 1;
  m1.completedLessonsBySubject = { sql: 1 };

  const unlocked1 = await env.eventHub.handleEvent({
    type: "LESSON_COMPLETED",
    userId: "user_1",
    lessonId: "les_1",
    lessonTitle: "SELECT Basics",
    subjectSlug: "sql",
    lessonSlug: "select-basics",
    newlyCompleted: true,
  });

  assert.equal(unlocked1.length, 1);
  assert.equal(unlocked1[0].slug, "first-step");

  // Repeated event / retry NEVER duplicates unlock, notification, or email
  const unlockedDup = await env.eventHub.handleEvent({
    type: "LESSON_COMPLETED",
    userId: "user_1",
    lessonId: "les_1",
    lessonTitle: "SELECT Basics",
    subjectSlug: "sql",
    lessonSlug: "select-basics",
    newlyCompleted: true,
  });
  assert.equal(unlockedDup.length, 0);
  assert.equal(
    env.notifications.filter((n) => n.entityId === "ach_first_step").length,
    1
  );
  assert.equal(
    env.sentEmails.filter((e) => e.template === "ACHIEVEMENT_UNLOCKED").length,
    1
  );

  // Progress at 3 of 5 lessons
  m1.completedLessonsCount = 3;
  m1.completedLessonsBySubject = { sql: 2 };
  const midSummary = await env.achievementService.getMyAchievements("user_1");
  const momentumCard = midSummary.achievements.find(
    (a) => a.slug === "momentum-5"
  );
  assert.equal(momentumCard?.unlocked, false);
  assert.deepEqual(momentumCard?.progress, {
    current: 3,
    target: 5,
    percentage: 60,
  });

  // Reach 5 lessons + 3 SQL lessons -> unlocks both momentum-5 and sql-querier
  m1.completedLessonsCount = 5;
  m1.completedLessonsBySubject = { sql: 3 };
  const unlockedMulti = await env.achievementService.evaluateForUser(
    "user_1",
    "LESSON"
  );
  assert.equal(unlockedMulti.length, 2);
  assert.deepEqual(
    unlockedMulti.map((a) => a.slug).sort(),
    ["momentum-5", "sql-querier"]
  );

  // Verify streak milestone computation too
  const streakProg = computeAchievementProgress(
    { ruleType: "STREAK_DAYS", threshold: 7, subjectSlug: null },
    { ...m1, currentStreak: 4, longestStreak: 4 }
  );
  assert.deepEqual(streakProg, { current: 4, target: 7, percentage: 57 });

  // Verify cross-user isolation: user_2 has zero unlocks
  const user2Summary = await env.achievementService.getMyAchievements("user_2");
  assert.equal(user2Summary.unlockedCount, 0);
  assert.equal(user2Summary.totalPointsEarned, 0);
});

test("Admin-only achievement management enforces RBAC and protects already-unlocked rules", async () => {
  const env = createEngagementInMemoryEnv();

  // LEARNER & CONTENT_EDITOR rejected
  for (const role of ["LEARNER", "CONTENT_EDITOR"] as const) {
    await assert.rejects(
      () =>
        env.achievementService.createAdminAchievement({
          actorUserId: "u_nonadmin",
          actorRole: role,
          data: {
            slug: "quiz-master-5",
            title: "Quiz Master",
            description: "Pass 5 quizzes",
            badgeColor: "#10B981",
            iconName: "check",
            category: "Quizzes",
            criteriaText: "Pass 5 quizzes",
            ruleType: "PASSED_QUIZZES",
            threshold: 5,
            points: 30,
            isActive: true,
            sortOrder: 10,
          },
        }),
      (err: unknown) => err instanceof AppError && err.statusCode === 403
    );
  }

  // ADMIN creates & updates unused achievement
  const created = await env.achievementService.createAdminAchievement({
    actorUserId: "admin_1",
    actorRole: "ADMIN",
    data: {
      slug: "quiz-master-5",
      title: "Quiz Master",
      description: "Pass 5 quizzes",
      badgeColor: "#10B981",
      iconName: "check",
      category: "Quizzes",
      criteriaText: "Pass 5 quizzes",
      ruleType: "PASSED_QUIZZES",
      threshold: 5,
      points: 30,
      isActive: true,
      sortOrder: 10,
    },
  });
  assert.equal(created.slug, "quiz-master-5");

  // Duplicate slug blocked
  await assert.rejects(
    () =>
      env.achievementService.createAdminAchievement({
        actorUserId: "admin_1",
        actorRole: "ADMIN",
        data: {
          slug: "quiz-master-5",
          title: "Duplicate",
          description: "Duplicate slug test",
          badgeColor: "#10B981",
          iconName: "check",
          category: "Quizzes",
          criteriaText: "Pass 5 quizzes",
          ruleType: "PASSED_QUIZZES",
          threshold: 5,
          points: 30,
          isActive: true,
          sortOrder: 11,
        },
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 409
  );

  // Unlock ach_first_step -> Admin cannot delete or mutate threshold/ruleType, CAN archive (isActive: false)
  env.getMetrics("user_1").completedLessonsCount = 1;
  await env.achievementService.evaluateForUser("user_1", "LESSON");

  await assert.rejects(
    () =>
      env.achievementService.deleteAdminAchievement({
        id: "ach_first_step",
        actorUserId: "admin_1",
        actorRole: "ADMIN",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 409
  );

  await assert.rejects(
    () =>
      env.achievementService.updateAdminAchievement({
        id: "ach_first_step",
        actorUserId: "admin_1",
        actorRole: "ADMIN",
        data: { threshold: 2 },
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 409
  );

  const archived = await env.achievementService.updateAdminAchievement({
    id: "ach_first_step",
    actorUserId: "admin_1",
    actorRole: "ADMIN",
    data: { isActive: false },
  });
  assert.equal(archived.isActive, false);

  // Un-earned achievement can be deleted cleanly
  await env.achievementService.deleteAdminAchievement({
    id: created.id,
    actorUserId: "admin_1",
    actorRole: "ADMIN",
  });
});

// ============================================================================
// 3. NOTIFICATIONS CRUD, UNREAD COUNT, OWNERSHIP & DEDUPLICATION
// ============================================================================

test("Notifications support creation, unread counts, filtering, read/delete, dedupe, and owner isolation", async () => {
  const env = createEngagementInMemoryEnv();

  await env.eventHub.handleEvent({
    type: "USER_WELCOME",
    userId: "user_1",
    name: "Ada Learner",
    sendWelcomeEmail: true,
  });

  env.advanceSeconds(10);
  await env.eventHub.handleEvent({
    type: "QUIZ_SUBMITTED",
    userId: "user_1",
    attemptId: "att_1",
    quizTitle: "SQL Joins Quiz",
    percentage: 100,
    passed: true,
    lessonUrl: "/library/sql/joins",
  });

  // Duplicate quiz submission event creates zero extra notifications
  await env.eventHub.handleEvent({
    type: "QUIZ_SUBMITTED",
    userId: "user_1",
    attemptId: "att_1",
    quizTitle: "SQL Joins Quiz",
    percentage: 100,
    passed: true,
  });

  const listed = await env.notificationsService.listNotifications("user_1", {
    unreadOnly: false,
    page: 1,
    limit: 20,
  });
  assert.equal(listed.items.length, 2);
  assert.equal(listed.unreadCount, 2);
  assert.equal(listed.items[0].type, "QUIZ"); // Newest first

  // Cross-user read & delete blocked (403)
  await assert.rejects(
    () => env.notificationsService.markAsRead("user_2", listed.items[0].id),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );
  await assert.rejects(
    () =>
      env.notificationsService.deleteNotification("user_2", listed.items[0].id),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  // Mark one read
  const readOne = await env.notificationsService.markAsRead(
    "user_1",
    listed.items[0].id
  );
  assert.equal(readOne.read, true);
  assert.equal(await env.notificationsService.getUnreadCount("user_1"), 1);

  // Unread-only filter returns only remaining unread item
  const unreadOnly = await env.notificationsService.listNotifications(
    "user_1",
    { unreadOnly: true, page: 1, limit: 20 }
  );
  assert.equal(unreadOnly.items.length, 1);

  // Mark all read
  const markAll = await env.notificationsService.markAllAsRead("user_1");
  assert.equal(markAll.updatedCount, 1);
  assert.equal(await env.notificationsService.getUnreadCount("user_1"), 0);

  // Delete one
  await env.notificationsService.deleteNotification(
    "user_1",
    listed.items[0].id
  );
  const afterDel = await env.notificationsService.listNotifications("user_1", {
    unreadOnly: false,
    page: 1,
    limit: 20,
  });
  assert.equal(afterDel.items.length, 1);
});

// ============================================================================
// 4. EMAIL TEMPLATES, PREFERENCES, FAILURE HANDLING & RETRIES
// ============================================================================

test("Email templates, preference enforcement, credential scrubbing, failure logging & retry work cleanly", async () => {
  const env = createEngagementInMemoryEnv();

  // Verify templates render HTML + plain text fallback cleanly
  const welcome = buildWelcomeEmail("Ada <Script>");
  assert.ok(welcome.html.includes("Ada &lt;Script&gt;"));
  assert.ok(welcome.text.includes("Welcome to Learn Rubi"));

  const achEmail = buildAchievementUnlockedEmail("Ada", {
    title: "SQL Querier",
    description: "Complete 3 SQL lessons.",
    criteriaText: "Complete 3 SQL lessons",
    achievementSlug: "sql-querier",
  });
  assert.ok(achEmail.html.includes("sql-querier"));
  assert.ok(achEmail.text.includes("SQL Querier"));

  const streakEmail = buildStreakMilestoneEmail("Ada", { streakDays: 7 });
  assert.ok(streakEmail.subject.includes("7-day"));

  const milestoneEmail = buildLearningMilestoneEmail("Ada", {
    milestoneTitle: "Portfolio Ready",
    message: "You finished your first project.",
    linkUrl: "https://evil.com/phish", // sanitized back to base URL
  });
  assert.equal(milestoneEmail.html.includes("evil.com"), false);

  // Defaults + partial update preservation
  const defaultPrefs = await env.notificationsService.getPreferences("user_1");
  assert.equal(defaultPrefs.emailAchievementAlerts, true);
  assert.equal(defaultPrefs.inAppToasts, true);
  assert.equal(defaultPrefs.accountSecurityEmailsLocked, true);

  const updatedPrefs = await env.notificationsService.updatePreferences(
    "user_1",
    { emailAchievementAlerts: false }
  );
  assert.equal(updatedPrefs.emailAchievementAlerts, false);
  assert.equal(updatedPrefs.emailMilestoneAlerts, true); // Preserved
  assert.equal(updatedPrefs.inAppToasts, true); // Preserved

  // Essential welcome/security emails remain permitted even when optional emails disabled
  assert.equal(isEmailTemplateAllowedByPreferences("WELCOME", updatedPrefs), true);
  assert.equal(
    isEmailTemplateAllowedByPreferences("PASSWORD_RESET", updatedPrefs),
    true
  );
  assert.equal(
    isEmailTemplateAllowedByPreferences("ACHIEVEMENT_UNLOCKED", updatedPrefs),
    false
  );

  // Achievement unlock respects disabled emailAchievementAlerts (logs SKIPPED)
  env.getMetrics("user_1").completedLessonsCount = 1;
  await env.achievementService.evaluateForUser("user_1", "LESSON");
  assert.equal(
    env.sentEmails.filter((e) => e.template === "ACHIEVEMENT_UNLOCKED").length,
    0
  );
  assert.equal(env.emailLogs.some((l) => l.status === "SKIPPED"), true);

  // Re-enable emailAchievementAlerts, simulate provider outage, verify secret redaction & retry recovery
  await env.notificationsService.updatePreferences("user_1", {
    emailAchievementAlerts: true,
  });

  env.setFailEmail(true);
  const failedDispatch = await env.emailDeliveryService.dispatchForUser({
    userId: "user_1",
    templateKey: "WELCOME",
    dedupeKey: "welcome_retry_test",
    send: (recipient) =>
      env.mockEmailProvider.sendWelcomeEmail!(recipient.email, recipient.name),
  });
  assert.equal(failedDispatch.status, "FAILED");
  assert.ok(failedDispatch.logId);
  const failedLog = env.emailLogs.find((l) => l.id === failedDispatch.logId);
  assert.equal(failedLog?.status, "FAILED");
  // Secret token must be scrubbed in error log
  assert.equal(failedLog?.lastError?.includes("re_secret"), false);
  assert.ok(failedLog?.lastError?.includes("[REDACTED]"));
  assert.equal(
    sanitizeDeliveryError("Bearer secret_abc_123").includes("secret_abc_123"),
    false
  );

  // Recover provider -> retry succeeds cleanly & duplicate retry after SENT skips
  env.setFailEmail(false);
  const retried = await env.emailDeliveryService.retryDelivery({
    logId: failedDispatch.logId!,
    send: (recipient) =>
      env.mockEmailProvider.sendWelcomeEmail!(recipient.email, recipient.name),
  });
  assert.equal(retried.status, "SENT");
  assert.equal(failedLog?.attempts, 2);

  const dupRetry = await env.emailDeliveryService.retryDelivery({
    logId: failedDispatch.logId!,
    send: (recipient) =>
      env.mockEmailProvider.sendWelcomeEmail!(recipient.email, recipient.name),
  });
  assert.equal(dupRetry.status, "SKIPPED_DUPLICATE");
});
