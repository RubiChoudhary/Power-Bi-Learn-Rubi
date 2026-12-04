import "server-only";
import { prisma } from "@/lib/prisma";
import { createPrismaEngagementRepository } from "@/repositories/engagement.repository";
import { emailService } from "@/server/integrations/email";
import { createAchievementService } from "@/services/achievement.service";
import { createEmailDeliveryService } from "@/services/emailDelivery.service";
import {
  createEngagementEventHub,
  type LearningEngagementEvent,
} from "@/services/engagementEventHub";
import { createNotificationService } from "@/services/notification.service";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";

const engagementRepo = createPrismaEngagementRepository(prisma);

export const notificationService = createNotificationService({
  repo: engagementRepo,
});

export const emailDeliveryService = createEmailDeliveryService({
  store: engagementRepo.emailStore,
  getRecipient: (userId) => engagementRepo.getRecipientForEmail(userId),
});

export const achievementService = createAchievementService({
  repo: engagementRepo,
  notifications: notificationService,
  emailDelivery: emailDeliveryService,
  emailProvider: emailService,
});

export const engagementEventHub = createEngagementEventHub({
  repo: engagementRepo,
  achievements: achievementService,
  notifications: notificationService,
  emailDelivery: emailDeliveryService,
  emailProvider: emailService,
  // Never block core HTTP learning actions while dispatching external transactional email
  scheduleEmailTask: (task) => {
    void task().catch((err) => {
      console.error(
        "[DEFERRED_EMAIL_TASK_ERROR]",
        err instanceof Error ? err.message : "Unknown error"
      );
    });
  },
});

export async function emitLearningEvent(
  event: LearningEngagementEvent
): Promise<UnlockedAchievementNoticeDto[]> {
  try {
    return await engagementEventHub.handleEvent(event);
  } catch (err) {
    console.error(
      "[ENGAGEMENT_EVENT_ERROR]",
      event.type,
      err instanceof Error ? err.message : "Unknown error"
    );
    return [];
  }
}
