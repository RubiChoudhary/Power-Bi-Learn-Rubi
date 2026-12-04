import "server-only";
import { prisma } from "@/lib/prisma";
import { emailService } from "@/server/integrations/email";
import { createAuthService } from "./authService";

export const authService = createAuthService({
  prisma,
  email: emailService,
});
