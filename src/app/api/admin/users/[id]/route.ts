import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import {
  AdminUpdateUserSchema,
  UserIdParamSchema,
} from "@/lib/validations/admin.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminUserService } from "@/server/services/defaultAdminServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const rawParams = await context.params;
    const id = UserIdParamSchema.parse(rawParams.id);

    const detail = await adminUserService.getUserDetail(admin.role, id);
    return learnerSuccess(detail);
  } catch (err) {
    return learnerError(err, "Unable to load user details");
  }
}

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
    const parsed = AdminUpdateUserSchema.parse(body);

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;

    const updated = await adminUserService.updateUser({
      actorAdminId: admin.id,
      actorRole: admin.role,
      targetUserId: id,
      data: parsed,
      ipAddress,
    });

    return NextResponse.json(
      {
        success: true,
        message: "User updated successfully",
        data: updated,
        user: updated,
      },
      { status: 200 }
    );
  } catch (err) {
    return learnerError(err, "Unable to update user");
  }
}
