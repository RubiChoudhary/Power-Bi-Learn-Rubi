import "server-only";
import { prisma } from "@/lib/prisma";
import { createPrismaAdminRepository } from "@/repositories/admin.repository";
import { emailService } from "@/server/integrations/email";
import { emailDeliveryService } from "@/server/services/defaultEngagementServices";
import { createAdminAnalyticsService } from "@/services/adminAnalytics.service";
import { createAdminAuditService } from "@/services/adminAudit.service";
import { createAdminNotificationService } from "@/services/adminNotification.service";
import { createAdminSettingsService } from "@/services/adminSettings.service";
import { createAdminUserService } from "@/services/adminUser.service";

const adminRepo = createPrismaAdminRepository(prisma);

export const adminUserService = createAdminUserService({ repo: adminRepo });
export const adminAuditService = createAdminAuditService({ repo: adminRepo });
export const adminSettingsService = createAdminSettingsService({
  repo: adminRepo,
});
export const adminAnalyticsService = createAdminAnalyticsService({
  repo: adminRepo,
});
export const adminNotificationService = createAdminNotificationService({
  repo: adminRepo,
  emailDelivery: emailDeliveryService,
  emailProvider: emailService,
});
