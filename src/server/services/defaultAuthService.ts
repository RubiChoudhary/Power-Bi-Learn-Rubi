import "server-only";
import { prisma } from "@/lib/prisma";
import { emailService } from "@/server/integrations/email";
import { emitLearningEvent } from "./defaultEngagementServices";
import { createAuthService } from "./authService";

export const authService = createAuthService({
  prisma,
  email: emailService,
  onWelcome: async ({ userId, name, sendWelcomeEmail }) => {
    await emitLearningEvent({
      type: "USER_WELCOME",
      userId,
      name,
      sendWelcomeEmail,
    });
  },
});
