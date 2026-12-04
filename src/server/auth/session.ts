import "server-only";
import { cookies } from "next/headers";
import { AccountStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateSecureToken, hashToken } from "./crypto";

export const SESSION_COOKIE_NAME = "learn_rubi_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

export interface AuthenticatedUser {
  id: string;
  sessionId: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  profile: {
    bio: string | null;
    targetRole: string | null;
    experienceLevel: "Beginner" | "Intermediate" | "Advanced" | null;
    avatarUrl: string | null;
    timezone: string;
  } | null;
  preference: {
    dailyGoalMinutes: number;
    preferredSqlDialect: string | null;
    preferredTrack: string | null;
    emailAchievementAlerts: boolean;
    emailWeeklyDigest: boolean;
    inAppToasts: boolean;
  } | null;
}

export function getSessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function createSessionAndSetCookie(
  userId: string,
  meta?: { ipAddress?: string; userAgent?: string }
): Promise<{ sessionId: string; expiresAt: Date }> {
  const { rawToken, tokenHash } = generateSecureToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  const session = await prisma.session.create({
    data: {
      userId,
      tokenHash,
      ipAddress: meta?.ipAddress ?? null,
      userAgent: meta?.userAgent?.slice(0, 255) ?? null,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    rawToken,
    getSessionCookieOptions(expiresAt)
  );

  return { sessionId: session.id, expiresAt };
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
    maxAge: 0,
  });
}

export async function revokeCurrentSession(): Promise<string | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    await clearSessionCookie();
    return null;
  }

  const tokenHash = hashToken(rawToken);
  const existing = await prisma.session.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, revokedAt: true },
  });

  if (existing && !existing.revokedAt) {
    await prisma.session.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });
  }

  await clearSessionCookie();
  return existing?.userId ?? null;
}

export async function revokeUserSessions(
  userId: string,
  exceptSessionId?: string
): Promise<void> {
  await prisma.session.updateMany({
    where: {
      userId,
      revokedAt: null,
      ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}),
    },
    data: { revokedAt: new Date() },
  });
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken || !process.env.DATABASE_URL) {
    return null;
  }

  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      expiresAt: true,
      revokedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          emailVerifiedAt: true,
          deletedAt: true,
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
      },
    },
  });

  if (!session || session.revokedAt || session.expiresAt <= now) {
    return null;
  }

  const u = session.user;
  if (!u || u.deletedAt !== null || u.status !== AccountStatus.ACTIVE) {
    return null;
  }

  return {
    id: u.id,
    sessionId: session.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    emailVerifiedAt: u.emailVerifiedAt,
    createdAt: u.createdAt,
    profile: u.profile,
    preference: u.preference,
  };
}
