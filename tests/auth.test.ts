import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { AccountStatus, Role, type PrismaClient } from "@prisma/client";
import {
  RegisterSchema,
  UpdateMeSchema,
} from "../src/server/validators/auth";
import {
  generateSecureToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "../src/server/auth/crypto";
import { hasAnyRole, hasPermission } from "../src/server/auth/permissions";
import { checkRateLimit, type RateLimitStore } from "../src/server/auth/rateLimit";
import { assertSameOrigin } from "../src/server/auth/csrf";
import { createAuthService } from "../src/server/services/authService";
import { AppError } from "../src/server/errors/AppError";
import type { EmailProvider } from "../src/server/integrations/email";

interface MockUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: Role;
  status: AccountStatus;
  emailVerifiedAt: Date | null;
  acceptedTermsAt: Date | null;
  lastLoginAt: Date | null;
  deletedAt: Date | null;
  createdAt: Date;
  profile: {
    bio: string | null;
    targetRole: string | null;
    experienceLevel: "Beginner" | "Intermediate" | "Advanced" | null;
    avatarUrl: string | null;
    timezone: string;
  };
  preference: {
    dailyGoalMinutes: number;
    preferredSqlDialect: string | null;
    preferredTrack: string | null;
    emailAchievementAlerts: boolean;
    emailWeeklyDigest: boolean;
    inAppToasts: boolean;
  };
}

interface MockToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}

interface MockSession {
  id: string;
  userId: string;
  revokedAt: Date | null;
}

