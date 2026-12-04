import { AccountStatus, PrismaClient, Role } from "@prisma/client";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "@/server/errors/AppError";
import {
  generateSecureToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "@/server/auth/crypto";
import type { EmailProvider, EmailSendResult } from "@/server/integrations/email";

const VERIFY_TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const RESET_TOKEN_TTL_MS = 1000 * 60 * 60; // 1 hour

export interface AuthServiceDeps {
  prisma: PrismaClient;
  email: EmailProvider;
  requireEmailVerification?: () => boolean;
  onWelcome?: (input: {
    userId: string;
    name: string;
    sendWelcomeEmail: boolean;
  }) => Promise<void>;
}

export function defaultRequireEmailVerification(): boolean {
  return process.env.REQUIRE_EMAIL_VERIFICATION === "true";
}

export function createAuthService(deps: AuthServiceDeps) {
  const { prisma, email } = deps;
  const mustVerifyEmail =
    deps.requireEmailVerification ?? defaultRequireEmailVerification;

  return {
    async registerUser(input: {
      name: string;
      email: string;
      password: string;
      ipAddress?: string;
    }): Promise<{
      user: {
        id: string;
        name: string;
        email: string;
        role: Role;
        emailVerifiedAt: Date | null;
      };
      emailDelivery: EmailSendResult;
    }> {
      const platformCfg = await (
        prisma as unknown as {
          systemSetting?: {
            findUnique: (args: {
              where: { key: string };
            }) => Promise<{ value: unknown } | null>;
          };
        }
      ).systemSetting?.findUnique({ where: { key: "platform_config" } });
      const cfgVal = platformCfg?.value as
        | { publicRegistrationEnabled?: boolean }
        | undefined;
      if (cfgVal && cfgVal.publicRegistrationEnabled === false) {
        throw new ForbiddenError(
          "Public registration is currently disabled by platform administrators.",
          "REGISTRATION_DISABLED"
        );
      }

      const normalizedEmail = input.email.trim().toLowerCase();
      const existing = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });

      if (existing) {
        throw new ConflictError(
          "An account with this email address already exists.",
          "EMAIL_EXISTS"
        );
      }

      const passwordHash = await hashPassword(input.password);
      const { rawToken, tokenHash } = generateSecureToken(32);
      const expiresAt = new Date(Date.now() + VERIFY_TOKEN_TTL_MS);
      const now = new Date();

      const createdUser = await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            name: input.name.trim(),
            email: normalizedEmail,
            passwordHash,
            role: Role.LEARNER, // Always force LEARNER on public registration
            status: AccountStatus.ACTIVE,
            acceptedTermsAt: now,
            profile: { create: { timezone: "UTC" } },
            preference: { create: {} },
            streak: { create: {} },
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            emailVerifiedAt: true,
          },
        });

        await tx.emailVerificationToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt,
          },
        });

        await tx.auditLog.create({
          data: {
            actorUserId: user.id,
            action: "USER_REGISTERED",
            entityType: "User",
            entityId: user.id,
            ipAddress: input.ipAddress ?? null,
          },
        });

        return user;
      });

      const emailDelivery = await email.sendVerificationEmail(
        createdUser.email,
        createdUser.name,
        rawToken
      );

      if (deps.onWelcome) {
        try {
          await deps.onWelcome({
            userId: createdUser.id,
            name: createdUser.name,
            sendWelcomeEmail: !mustVerifyEmail(),
          });
        } catch {
          // Non-fatal welcome hook
        }
      }

      return { user: createdUser, emailDelivery };
    },

    async verifyCredentialsForLogin(input: {
      email: string;
      password: string;
      ipAddress?: string;
    }) {
      const platformCfg = await (
        prisma as unknown as {
          systemSetting?: {
            findUnique: (args: {
              where: { key: string };
            }) => Promise<{ value: unknown } | null>;
          };
        }
      ).systemSetting?.findUnique({ where: { key: "platform_config" } });
      const cfgVal = platformCfg?.value as
        | { publicRegistrationEnabled?: boolean }
        | undefined;
      if (cfgVal && cfgVal.publicRegistrationEnabled === false) {
        throw new ForbiddenError(
          "Public registration is currently disabled by platform administrators.",
          "REGISTRATION_DISABLED"
        );
      }

      const normalizedEmail = input.email.trim().toLowerCase();
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true,
          name: true,
          email: true,
          passwordHash: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          deletedAt: true,
        },
      });

      // Constant generic message for unknown email or wrong password
      if (!user || user.deletedAt !== null) {
        throw new UnauthorizedError(
          "Invalid email or password.",
          "INVALID_CREDENTIALS"
        );
      }

      const valid = await verifyPassword(input.password, user.passwordHash);
      if (!valid) {
        await prisma.auditLog.create({
          data: {
            actorUserId: user.id,
            action: "LOGIN_FAILED",
            entityType: "User",
            entityId: user.id,
            ipAddress: input.ipAddress ?? null,
          },
        });
        throw new UnauthorizedError(
          "Invalid email or password.",
          "INVALID_CREDENTIALS"
        );
      }

      if (user.status !== AccountStatus.ACTIVE) {
        throw new ForbiddenError(
          "This account has been suspended. Please contact support.",
          "ACCOUNT_SUSPENDED"
        );
      }

      if (mustVerifyEmail() && !user.emailVerifiedAt) {
        throw new ForbiddenError(
          "Please verify your email address before signing in.",
          "EMAIL_NOT_VERIFIED"
        );
      }

      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerifiedAt: user.emailVerifiedAt,
      };
    },

    async verifyEmailToken(rawToken: string) {
      const tokenHash = hashToken(rawToken);
      const now = new Date();

      const record = await prisma.emailVerificationToken.findUnique({
        where: { tokenHash },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              emailVerifiedAt: true,
              deletedAt: true,
            },
          },
        },
      });

      if (
        !record ||
        record.usedAt !== null ||
        record.expiresAt <= now ||
        record.user.deletedAt !== null
      ) {
        throw new BadRequestError("Verification link is invalid or has expired.");
      }

      const verifiedAt = record.user.emailVerifiedAt ?? now;

      await prisma.$transaction([
        prisma.emailVerificationToken.update({
          where: { id: record.id },
          data: { usedAt: now },
        }),
        prisma.emailVerificationToken.updateMany({
          where: { userId: record.userId, usedAt: null, id: { not: record.id } },
          data: { usedAt: now },
        }),
        prisma.user.update({
          where: { id: record.userId },
          data: { emailVerifiedAt: verifiedAt },
        }),
        prisma.auditLog.create({
          data: {
            actorUserId: record.userId,
            action: "EMAIL_VERIFIED",
            entityType: "User",
            entityId: record.userId,
          },
        }),
      ]);

      if (deps.onWelcome) {
        try {
          await deps.onWelcome({
            userId: record.userId,
            name: record.user.name,
            sendWelcomeEmail: true,
          });
        } catch {
          // Non-fatal welcome hook
        }
      }

      return { verified: true, emailVerifiedAt: verifiedAt };
    },

    async resendVerificationEmail(rawEmail: string): Promise<{
      accepted: true;
      emailDelivery?: EmailSendResult;
    }> {
      const normalizedEmail = rawEmail.trim().toLowerCase();
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true,
          name: true,
          email: true,
          emailVerifiedAt: true,
          deletedAt: true,
          status: true,
        },
      });

      // Generic return prevents email enumeration
      if (
        !user ||
        user.deletedAt !== null ||
        user.status !== AccountStatus.ACTIVE ||
        user.emailVerifiedAt !== null
      ) {
        return { accepted: true };
      }

      const { rawToken, tokenHash } = generateSecureToken(32);
      const expiresAt = new Date(Date.now() + VERIFY_TOKEN_TTL_MS);
      const now = new Date();

      await prisma.$transaction([
        prisma.emailVerificationToken.updateMany({
          where: { userId: user.id, usedAt: null },
          data: { usedAt: now },
        }),
        prisma.emailVerificationToken.create({
          data: { userId: user.id, tokenHash, expiresAt },
        }),
      ]);

      const emailDelivery = await email.sendVerificationEmail(
        user.email,
        user.name,
        rawToken
      );

      return { accepted: true, emailDelivery };
    },

    async requestPasswordReset(rawEmail: string): Promise<{
      accepted: true;
      emailDelivery?: EmailSendResult;
    }> {
      const normalizedEmail = rawEmail.trim().toLowerCase();
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true,
          name: true,
          email: true,
          deletedAt: true,
          status: true,
        },
      });

      // Never create tokens for unknown or inactive accounts, yet return same generic result
      if (
        !user ||
        user.deletedAt !== null ||
        user.status !== AccountStatus.ACTIVE
      ) {
        return { accepted: true };
      }

      const { rawToken, tokenHash } = generateSecureToken(32);
      const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
      const now = new Date();

      await prisma.$transaction([
        prisma.passwordResetToken.updateMany({
          where: { userId: user.id, usedAt: null },
          data: { usedAt: now },
        }),
        prisma.passwordResetToken.create({
          data: { userId: user.id, tokenHash, expiresAt },
        }),
        prisma.auditLog.create({
          data: {
            actorUserId: user.id,
            action: "PASSWORD_RESET_REQUESTED",
            entityType: "User",
            entityId: user.id,
          },
        }),
      ]);

      const emailDelivery = await email.sendPasswordResetEmail(
        user.email,
        user.name,
        rawToken
      );

      return { accepted: true, emailDelivery };
    },

    async resetPasswordWithToken(input: {
      token: string;
      newPassword: string;
    }): Promise<{ ok: true }> {
      const tokenHash = hashToken(input.token);
      const now = new Date();

      const record = await prisma.passwordResetToken.findUnique({
        where: { tokenHash },
        include: {
          user: { select: { id: true, email: true, name: true, deletedAt: true } },
        },
      });

      if (
        !record ||
        record.usedAt !== null ||
        record.expiresAt <= now ||
        record.user.deletedAt !== null
      ) {
        throw new BadRequestError("Password reset link is invalid or has expired.");
      }

      const passwordHash = await hashPassword(input.newPassword);

      await prisma.$transaction([
        prisma.user.update({
          where: { id: record.userId },
          data: { passwordHash },
        }),
        prisma.passwordResetToken.update({
          where: { id: record.id },
          data: { usedAt: now },
        }),
        prisma.passwordResetToken.updateMany({
          where: { userId: record.userId, usedAt: null, id: { not: record.id } },
          data: { usedAt: now },
        }),
        // Revoke all existing sessions so the user must sign in again with the new password
        prisma.session.updateMany({
          where: { userId: record.userId, revokedAt: null },
          data: { revokedAt: now },
        }),
        prisma.auditLog.create({
          data: {
            actorUserId: record.userId,
            action: "PASSWORD_RESET_COMPLETED",
            entityType: "User",
            entityId: record.userId,
          },
        }),
      ]);

      await email.sendPasswordChangedNotice(record.user.email, record.user.name);
      return { ok: true };
    },

    async changePassword(input: {
      userId: string;
      currentSessionId: string;
      currentPassword: string;
      newPassword: string;
    }): Promise<{ ok: true }> {
      const user = await prisma.user.findUnique({
        where: { id: input.userId },
        select: { id: true, email: true, name: true, passwordHash: true, deletedAt: true },
      });

      if (!user || user.deletedAt !== null) {
        throw new NotFoundError("Account not found.");
      }

      const validCurrent = await verifyPassword(
        input.currentPassword,
        user.passwordHash
      );
      if (!validCurrent) {
        throw new ForbiddenError(
          "Current password is incorrect.",
          "WRONG_CURRENT_PASSWORD"
        );
      }

      const sameAsCurrent = await verifyPassword(
        input.newPassword,
        user.passwordHash
      );
      if (sameAsCurrent) {
        throw new BadRequestError(
          "New password must differ from your current password."
        );
      }

      const newHash = await hashPassword(input.newPassword);
      const now = new Date();

      await prisma.$transaction([
        prisma.user.update({
          where: { id: user.id },
          data: { passwordHash: newHash },
        }),
        // Keep current session active, revoke all other sessions
        prisma.session.updateMany({
          where: {
            userId: user.id,
            revokedAt: null,
            id: { not: input.currentSessionId },
          },
          data: { revokedAt: now },
        }),
        prisma.auditLog.create({
          data: {
            actorUserId: user.id,
            action: "PASSWORD_CHANGED",
            entityType: "User",
            entityId: user.id,
          },
        }),
      ]);

      await email.sendPasswordChangedNotice(user.email, user.name);
      return { ok: true };
    },

    async updateProfile(
      userId: string,
      data: {
        name?: string;
        bio?: string;
        targetRole?: string;
        experienceLevel?: "Beginner" | "Intermediate" | "Advanced" | null;
        timezone?: string;
        dailyGoalMinutes?: number;
        preferredSqlDialect?: string | null;
        preferredTrack?: string | null;
      }
    ) {
      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          profile: {
            upsert: {
              create: {
                bio: data.bio ?? null,
                targetRole: data.targetRole ?? null,
                experienceLevel: data.experienceLevel ?? null,
                timezone: data.timezone ?? "UTC",
              },
              update: {
                ...(data.bio !== undefined ? { bio: data.bio } : {}),
                ...(data.targetRole !== undefined
                  ? { targetRole: data.targetRole }
                  : {}),
                ...(data.experienceLevel !== undefined
                  ? { experienceLevel: data.experienceLevel }
                  : {}),
                ...(data.timezone !== undefined
                  ? { timezone: data.timezone }
                  : {}),
              },
            },
          },
          preference: {
            upsert: {
              create: {
                dailyGoalMinutes: data.dailyGoalMinutes ?? 20,
                preferredSqlDialect: data.preferredSqlDialect ?? null,
                preferredTrack: data.preferredTrack ?? null,
              },
              update: {
                ...(data.dailyGoalMinutes !== undefined
                  ? { dailyGoalMinutes: data.dailyGoalMinutes }
                  : {}),
                ...(data.preferredSqlDialect !== undefined
                  ? { preferredSqlDialect: data.preferredSqlDialect }
                  : {}),
                ...(data.preferredTrack !== undefined
                  ? { preferredTrack: data.preferredTrack }
                  : {}),
              },
            },
          },
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          createdAt: true,
          profile: {
            select: {
              bio: true,
              targetRole: true,
              experienceLevel: true,
              avatarUrl: true,
              timezone: true,
            },
          },
          preference: {
            select: {
              dailyGoalMinutes: true,
              preferredSqlDialect: true,
              preferredTrack: true,
              emailAchievementAlerts: true,
              emailWeeklyDigest: true,
              inAppToasts: true,
            },
          },
        },
      });

      return updated;
    },

    async adminUpdateUserRoleOrStatus(input: {
      actorAdminId: string;
      targetUserId: string;
      role?: Role;
      status?: AccountStatus;
    }) {
      const target = await prisma.user.findUnique({
        where: { id: input.targetUserId },
        select: { id: true, role: true, status: true, deletedAt: true },
      });
      if (!target || target.deletedAt !== null) {
        throw new NotFoundError("Target user not found.");
      }

      // Prevent locking out the last active ADMIN
      if (
        target.role === Role.ADMIN &&
        ((input.role && input.role !== Role.ADMIN) ||
          input.status === AccountStatus.SUSPENDED)
      ) {
        const activeAdmins = await prisma.user.count({
          where: {
            role: Role.ADMIN,
            status: AccountStatus.ACTIVE,
            deletedAt: null,
          },
        });
        if (activeAdmins <= 1) {
          throw new ForbiddenError(
            "Cannot demote or suspend the last active Admin account.",
            "LAST_ADMIN_PROTECTED"
          );
        }
      }

      const roleChanging = input.role !== undefined && input.role !== target.role;
      if (input.actorAdminId === target.id) {
        if (roleChanging) {
          throw new ForbiddenError(
            "Administrators cannot change their own role through user management.",
            "SELF_ROLE_CHANGE_FORBIDDEN"
          );
        }
        if (input.status === AccountStatus.SUSPENDED) {
          throw new ForbiddenError(
            "Administrators cannot suspend their own account.",
            "SELF_SUSPEND_FORBIDDEN"
          );
        }
      }

      const now = new Date();
      const updated = await prisma.$transaction(async (tx) => {
        const user = await tx.user.update({
          where: { id: target.id },
          data: {
            ...(input.role ? { role: input.role } : {}),
            ...(input.status ? { status: input.status } : {}),
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            status: true,
          },
        });

        if (input.status === AccountStatus.SUSPENDED || roleChanging) {
          await tx.session.updateMany({
            where: { userId: target.id, revokedAt: null },
            data: { revokedAt: now },
          });
        }

        await tx.auditLog.create({
          data: {
            actorUserId: input.actorAdminId,
            action: "ADMIN_USER_UPDATED",
            entityType: "User",
            entityId: target.id,
            metadata: {
              previousRole: target.role,
              newRole: user.role,
              previousStatus: target.status,
              newStatus: user.status,
            },
          },
        });

        return user;
      });

      return updated;
    },
  };
}
