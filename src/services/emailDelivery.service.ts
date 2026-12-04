import type { EmailDeliveryStatus } from "@prisma/client";
import type {
  EmailDeliveryLogDto,
  EmailTemplateKey,
  NotificationPreferencesDto,
} from "@/types/engagement";
import type { EmailSendResult } from "@/server/integrations/email";

export interface EmailDeliveryStore {
  findByDedupeKey(dedupeKey: string): Promise<EmailDeliveryLogDto | null>;
  findById(id: string): Promise<EmailDeliveryLogDto | null>;
  claimOrGetDelivery(input: {
    userId: string | null;
    templateKey: EmailTemplateKey;
    dedupeKey: string;
    provider: string;
  }): Promise<{ log: EmailDeliveryLogDto; alreadyProcessed: boolean }>;
  finalizeDelivery(input: {
    id: string;
    status: EmailDeliveryStatus;
    lastError: string | null;
    sentAt: Date | null;
  }): Promise<EmailDeliveryLogDto>;
}

export interface EmailRecipientLookup {
  userId: string;
  email: string;
  name: string;
  preferences: NotificationPreferencesDto;
}

export function sanitizeDeliveryError(err: unknown): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === "string"
      ? err
      : "Email delivery error";
  // Strip any accidental bearer/key fragments and bound length cleanly
  return raw
    .replace(/re_[a-zA-Z0-9_-]+/g, "[REDACTED]")
    .replace(/Bearer\s+\S+/gi, "[REDACTED]")
    .slice(0, 180);
}

export function isEmailTemplateAllowedByPreferences(
  templateKey: EmailTemplateKey,
  prefs: NotificationPreferencesDto
): boolean {
  switch (templateKey) {
    case "EMAIL_VERIFICATION":
    case "PASSWORD_RESET":
    case "PASSWORD_CHANGED":
    case "WELCOME":
      // Essential onboarding/security messages cannot be silenced via optional toggles
      return true;
    case "ACHIEVEMENT_UNLOCKED":
      return prefs.emailAchievementAlerts;
    case "STREAK_MILESTONE":
      return prefs.emailMilestoneAlerts || prefs.emailStreakReminders;
    case "LEARNING_MILESTONE":
      return prefs.emailMilestoneAlerts;
    case "ANNOUNCEMENT":
      return prefs.emailProductAnnouncements;
    default:
      return false;
  }
}

export interface DispatchEmailResult {
  status: "SENT" | "FAILED" | "SKIPPED_PREFERENCE" | "SKIPPED_DUPLICATE" | "SKIPPED_NO_RECIPIENT";
  logId?: string;
  reason?: string;
}

export function createEmailDeliveryService(deps: {
  store: EmailDeliveryStore;
  getRecipient: (userId: string) => Promise<EmailRecipientLookup | null>;
  nowProvider?: () => Date;
}) {
  const { store, getRecipient, nowProvider = () => new Date() } = deps;

  return {
    async dispatchForUser(input: {
      userId: string;
      templateKey: EmailTemplateKey;
      dedupeKey: string;
      provider?: string;
      send: (recipient: { email: string; name: string }) => Promise<EmailSendResult>;
    }): Promise<DispatchEmailResult> {
      const recipient = await getRecipient(input.userId);
      if (!recipient) {
        return { status: "SKIPPED_NO_RECIPIENT" };
      }

      const existing = await store.findByDedupeKey(input.dedupeKey);
      if (existing && (existing.status === "SENT" || existing.status === "SKIPPED")) {
        return { status: "SKIPPED_DUPLICATE", logId: existing.id };
      }

      const allowed = isEmailTemplateAllowedByPreferences(
        input.templateKey,
        recipient.preferences
      );

      const claimed = await store.claimOrGetDelivery({
        userId: input.userId,
        templateKey: input.templateKey,
        dedupeKey: input.dedupeKey,
        provider: input.provider ?? "resend",
      });

      if (claimed.alreadyProcessed) {
        return { status: "SKIPPED_DUPLICATE", logId: claimed.log.id };
      }

      if (!allowed) {
        await store.finalizeDelivery({
          id: claimed.log.id,
          status: "SKIPPED",
          lastError: "Disabled by user notification preferences.",
          sentAt: null,
        });
        return { status: "SKIPPED_PREFERENCE", logId: claimed.log.id };
      }

      try {
        const result = await input.send({
          email: recipient.email,
          name: recipient.name,
        });

        if (result.delivered) {
          await store.finalizeDelivery({
            id: claimed.log.id,
            status: "SENT",
            lastError: null,
            sentAt: nowProvider(),
          });
          return { status: "SENT", logId: claimed.log.id };
        }

        const reason = sanitizeDeliveryError(
          result.reason || "Email provider did not confirm delivery."
        );
        await store.finalizeDelivery({
          id: claimed.log.id,
          status: "FAILED",
          lastError: reason,
          sentAt: null,
        });
        return { status: "FAILED", logId: claimed.log.id, reason };
      } catch (err) {
        const reason = sanitizeDeliveryError(err);
        await store.finalizeDelivery({
          id: claimed.log.id,
          status: "FAILED",
          lastError: reason,
          sentAt: null,
        });
        return { status: "FAILED", logId: claimed.log.id, reason };
      }
    },

    async retryDelivery(input: {
      logId: string;
      send: (recipient: { email: string; name: string }) => Promise<EmailSendResult>;
    }): Promise<DispatchEmailResult> {
      const existing = await store.findById(input.logId);
      if (!existing || !existing.userId) {
        return { status: "SKIPPED_NO_RECIPIENT" };
      }
      if (existing.status === "SENT") {
        return { status: "SKIPPED_DUPLICATE", logId: existing.id };
      }
      const dedupeKey = existing.dedupeKey ?? `retry_${existing.id}`;
      return this.dispatchForUser({
        userId: existing.userId,
        templateKey: existing.templateKey as EmailTemplateKey,
        dedupeKey,
        provider: existing.provider,
        send: input.send,
      });
    },
  };
}
