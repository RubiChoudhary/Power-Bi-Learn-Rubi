import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { errorResponse } from "@/server/errors/AppError";
import { requireRole } from "@/server/auth/guards";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireRole([Role.ADMIN]);

    const users = await prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        emailVerifiedAt: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ users }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
