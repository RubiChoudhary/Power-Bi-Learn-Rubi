import { NextResponse } from "next/server";
import { errorResponse } from "@/server/errors/AppError";
import { assertSameOrigin } from "@/server/auth/csrf";
import { checkRateLimit, getClientIp } from "@/server/auth/rateLimit";
import { prismaRateLimitStore } from "@/server/auth/prismaRateLimitStore";
import { RegisterSchema } from "@/server/validators/auth";
import { authService } from "@/server/services/defaultAuthService";
import { createSessionAndSetCookie } from "@/server/auth/session";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);

    const ipAddress = getClientIp(request);
    await checkRateLimit(prismaRateLimitStore, {
      key: `auth:register:${ipAddress}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    const body = await request.json();
    const parsed = RegisterSchema.parse(body);

    const { user, emailDelivery } = await authService.registerUser({
      name: parsed.name,
      email: parsed.email,
      password: parsed.password,
      ipAddress,
    });

    // Issue session immediately only when email verification is not strictly blocking login
    const requireVerification =
      process.env.REQUIRE_EMAIL_VERIFICATION === "true";
    if (!requireVerification) {
      await createSessionAndSetCookie(user.id, {
        ipAddress,
        userAgent: request.headers.get("user-agent") ?? undefined,
      });
    }

    return NextResponse.json(
      {
        user,
        requiresEmailVerification: requireVerification,
        emailDelivery: {
          delivered: emailDelivery.delivered,
          configured: emailDelivery.configured,
        },
        message: emailDelivery.delivered
          ? "Account created. Please check your email to verify your address."
          : "Account created. Email verification delivery is not configured on this server.",
      },
      { status: 201 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
