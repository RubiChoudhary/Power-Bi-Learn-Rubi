import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/guards";
import { AdminEmailDeliveriesQuerySchema } from "@/lib/validations/admin.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminNotificationService } from "@/server/services/defaultAdminServices";

export async function GET(request: Request) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const query = AdminEmailDeliveriesQuerySchema.parse({
      status: searchParams.get("status") ?? undefined,
      templateKey: searchParams.get("templateKey") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await adminNotificationService.listEmailDeliveries(
      admin.role,
      query
    );
    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to load email delivery logs");
  }
}
