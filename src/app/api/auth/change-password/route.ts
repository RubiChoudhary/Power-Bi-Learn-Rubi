import { NextResponse } from "next/server";
import { errorResponse } from "@/server/errors/AppError";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { ChangePasswordSchema } from "@/server/validators/auth";
import { authService } from "@/server/services/defaultAuthService";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();

    const body = await request.json();
    const parsed = ChangePasswordSchema.parse(body);

    const result = await authService.changePassword({
      userId: user.id,
      currentSessionId: user.sessionId,
      currentPassword: parsed.currentPassword,
      newPassword: parsed.newPassword,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