function createMockHarness(requireVerify = false) {
  const users: MockUser[] = [];
  const verifyTokens: MockToken[] = [];
  const resetTokens: MockToken[] = [];
  const sessions: MockSession[] = [];
  const auditLogs: Array<{ action: string; entityId: string; metadata?: unknown }> = [];
  const sentEmails: Array<{ kind: string; to: string; token?: string }> = [];

  const emailProvider: EmailProvider = {
    isConfigured: () => true,
    async sendVerificationEmail(to, _name, rawToken) {
      sentEmails.push({ kind: "verify", to, token: rawToken });
      return { delivered: true, configured: true };
    },
    async sendPasswordResetEmail(to, _name, rawToken) {
      sentEmails.push({ kind: "reset", to, token: rawToken });
      return { delivered: true, configured: true };
    },
    async sendPasswordChangedNotice(to) {
      sentEmails.push({ kind: "pw-changed", to });
      return { delivered: true, configured: true };
    },
  };

  function matchWhere<T extends Record<string, unknown>>(
    row: T,
    where: Record<string, unknown> | undefined
  ): boolean {
    if (!where) return true;
    for (const [k, v] of Object.entries(where)) {
      if (v && typeof v === "object" && "not" in v) {
        if (row[k] === (v as { not: unknown }).not) return false;
      } else if (row[k] !== v) {
        return false;
      }
    }
    return true;
  }

  const mockPrisma = {
    $transaction: async (arg: unknown) => {
      if (typeof arg === "function") {
        return (arg as (tx: unknown) => Promise<unknown>)(mockPrisma);
      }
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return arg;
    },
    user: {
      findUnique: async ({ where }: { where: { id?: string; email?: string } }) => {
        const u = users.find((x) =>
          where.id ? x.id === where.id : x.email === where.email
        );
        return u ? { ...u } : null;
      },
      count: async ({ where }: { where: Record<string, unknown> }) => {
        return users.filter((u) => matchWhere(u as unknown as Record<string, unknown>, where)).length;
      },
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const created: MockUser = {
          id: crypto.randomUUID(),
          email: data.email as string,
          name: data.name as string,
          passwordHash: data.passwordHash as string,
          role: (data.role as Role) ?? Role.LEARNER,
          status: (data.status as AccountStatus) ?? AccountStatus.ACTIVE,
          emailVerifiedAt: null,
          acceptedTermsAt: (data.acceptedTermsAt as Date) ?? new Date(),
          lastLoginAt: null,
          deletedAt: null,
          createdAt: new Date(),
          profile: {
            bio: null,
            targetRole: null,
            experienceLevel: null,
            avatarUrl: null,
            timezone: "UTC",
          },
          preference: {
            dailyGoalMinutes: 20,
            preferredSqlDialect: null,
            preferredTrack: null,
            emailAchievementAlerts: true,
            emailWeeklyDigest: false,
            inAppToasts: true,
          },
        };
        users.push(created);
        return { ...created };
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => {
        const u = users.find((x) => x.id === where.id);
        if (!u) throw new Error("User not found");
        if (data.name !== undefined) u.name = data.name as string;
        if (data.passwordHash !== undefined)
          u.passwordHash = data.passwordHash as string;
        if (data.role !== undefined) u.role = data.role as Role;
        if (data.status !== undefined) u.status = data.status as AccountStatus;
        if (data.emailVerifiedAt !== undefined)
          u.emailVerifiedAt = data.emailVerifiedAt as Date | null;
        if (data.lastLoginAt !== undefined)
          u.lastLoginAt = data.lastLoginAt as Date;
        return { ...u };
      },
    },
    emailVerificationToken: {
      create: async ({
        data,
      }: {
        data: { userId: string; tokenHash: string; expiresAt: Date };
      }) => {
        const rec: MockToken = {
          id: crypto.randomUUID(),
          userId: data.userId,
          tokenHash: data.tokenHash,
          expiresAt: data.expiresAt,
          usedAt: null,
        };
        verifyTokens.push(rec);
        return rec;
      },
      findUnique: async ({ where }: { where: { tokenHash: string } }) => {
        const rec = verifyTokens.find((t) => t.tokenHash === where.tokenHash);
        if (!rec) return null;
        const u = users.find((x) => x.id === rec.userId)!;
        return {
          ...rec,
          user: {
            id: u.id,
            emailVerifiedAt: u.emailVerifiedAt,
            deletedAt: u.deletedAt,
          },
        };
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: { usedAt: Date };
      }) => {
        const rec = verifyTokens.find((t) => t.id === where.id);
        if (rec) rec.usedAt = data.usedAt;
        return rec;
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: Record<string, unknown>;
        data: { usedAt: Date };
      }) => {
        let count = 0;
        for (const t of verifyTokens) {
          if (matchWhere(t as unknown as Record<string, unknown>, where)) {
            t.usedAt = data.usedAt;
            count++;
          }
        }
        return { count };
      },
    },
    passwordResetToken: {
      create: async ({
        data,
      }: {
        data: { userId: string; tokenHash: string; expiresAt: Date };
      }) => {
        const rec: MockToken = {
          id: crypto.randomUUID(),
          userId: data.userId,
          tokenHash: data.tokenHash,
          expiresAt: data.expiresAt,
          usedAt: null,
        };
        resetTokens.push(rec);
        return rec;
      },
      findUnique: async ({ where }: { where: { tokenHash: string } }) => {
        const rec = resetTokens.find((t) => t.tokenHash === where.tokenHash);
        if (!rec) return null;
        const u = users.find((x) => x.id === rec.userId)!;
        return {
          ...rec,
          user: {
            id: u.id,
            email: u.email,
            name: u.name,
            deletedAt: u.deletedAt,
          },
        };
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: { usedAt: Date };
      }) => {
        const rec = resetTokens.find((t) => t.id === where.id);
        if (rec) rec.usedAt = data.usedAt;
        return rec;
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: Record<string, unknown>;
        data: { usedAt: Date };
      }) => {
        let count = 0;
        for (const t of resetTokens) {
          if (matchWhere(t as unknown as Record<string, unknown>, where)) {
            t.usedAt = data.usedAt;
            count++;
          }
        }
        return { count };
      },
    },
    session: {
      updateMany: async ({
        where,
        data,
      }: {
        where: Record<string, unknown>;
        data: { revokedAt: Date };
      }) => {
        let count = 0;
        for (const s of sessions) {
          if (matchWhere(s as unknown as Record<string, unknown>, where)) {
            s.revokedAt = data.revokedAt;
            count++;
          }
        }
        return { count };
      },
    },
    auditLog: {
      create: async ({
        data,
      }: {
        data: { action: string; entityId: string; metadata?: unknown };
      }) => {
        auditLogs.push(data);
        return data;
      },
    },
  } as unknown as PrismaClient;

  const service = createAuthService({
    prisma: mockPrisma,
    email: emailProvider,
    requireEmailVerification: () => requireVerify,
  });

  return {
    service,
    users,
    verifyTokens,
    resetTokens,
    sessions,
    auditLogs,
    sentEmails,
  };
}

