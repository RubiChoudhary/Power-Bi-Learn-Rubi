import crypto from "node:crypto";
import { Role, type EmailDeliveryStatus, type NotificationType } from "@prisma/client";
import { BadRequestError, ForbiddenError } from "@/server/errors/AppError";
import { sanitizeInternalNotificationLink } from "@/lib/validations/engagement.schema";
import type { AdminRepository } from "@/repositories/admin.repository";
import type { EmailProvider } from "@/server/integrations/email";
import type { createEmailDeliveryService } from "@/services/emailDelivery.service";
import type { AnnouncementDispatchResultDto } from "@/types/admin";

export function createAdminNotificationService(deps: {
  repo: AdminRepository;
  emailDelivery?: ReturnType<typeof createEmailDeliveryService>;
  emailProvider?: EmailProvider;
  isProductionEnv?: () => boolean;
}) {
  const {
    repo,
    emailDelivery,
    emailProvider,
    isProductionEnv = () => process.env.NODE_ENV === "production",
  } = deps;

  function ensureAdmin(actorRole: Role) {
    if (actorRole !== Role.ADMIN) {
      throw new ForbiddenError(
        "Only Administrators can view notification logs or send announcements."
      );
    }
  }

  return {
    async listNotifications(
      actorRole: Role,
      query: {
        type?: NotificationType;
        unreadOnly: boolean;
        page: number;
        limit: number;
      }
    ) {
      ensureAdmin(actorRole);
      const { items, total } = await repo.listAdminNotifications(query);
      const totalPages = Math.max(1, Math.ceil(total / query.limit));
      return {
        items,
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

    async listEmailDeliveries(
      actorRole: Role,
      query: {
        status?: EmailDeliveryStatus;
        templateKey?: string;
        page: number;
        limit: number;
      }
    ) {
      ensureAdmin(actorRole);
      const { items, total } = await repo.listEmailDeliveries(query);
      const totalPages = Math.max(1, Math.ceil(total / query.limit));
      return {
        items,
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

    async createAnnouncement(input: {
      actorUserId: string;
      actorRole: Role;
      announcementKey?: string;
      title: string;
      body: string;
      type: "SYSTEM" | "CONTENT";
      audience: "ALL" | "LEARNERS" | "EDITORS" | "VERIFIED_ONLY";
      linkUrl?: string | null;
      sendEmail: boolean;
      confirmed: boolean;
    }): Promise<AnnouncementDispatchResultDto> {
      ensureAdmin(input.actorRole);

      if (!input.confirmed) {
        throw new BadRequestError(
          "Explicit confirmation is required before publishing a platform announcement."
        );
      }

      const announcementKey =
        input.announcementKey ||
        `ann_${crypto
          .createHash("sha256")
          .update(`${input.title}|${input.body}|${input.audience}`)
          .digest("hex")
          .slice(0, 16)}`;

      const safeLink = sanitizeInternalNotificationLink(input.linkUrl);
      const recipients = await repo.listAnnouncementRecipients(input.audience);

      const notificationsCreated = await repo.createAnnouncementNotifications({
        actorUserId: input.actorUserId,
        announcementKey,
        type: input.type,
        title: input.title,
        body: input.body,
        linkUrl: safeLink,
        audience: input.audience,
        recipientIds: recipients.map((r) => r.id),
      });

      const canSendBulkEmail =
        input.sendEmail &&
        isProductionEnv() &&
        Boolean(emailDelivery) &&
        Boolean(emailProvider?.isConfigured()) &&
        Boolean(emailProvider?.sendLearningMilestoneEmail);

      let emailsSent = 0;
      let emailsSkipped = 0;
      let emailsFailed = 0;

      if (canSendBulkEmail && emailDelivery && emailProvider?.sendLearningMilestoneEmail) {
        const sendFn =
          emailProvider.sendLearningMilestoneEmail.bind(emailProvider);
        for (const r of recipients) {
          if (!r.emailProductAnnouncements) {
            emailsSkipped += 1;
            continue;
          }
          const res = await emailDelivery.dispatchForUser({
            userId: r.id,
            templateKey: "ANNOUNCEMENT",
            dedupeKey: `announcement_email:${announcementKey}:${r.id}`,
            send: (rec) =>
              sendFn(rec.email, rec.name, {
                milestoneTitle: input.title,
                message: input.body,
                linkUrl: safeLink,
              }),
          });
          if (res.status === "SENT") emailsSent += 1;
          else if (res.status === "FAILED") emailsFailed += 1;
          else emailsSkipped += 1;
        }
      }

      return {
        announcementKey,
        targetCount: recipients.length,
        notificationsCreated,
        emailsSent,
        emailsSkipped,
        emailsFailed,
        emailDispatchSkippedInTestOrUnconfigured:
          input.sendEmail && !canSendBulkEmail,
      };
    },
  };
}
