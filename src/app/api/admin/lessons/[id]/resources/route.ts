import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { CreateLessonResourceSchema } from "@/lib/validations/lesson.schema";
import { lessonService } from "@/server/services/defaultCurriculumServices";
import {
  curriculumError,
  curriculumSuccess,
} from "@/server/http/curriculumResponse";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { id: lessonId } = await context.params;

    const body = await request.json();
    const parsed = CreateLessonResourceSchema.parse(body);

    const created = await lessonService.addResource({
      actorUserId: actor.id,
      actorRole: actor.role,
      data: {
        lessonId,
        ...parsed,
      },
    });

    return curriculumSuccess(created, undefined, 201);
  } catch (err) {
    return curriculumError(err);
  }
}
