import { NextResponse } from "next/server";
import { errorResponse } from "@/server/errors/AppError";
import { assertSameOrigin } from "@/server/auth/csrf";
import { checkRateLimit, getClientIp } from "@/server/auth/rateLimit";
import { prismaRateLimitStore } from "@/server/auth/prismaRateLimitStore";
import { ResetPasswordSchema } from "@/server/validators/auth";
import { authService } from "@/server/services/defaultAuthService";
import { clearSessionCookie } from "@/server/auth/session";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);

    const ipAddress = getClientIp(request);
    await checkRateLimit(prismaRateLimitStore, {
      key: `auth:reset:${ipAddress}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    const body = await request.json();
    const parsed = ResetPasswordSchema.parse(body);

    await authService.resetPasswordWithToken({
      token: parsed.token,
      newPassword: parsed.newPassword,
    });

    await clearSessionCookie();

    return NextResponse.json(
      {
        ok: true,
        message: "Your password has been reset. Please sign in with your new password.",
      },
      { status: 200 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
