import type { Role } from "@prisma/client";

export type Permission =
  | "content:read:published"
  | "content:read:draft"
  | "content:write:draft"
  | "content:publish"
  | "content:delete"
  | "user:self:manage"
  | "admin:users:read"
  | "admin:users:manage"
  | "admin:roles:manage"
  | "admin:analytics:read"
  | "admin:audit:read"
  | "admin:settings:manage"
  | "admin:achievements:manage"
  | "admin:notifications:read"
  | "admin:announcements:manage";

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  LEARNER: ["content:read:published", "user:self:manage"],
  CONTENT_EDITOR: [
    "content:read:published",
    "content:read:draft",
    "content:write:draft",
    "user:self:manage",
  ],
  ADMIN: [
    "content:read:published",
    "content:read:draft",
    "content:write:draft",
    "content:publish",
    "content:delete",
    "user:self:manage",
    "admin:users:read",
    "admin:users:manage",
    "admin:roles:manage",
    "admin:analytics:read",
    "admin:audit:read",
    "admin:settings:manage",
    "admin:achievements:manage",
    "admin:notifications:read",
    "admin:announcements:manage",
  ],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  const perms = ROLE_PERMISSIONS[role];
  return Array.isArray(perms) && perms.includes(permission);
}

export function hasAnyRole(role: Role, allowedRoles: readonly Role[]): boolean {
  return allowedRoles.includes(role);
}
