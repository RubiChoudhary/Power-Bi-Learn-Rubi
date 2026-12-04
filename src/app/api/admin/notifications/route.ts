import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/guards";
import { AdminNotificationsQuerySchema } from "@/lib/validations/admin.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminNotificationService } from "@/server/services/defaultAdminServices";

export async function GET(request: Request) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const query = AdminNotificationsQuerySchema.parse({
      type: searchParams.get("type") ?? undefined,
      unreadOnly: searchParams.get("unreadOnly") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await adminNotificationService.listNotifications(
      admin.role,
      query
    );
    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to load platform notification records");
  }
}
