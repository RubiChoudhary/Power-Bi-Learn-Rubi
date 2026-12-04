import { NextResponse } from "next/server";
import { errorResponse } from "@/server/errors/AppError";
import { assertSameOrigin } from "@/server/auth/csrf";
import { checkRateLimit, getClientIp } from "@/server/auth/rateLimit";
import { prismaRateLimitStore } from "@/server/auth/prismaRateLimitStore";
import { VerifyEmailSchema } from "@/server/validators/auth";
import { authService } from "@/server/services/defaultAuthService";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);

    const ipAddress = getClientIp(request);
    await checkRateLimit(prismaRateLimitStore, {
      key: `auth:verify-email:${ipAddress}`,
      limit: 15,
      windowMs: 15 * 60 * 1000,
    });

    const body = await request.json();
    const parsed = VerifyEmailSchema.parse(body);

    const result = await authService.verifyEmailToken(parsed.token);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
