import { NextResponse } from "next/server";
import { errorResponse } from "@/server/errors/AppError";
import { assertSameOrigin } from "@/server/auth/csrf";
import { checkRateLimit, getClientIp } from "@/server/auth/rateLimit";
import { prismaRateLimitStore } from "@/server/auth/prismaRateLimitStore";
import { ResendVerificationSchema } from "@/server/validators/auth";
import { authService } from "@/server/services/defaultAuthService";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);

    const ipAddress = getClientIp(request);
    const body = await request.json();
    const parsed = ResendVerificationSchema.parse(body);

    await checkRateLimit(prismaRateLimitStore, {
      key: `auth:resend-verify:${ipAddress}:${parsed.email}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    const result = await authService.resendVerificationEmail(parsed.email);

    return NextResponse.json(
      {
        message:
          "If an unverified account exists for this email, a verification link has been sent.",
        emailDelivery: result.emailDelivery
          ? {
              delivered: result.emailDelivery.delivered,
              configured: result.emailDelivery.configured,
            }
          : undefined,
      },
      { status: 200 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
