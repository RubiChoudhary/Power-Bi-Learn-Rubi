import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import {
  AdminUpdateUserStatusSchema,
  UserIdParamSchema,
} from "@/lib/validations/admin.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminUserService } from "@/server/services/defaultAdminServices";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const admin = await requireRole([Role.ADMIN]);
    const rawParams = await context.params;
    const id = UserIdParamSchema.parse(rawParams.id);

    const body = await request.json();
    const parsed = AdminUpdateUserStatusSchema.parse(body);

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;

    const updated = await adminUserService.updateUser({
      actorAdminId: admin.id,
      actorRole: admin.role,
      targetUserId: id,
      data: { status: parsed.status },
      ipAddress,
    });

    return learnerSuccess(updated, {
      message: `Account status updated to ${parsed.status}`,
    });
  } catch (err) {
    return learnerError(err, "Unable to update account status");
  }
}
