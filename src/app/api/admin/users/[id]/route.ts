import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { errorResponse } from "@/server/errors/AppError";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { AdminUpdateUserSchema } from "@/server/validators/auth";
import { authService } from "@/server/services/defaultAuthService";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const admin = await requireRole([Role.ADMIN]);
    const { id } = await context.params;

    const body = await request.json();
    const parsed = AdminUpdateUserSchema.parse(body);

    const updated = await authService.adminUpdateUserRoleOrStatus({
      actorAdminId: admin.id,
      targetUserId: id,
      role: parsed.role as Role | undefined,
      status: parsed.status,
    });

    return NextResponse.json({ user: updated }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
