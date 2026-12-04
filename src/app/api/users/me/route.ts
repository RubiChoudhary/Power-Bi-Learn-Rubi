import { NextResponse } from "next/server";
import { errorResponse } from "@/server/errors/AppError";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { UpdateMeSchema } from "@/server/validators/auth";
import { authService } from "@/server/services/defaultAuthService";

export async function GET() {
  try {
    const user = await requireAuth();
    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          emailVerifiedAt: user.emailVerifiedAt,
          createdAt: user.createdAt,
          profile: user.profile,
          preference: user.preference,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();

    const body = await request.json();
    const parsed = UpdateMeSchema.parse(body);

    const updated = await authService.updateProfile(user.id, parsed);
    return NextResponse.json({ user: updated }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
