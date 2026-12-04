import { AccountStatus, Role } from "@prisma/client";
import { ForbiddenError, NotFoundError } from "@/server/errors/AppError";
import type {
  AdminRepository,
  AdminUserListQueryInput,
  AdminUserUpdateData,
} from "@/repositories/admin.repository";

export function createAdminUserService(deps: { repo: AdminRepository }) {
  const { repo } = deps;

  function ensureAdmin(actorRole: Role) {
    if (actorRole !== Role.ADMIN) {
      throw new ForbiddenError(
        "Only Administrators can manage platform users."
      );
    }
  }

  return {
    async listUsers(actorRole: Role, query: AdminUserListQueryInput) {
      ensureAdmin(actorRole);
      const { items, total } = await repo.listUsers(query);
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

    async getUserDetail(actorRole: Role, targetUserId: string) {
      ensureAdmin(actorRole);
      const detail = await repo.findUserDetail(targetUserId);
      if (!detail) {
        throw new NotFoundError("Target user not found.");
      }
      return detail;
    },

    async updateUser(input: {
      actorAdminId: string;
      actorRole: Role;
      targetUserId: string;
      data: AdminUserUpdateData;
      ipAddress?: string;
      correlationId?: string;
    }) {
      ensureAdmin(input.actorRole);

      const target = await repo.findUserAuthTarget(input.targetUserId);
      if (!target) {
        throw new NotFoundError("Target user not found.");
      }

      const roleChanging =
        input.data.role !== undefined && input.data.role !== target.role;
      const suspending =
        input.data.status !== undefined &&
        input.data.status === AccountStatus.SUSPENDED;

      // 1. Always protect the last active ADMIN first
      if (
        target.role === Role.ADMIN &&
        ((input.data.role !== undefined && input.data.role !== Role.ADMIN) ||
          suspending)
      ) {
        const activeAdmins = await repo.countActiveAdmins();
        if (activeAdmins <= 1) {
          throw new ForbiddenError(
            "Cannot demote or suspend the last active Admin account.",
            "LAST_ADMIN_PROTECTED"
          );
        }
      }

      // 2. Prevent administrators from changing their own role or suspending themselves
      if (input.actorAdminId === target.id) {
        if (roleChanging) {
          throw new ForbiddenError(
            "Administrators cannot change their own role through user management.",
            "SELF_ROLE_CHANGE_FORBIDDEN"
          );
        }
        if (suspending) {
          throw new ForbiddenError(
            "Administrators cannot suspend their own account.",
            "SELF_SUSPEND_FORBIDDEN"
          );
        }
      }

      const revokeSessions = suspending || roleChanging;
      const auditAction = suspending
        ? "ADMIN_USER_SUSPENDED"
        : input.data.status === AccountStatus.ACTIVE &&
          target.status === AccountStatus.SUSPENDED
        ? "ADMIN_USER_REACTIVATED"
        : roleChanging
        ? "ADMIN_USER_ROLE_CHANGED"
        : "ADMIN_USER_UPDATED";

      return repo.updateUserAdminTx({
        actorAdminId: input.actorAdminId,
        targetUserId: target.id,
        previousRole: target.role,
        previousStatus: target.status,
        data: input.data,
        revokeSessions,
        auditAction,
        ipAddress: input.ipAddress,
        correlationId: input.correlationId,
      });
    },
  };
}
