import type { NotificationType } from "@prisma/client";
import { ForbiddenError, NotFoundError } from "@/server/errors/AppError";
import type { EngagementRepository } from "@/repositories/engagement.repository";
import { sanitizeInternalNotificationLink } from "@/lib/validations/engagement.schema";
import type {
  NotificationDto,
  NotificationPreferencesDto,
} from "@/types/engagement";

export function createNotificationService(deps: {
  repo: EngagementRepository;
  nowProvider?: () => Date;
}) {
  const { repo, nowProvider = () => new Date() } = deps;

  async function createSafe(input: {
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    linkUrl?: string | null;
    entityType?: string | null;
    entityId?: string | null;
    dedupeKey?: string | null;
  }): Promise<{ created: boolean; notification: NotificationDto }> {
    return repo.createNotificationIfAbsent(
      {
        userId: input.userId,
        type: input.type,
        title: input.title,
        body: input.body,
        linkUrl: sanitizeInternalNotificationLink(input.linkUrl),
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
        dedupeKey: input.dedupeKey ?? null,
      },
      nowProvider()
    );
  }

  return {
    createSafeNotification: createSafe,

    async notifyWelcome(userId: string, name: string) {
      return createSafe({
        userId,
        type: "SYSTEM",
        title: `Welcome to Skill Bloom, ${name}!`,
        body: "Start your first Data Analytics or Power BI lesson to unlock milestones and build your learning streak.",
        linkUrl: "/library",
        entityType: "User",
        entityId: userId,
        dedupeKey: `welcome:${userId}`,
      });
    },

    async notifyAchievementUnlocked(
      userId: string,
      achievement: {
        id: string;
        slug: string;
        title: string;
        criteriaText: string;
      }
    ) {
      const prefs = await repo.getOrCreatePreferences(userId);
      if (!prefs.inAppAchievementAlerts) {
        return { created: false, suppressedByPreference: true as const };
      }
      return createSafe({
        userId,
        type: "ACHIEVEMENT",
        title: `Achievement unlocked: ${achievement.title}`,
        body: `${achievement.criteriaText} — view your badge on the Achievements page.`,
        linkUrl: `/achievements?highlight=${encodeURIComponent(achievement.slug)}`,
        entityType: "Achievement",
        entityId: achievement.id,
        dedupeKey: `ach:${achievement.id}`,
      });
    },

    async notifyLessonCompleted(
      userId: string,
      lesson: { id: string; title: string; subjectSlug: string; slug: string }
    ) {
      return createSafe({
        userId,
        type: "LESSON",
        title: `Lesson completed: ${lesson.title}`,
        body: "Great job mastering this topic. Try its Knowledge Check or move on to the next lesson.",
        linkUrl: `/library/${lesson.subjectSlug}/${lesson.slug}`,
        entityType: "Lesson",
        entityId: lesson.id,
        dedupeKey: `lesson:${lesson.id}:completed`,
      });
    },

    async notifyQuizResult(
      userId: string,
      attempt: {
        id: string;
        quizTitle: string;
        percentage: number;
        passed: boolean;
        lessonUrl?: string;
      }
    ) {
      return createSafe({
        userId,
        type: "QUIZ",
        title: attempt.passed
          ? `Quiz passed (${attempt.percentage}%): ${attempt.quizTitle}`
          : `Quiz result (${attempt.percentage}%): ${attempt.quizTitle}`,
        body: attempt.passed
          ? "You passed the knowledge check and added progress toward Quiz Sharp."
          : "Review the explanations and retake the quiz anytime to boost your score.",
        linkUrl: attempt.lessonUrl ?? "/library",
        entityType: "QuizAttempt",
        entityId: attempt.id,
        dedupeKey: `quiz_attempt:${attempt.id}:submitted`,
      });
    },

    async notifyPracticeSolved(
      userId: string,
      challenge: { id: string; slug: string; title: string }
    ) {
      return createSafe({
        userId,
        type: "PRACTICE",
        title: `Practice challenge solved: ${challenge.title}`,
        body: "Your solution passed verification in the Practice Zone.",
        linkUrl: `/practice?challenge=${encodeURIComponent(challenge.slug)}`,
        entityType: "PracticeChallenge",
        entityId: challenge.id,
        dedupeKey: `practice:${challenge.id}:solved`,
      });
    },

    async notifyProjectCompleted(
      userId: string,
      project: { id: string; slug: string; title: string }
    ) {
      return createSafe({
        userId,
        type: "PROJECT",
        title: `Portfolio project completed: ${project.title}`,
        body: "Submit your GitHub or live dashboard link on the project workspace page to showcase your work.",
        linkUrl: `/projects/${project.slug}`,
        entityType: "Project",
        entityId: project.id,
        dedupeKey: `project:${project.id}:completed`,
      });
    },

    async notifyStreakMilestone(userId: string, streakDays: number) {
      return createSafe({
        userId,
        type: "STREAK",
        title: `${streakDays}-day learning streak reached!`,
        body: `You stayed active for ${streakDays} consecutive days. Keep your momentum going!`,
        linkUrl: "/",
        entityType: "LearningStreak",
        entityId: String(streakDays),
        dedupeKey: `streak:${streakDays}`,
      });
    },

    async listNotifications(
      userId: string,
      query: {
        unreadOnly: boolean;
        type?: NotificationType;
        page: number;
        limit: number;
      }
    ) {
      const result = await repo.listNotifications(userId, query);
      const totalPages = Math.max(1, Math.ceil(result.total / query.limit));
      return {
        items: result.items,
        unreadCount: result.unreadCount,
        meta: {
          page: query.page,
          limit: query.limit,
          total: result.total,
          totalPages,
          hasNextPage: query.page < totalPages,
          hasPreviousPage: query.page > 1,
        },
      };
    },

    async getUnreadCount(userId: string) {
      return repo.getUnreadCount(userId);
    },

    async markAsRead(userId: string, notificationId: string, read = true) {
      const found = await repo.findNotificationOwnerAndRecord(notificationId);
      if (!found) {
        throw new NotFoundError("Notification not found.");
      }
      if (found.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to update this notification."
        );
      }
      if (read && found.notification.read) {
        return found.notification;
      }
      return repo.setNotificationRead(notificationId, read, nowProvider());
    },

    async markAllAsRead(userId: string) {
      const updatedCount = await repo.markAllNotificationsRead(
        userId,
        nowProvider()
      );
      return { updatedCount };
    },

    async deleteNotification(userId: string, notificationId: string) {
      const found = await repo.findNotificationOwnerAndRecord(notificationId);
      if (!found) {
        throw new NotFoundError("Notification not found.");
      }
      if (found.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to delete this notification."
        );
      }
      await repo.deleteNotification(notificationId);
    },

    async getPreferences(userId: string): Promise<NotificationPreferencesDto> {
      return repo.getOrCreatePreferences(userId);
    },

    async updatePreferences(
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
    ): Promise<NotificationPreferencesDto> {
      return repo.updatePreferences(userId, input);
    },
  };
}