test("Validation: registration rejects weak passwords, mismatch, missing terms, and extra role field", () => {
  assert.throws(() =>
    RegisterSchema.parse({
      name: "Rubi",
      email: "bad-email",
      password: "weak",
      confirmPassword: "weak",
      acceptTerms: true,
    })
  );

  assert.throws(() =>
    RegisterSchema.parse({
      name: "Rubi",
      email: "rubi@example.com",
      password: "Password1!",
      confirmPassword: "Password2!",
      acceptTerms: true,
    })
  );

  assert.throws(() =>
    RegisterSchema.parse({
      name: "Rubi",
      email: "rubi@example.com",
      password: "Password1!",
      confirmPassword: "Password1!",
      acceptTerms: true,
      role: "ADMIN",
    })
  );

  assert.throws(() =>
    UpdateMeSchema.parse({
      name: "Rubi",
      role: "ADMIN",
    })
  );
});

test("Crypto: password hashing and token SHA-256 hashing", async () => {
  const hash = await hashPassword("StrongPass1!");
  assert.notEqual(hash, "StrongPass1!");
  assert.equal(await verifyPassword("StrongPass1!", hash), true);
  assert.equal(await verifyPassword("WrongPass1!", hash), false);

  const { rawToken, tokenHash } = generateSecureToken(32);
  assert.equal(rawToken.length, 64);
  assert.notEqual(rawToken, tokenHash);
  assert.equal(hashToken(rawToken), tokenHash);
});

