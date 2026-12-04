import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { errorResponse } from "@/server/errors/AppError";
import { requireRole } from "@/server/auth/guards";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const editor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);

    const [subjectsCount, lessonsCount, draftLessonsCount, interviewsCount] =
      await Promise.all([
        prisma.subject.count(),
        prisma.lesson.count({ where: { deletedAt: null } }),
        prisma.lesson.count({
          where: { deletedAt: null, status: { in: ["DRAFT", "IN_REVIEW"] } },
        }),
        prisma.interviewQuestion.count(),
      ]);

    return NextResponse.json(
      {
        actorRole: editor.role,
        summary: {
          subjectsCount,
          lessonsCount,
          draftLessonsCount,
          interviewsCount,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
