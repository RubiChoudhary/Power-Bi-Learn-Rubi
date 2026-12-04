import { NextResponse } from "next/server";
import { errorResponse } from "@/server/errors/AppError";
import { assertSameOrigin } from "@/server/auth/csrf";
import { checkRateLimit, getClientIp } from "@/server/auth/rateLimit";
import { prismaRateLimitStore } from "@/server/auth/prismaRateLimitStore";
import { LoginSchema } from "@/server/validators/auth";
import { authService } from "@/server/services/defaultAuthService";
import { createSessionAndSetCookie } from "@/server/auth/session";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);

    const ipAddress = getClientIp(request);
    const body = await request.json();
    const parsed = LoginSchema.parse(body);

    await checkRateLimit(prismaRateLimitStore, {
      key: `auth:login:${ipAddress}:${parsed.email}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    const user = await authService.verifyCredentialsForLogin({
      email: parsed.email,
      password: parsed.password,
      ipAddress,
    });

    await createSessionAndSetCookie(user.id, {
      ipAddress,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });

    return NextResponse.json({ user }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
