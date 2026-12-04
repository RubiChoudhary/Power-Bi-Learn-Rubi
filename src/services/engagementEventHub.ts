import type { EngagementRepository } from "@/repositories/engagement.repository";
import type { EmailProvider } from "@/server/integrations/email";
import type { createAchievementService } from "@/services/achievement.service";
import type { createEmailDeliveryService } from "@/services/emailDelivery.service";
import type { createNotificationService } from "@/services/notification.service";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";

export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100] as const;

export type LearningEngagementEvent =
  | {
      type: "USER_WELCOME";
      userId: string;
      name: string;
      sendWelcomeEmail?: boolean;
    }
  | {
      type: "LESSON_COMPLETED";
      userId: string;
      lessonId: string;
      lessonTitle: string;
      subjectSlug: string;
      lessonSlug: string;
      newlyCompleted: boolean;
    }
  | {
      type: "MIGRATION_COMPLETED";
      userId: string;
    }
  | {
      type: "QUIZ_SUBMITTED";
      userId: string;
      attemptId: string;
      quizTitle: string;
      percentage: number;
      passed: boolean;
      lessonUrl?: string;
    }
  | {
      type: "PRACTICE_SUBMITTED";
      userId: string;
      challengeId: string;
      challengeSlug: string;
      challengeTitle: string;
      isCorrect: boolean;
    }
  | {
      type: "INTERVIEW_PRACTICED";
      userId: string;
      practiced: boolean;
    }
  | {
      type: "INTERVIEW_SUBMITTED";
      userId: string;
    }
  | {
      type: "PROJECT_COMPLETED";
      userId: string;
      projectId: string;
      projectSlug: string;
      projectTitle: string;
    };

export function createEngagementEventHub(deps: {
  repo: EngagementRepository;
  achievements: ReturnType<typeof createAchievementService>;
  notifications: ReturnType<typeof createNotificationService>;
  emailDelivery?: ReturnType<typeof createEmailDeliveryService>;
  emailProvider?: EmailProvider;
  scheduleEmailTask?: (task: () => Promise<void>) => void;
}) {
  const {
    repo,
    achievements,
    notifications,
    emailDelivery,
    emailProvider,
    scheduleEmailTask,
  } = deps;

  async function runEmailTask(task: () => Promise<void>) {
    if (scheduleEmailTask) {
      scheduleEmailTask(task);
      return;
    }
    await task();
  }

  async function evaluateStreakMilestones(userId: string) {
    try {
      const metrics = await repo.getUserLearningMetrics(userId);
      const streak = metrics.currentStreak;
      for (const milestone of STREAK_MILESTONES) {
        if (streak >= milestone) {
          const notifResult = await notifications.notifyStreakMilestone(
            userId,
            milestone
          );
          if (
            notifResult.created &&
            milestone === streak &&
            emailDelivery &&
            emailProvider?.sendStreakMilestoneEmail
          ) {
            const sendFn =
              emailProvider.sendStreakMilestoneEmail.bind(emailProvider);
            await runEmailTask(async () => {
              await emailDelivery.dispatchForUser({
                userId,
                templateKey: "STREAK_MILESTONE",
                dedupeKey: `streak_email:${userId}:${milestone}`,
                send: (recipient) =>
                  sendFn(recipient.email, recipient.name, {
                    streakDays: milestone,
                  }),
              });
            });
          }
        }
      }
    } catch (err) {
      console.error(
        "[STREAK_MILESTONE_ERROR]",
        err instanceof Error ? err.message : "Unknown error"
      );
    }
  }

  return {
    async handleEvent(
      event: LearningEngagementEvent
    ): Promise<UnlockedAchievementNoticeDto[]> {
      switch (event.type) {
        case "USER_WELCOME": {
          await notifications.notifyWelcome(event.userId, event.name);
          if (
            event.sendWelcomeEmail &&
            emailDelivery &&
            emailProvider?.sendWelcomeEmail
          ) {
            const sendFn = emailProvider.sendWelcomeEmail.bind(emailProvider);
            await runEmailTask(async () => {
              await emailDelivery.dispatchForUser({
                userId: event.userId,
                templateKey: "WELCOME",
                dedupeKey: `welcome_email:${event.userId}`,
                send: (recipient) => sendFn(recipient.email, recipient.name),
              });
            });
          }
          return [];
        }

        case "LESSON_COMPLETED": {
          if (event.newlyCompleted) {
            await notifications.notifyLessonCompleted(event.userId, {
              id: event.lessonId,
              title: event.lessonTitle,
              subjectSlug: event.subjectSlug,
              slug: event.lessonSlug,
            });
          }
          await evaluateStreakMilestones(event.userId);
          return achievements.evaluateForUser(event.userId, "LESSON");
        }

        case "MIGRATION_COMPLETED": {
          return achievements.evaluateForUser(event.userId, "ALL");
        }

        case "QUIZ_SUBMITTED": {
          await notifications.notifyQuizResult(event.userId, {
            id: event.attemptId,
            quizTitle: event.quizTitle,
            percentage: event.percentage,
            passed: event.passed,
            lessonUrl: event.lessonUrl,
          });
          await evaluateStreakMilestones(event.userId);
          return achievements.evaluateForUser(event.userId, "QUIZ");
        }

        case "PRACTICE_SUBMITTED": {
          if (event.isCorrect) {
            await notifications.notifyPracticeSolved(event.userId, {
              id: event.challengeId,
              slug: event.challengeSlug,
              title: event.challengeTitle,
            });
          }
          await evaluateStreakMilestones(event.userId);
          return achievements.evaluateForUser(event.userId, "PRACTICE");
        }

        case "INTERVIEW_PRACTICED": {
          if (!event.practiced) return [];
          await evaluateStreakMilestones(event.userId);
          return achievements.evaluateForUser(event.userId, "INTERVIEW");
        }

        case "INTERVIEW_SUBMITTED": {
          await evaluateStreakMilestones(event.userId);
          return achievements.evaluateForUser(event.userId, "STREAK");
        }

        case "PROJECT_COMPLETED": {
          await notifications.notifyProjectCompleted(event.userId, {
            id: event.projectId,
            slug: event.projectSlug,
            title: event.projectTitle,
          });
          await evaluateStreakMilestones(event.userId);
          return achievements.evaluateForUser(event.userId, "PROJECT");
        }
      }
    },
  };
}
