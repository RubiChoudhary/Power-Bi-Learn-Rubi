import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/guards";
import { AdminAuditLogsQuerySchema } from "@/lib/validations/admin.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminAuditService } from "@/server/services/defaultAdminServices";

export async function GET(request: Request) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const query = AdminAuditLogsQuerySchema.parse({
      action: searchParams.get("action") ?? undefined,
      entityType: searchParams.get("entityType") ?? undefined,
      entityId: searchParams.get("entityId") ?? undefined,
      actorUserId: searchParams.get("actorUserId") ?? undefined,
      from: searchParams.get("from") ?? undefined,
      to: searchParams.get("to") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await adminAuditService.listAuditLogs(admin.role, query);
    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to load audit logs");
  }
}
