import "server-only";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { ForbiddenError, UnauthorizedError } from "@/server/errors/AppError";
import { hasAnyRole, hasPermission, type Permission } from "./permissions";
import { getSessionUser, type AuthenticatedUser } from "./session";

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  return getSessionUser();
}

export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new UnauthorizedError("Authentication required.");
  }
  return user;
}

export async function requireRole(
  allowedRoles: readonly Role[]
): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (!hasAnyRole(user.role, allowedRoles)) {
    throw new ForbiddenError(
      "You do not have the required role to access this resource."
    );
  }
  return user;
}

export async function requirePermission(
  permission: Permission
): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (!hasPermission(user.role, permission)) {
    throw new ForbiddenError(
      "You do not have permission to perform this action."
    );
  }
  return user;
}

export async function requirePageAuth(
  nextPath: string
): Promise<AuthenticatedUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

export async function requirePageRole(
  allowedRoles: readonly Role[],
  nextPath: string
): Promise<AuthenticatedUser> {
  const user = await requirePageAuth(nextPath);
  if (!hasAnyRole(user.role, allowedRoles)) {
    redirect("/unauthorized");
  }
  return user;
}
