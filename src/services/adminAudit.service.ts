import { Role } from "@prisma/client";
import { ForbiddenError } from "@/server/errors/AppError";
import type {
  AdminAuditQueryInput,
  AdminRepository,
} from "@/repositories/admin.repository";

export function createAdminAuditService(deps: { repo: AdminRepository }) {
  const { repo } = deps;

  return {
    async listAuditLogs(actorRole: Role, query: AdminAuditQueryInput) {
      if (actorRole !== Role.ADMIN) {
        throw new ForbiddenError(
          "Only Administrators can view security and administrative audit logs."
        );
      }

      const { items, total } = await repo.listAuditLogs(query);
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
  };
}
