import { NextResponse } from "next/server";
import { errorResponse } from "@/server/errors/AppError";
import { getCurrentUser } from "@/server/auth/guards";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { status: 200 }
      );
    }
//buil error logs fixed
    return NextResponse.json(
      {
        authenticated: true,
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