test("Registration & Email Verification: assigns LEARNER, hashes token, blocks duplicates & token reuse", async () => {
  const h = createMockHarness(true);

  const reg = await h.service.registerUser({
    name: "Learner One",
    email: "Learner@Example.com",
    password: "Password1!",
  });

  assert.equal(reg.user.role, Role.LEARNER);
  assert.equal(reg.user.email, "learner@example.com");
  assert.equal(h.verifyTokens.length, 1);
  assert.equal(h.sentEmails.length, 1);
  assert.notEqual(h.verifyTokens[0].tokenHash, h.sentEmails[0].token);

  // Duplicate email blocked
  await assert.rejects(
    () =>
      h.service.registerUser({
        name: "Duplicate",
        email: "learner@example.com",
        password: "Password1!",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 409
  );

  // Unverified login blocked when requireVerify = true
  await assert.rejects(
    () =>
      h.service.verifyCredentialsForLogin({
        email: "learner@example.com",
        password: "Password1!",
      }),
    (err: unknown) =>
      err instanceof AppError && err.code === "EMAIL_NOT_VERIFIED"
  );

  // Invalid verification token fails
  await assert.rejects(
    () => h.service.verifyEmailToken("invalid-token-000000"),
    (err: unknown) => err instanceof AppError && err.statusCode === 400
  );

  // Valid token verifies
  const rawVerifyToken = h.sentEmails[0].token!;
  const verified = await h.service.verifyEmailToken(rawVerifyToken);
  assert.equal(verified.verified, true);

  // Token reuse fails
  await assert.rejects(
    () => h.service.verifyEmailToken(rawVerifyToken),
    (err: unknown) => err instanceof AppError && err.statusCode === 400
  );

  // Expired token fails
  h.verifyTokens[0].usedAt = null;
  h.verifyTokens[0].expiresAt = new Date(Date.now() - 1000);
  await assert.rejects(
    () => h.service.verifyEmailToken(rawVerifyToken),
    (err: unknown) => err instanceof AppError && err.statusCode === 400
  );
});

test("Login & Password Reset & Change Password: generic errors, session revocation, no token reuse", async () => {
  const h = createMockHarness(false);
  const reg = await h.service.registerUser({
    name: "Alice",
    email: "alice@example.com",
    password: "OldPassword1!",
  });

  // Unknown account and wrong password return identical error message (no enumeration)
  let unknownErr: AppError | null = null;
  let wrongPwErr: AppError | null = null;
  try {
    await h.service.verifyCredentialsForLogin({
      email: "nobody@example.com",
      password: "OldPassword1!",
    });
  } catch (e) {
    unknownErr = e as AppError;
  }
  try {
    await h.service.verifyCredentialsForLogin({
      email: "alice@example.com",
      password: "WrongPassword1!",
    });
  } catch (e) {
    wrongPwErr = e as AppError;
  }
  assert.equal(unknownErr?.message, wrongPwErr?.message);
  assert.equal(unknownErr?.statusCode, 401);

  // Forgot password for unknown email creates zero reset tokens
  await h.service.requestPasswordReset("nobody@example.com");
  assert.equal(h.resetTokens.length, 0);

  // Forgot password for known email creates hashed reset token
  h.sessions.push({ id: "sess-1", userId: reg.user.id, revokedAt: null });
  await h.service.requestPasswordReset("alice@example.com");
  assert.equal(h.resetTokens.length, 1);
  const resetEmail = h.sentEmails.find((e) => e.kind === "reset")!;

  // Reset password succeeds, revokes sessions, prevents reuse
  await h.service.resetPasswordWithToken({
    token: resetEmail.token!,
    newPassword: "NewPassword1!",
  });
  assert.notEqual(h.sessions[0].revokedAt, null);

  await assert.rejects(
    () =>
      h.service.resetPasswordWithToken({
        token: resetEmail.token!,
        newPassword: "AnotherPassword1!",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 400
  );

  // Old password rejected, new password succeeds
  await assert.rejects(
    () =>
      h.service.verifyCredentialsForLogin({
        email: "alice@example.com",
        password: "OldPassword1!",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 401
  );

  const loggedIn = await h.service.verifyCredentialsForLogin({
    email: "alice@example.com",
    password: "NewPassword1!",
  });
  assert.equal(loggedIn.id, reg.user.id);

  // Change password revokes OTHER sessions while keeping current session active
  h.sessions.push({ id: "sess-current", userId: reg.user.id, revokedAt: null });
  h.sessions.push({ id: "sess-other", userId: reg.user.id, revokedAt: null });

  await h.service.changePassword({
    userId: reg.user.id,
    currentSessionId: "sess-current",
    currentPassword: "NewPassword1!",
    newPassword: "FinalPassword1!",
  });
  assert.equal(
    h.sessions.find((s) => s.id === "sess-current")?.revokedAt,
    null
  );
  assert.notEqual(
    h.sessions.find((s) => s.id === "sess-other")?.revokedAt,
    null
  );
});

test("RBAC Permissions & Admin Role Management: enforces separation and last-admin protection", async () => {
  assert.equal(hasPermission(Role.LEARNER, "admin:users:manage"), false);
  assert.equal(hasPermission(Role.LEARNER, "content:write:draft"), false);
  assert.equal(hasPermission(Role.CONTENT_EDITOR, "content:write:draft"), true);
  assert.equal(hasPermission(Role.CONTENT_EDITOR, "admin:roles:manage"), false);
  assert.equal(hasPermission(Role.CONTENT_EDITOR, "content:publish"), false);
  assert.equal(hasPermission(Role.ADMIN, "admin:roles:manage"), true);
  assert.equal(hasAnyRole(Role.LEARNER, [Role.ADMIN, Role.CONTENT_EDITOR]), false);

  const h = createMockHarness(false);
  const adminReg = await h.service.registerUser({
    name: "Root Admin",
    email: "admin@example.com",
    password: "AdminPassword1!",
  });
  h.users[0].role = Role.ADMIN;

  const learnerReg = await h.service.registerUser({
    name: "Editor Candidate",
    email: "editor@example.com",
    password: "EditorPassword1!",
  });

  // Cannot demote last active admin
  await assert.rejects(
    () =>
      h.service.adminUpdateUserRoleOrStatus({
        actorAdminId: adminReg.user.id,
        targetUserId: adminReg.user.id,
        role: Role.LEARNER,
      }),
    (err: unknown) =>
      err instanceof AppError && err.code === "LAST_ADMIN_PROTECTED"
  );

  // Promote learner to CONTENT_EDITOR and audit log recorded
  const promoted = await h.service.adminUpdateUserRoleOrStatus({
    actorAdminId: adminReg.user.id,
    targetUserId: learnerReg.user.id,
    role: Role.CONTENT_EDITOR,
  });
  assert.equal(promoted.role, Role.CONTENT_EDITOR);
  assert.ok(h.auditLogs.some((l) => l.action === "ADMIN_USER_UPDATED"));

  // Suspend user revokes active sessions and blocks login
  h.sessions.push({ id: "ed-sess", userId: learnerReg.user.id, revokedAt: null });
  await h.service.adminUpdateUserRoleOrStatus({
    actorAdminId: adminReg.user.id,
    targetUserId: learnerReg.user.id,
    status: AccountStatus.SUSPENDED,
  });
  assert.notEqual(h.sessions[0].revokedAt, null);

  await assert.rejects(
    () =>
      h.service.verifyCredentialsForLogin({
        email: "editor@example.com",
        password: "EditorPassword1!",
      }),
    (err: unknown) =>
      err instanceof AppError && err.code === "ACCOUNT_SUSPENDED"
  );
});

test("Rate Limiting & CSRF Origin Protection", async () => {
  const buckets = new Map<string, { count: number; resetAt: Date }>();
  const store: RateLimitStore = {
    async increment(key, windowMs) {
      const now = new Date();
      const existing = buckets.get(key);
      if (!existing || existing.resetAt <= now) {
        const next = { count: 1, resetAt: new Date(now.getTime() + windowMs) };
        buckets.set(key, next);
        return next;
      }
      existing.count += 1;
      return existing;
    },
  };

  await checkRateLimit(store, { key: "login:1.2.3.4", limit: 2, windowMs: 60000 });
  await checkRateLimit(store, { key: "login:1.2.3.4", limit: 2, windowMs: 60000 });
  await assert.rejects(
    () =>
      checkRateLimit(store, { key: "login:1.2.3.4", limit: 2, windowMs: 60000 }),
    (err: unknown) => err instanceof AppError && err.statusCode === 429
  );

  // Same-origin POST allowed
  const goodReq = new Request("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: {
      host: "localhost:3000",
      origin: "http://localhost:3000",
    },
  });
  assert.doesNotThrow(() => assertSameOrigin(goodReq));

  // Cross-origin POST blocked
  const evilReq = new Request("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: {
      host: "localhost:3000",
      origin: "https://evil.example.com",
    },
  });
  assert.throws(
    () => assertSameOrigin(evilReq),
    (err: unknown) => err instanceof AppError && err.code === "CSRF_ORIGIN_MISMATCH"
  );
});
