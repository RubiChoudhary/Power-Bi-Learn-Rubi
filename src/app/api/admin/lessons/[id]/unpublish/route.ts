import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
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
    const actor = await requireRole([Role.ADMIN]);
    const { id } = await context.params;

    const updated = await lessonService.unpublishLesson({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
    });

    return curriculumSuccess(updated);
  } catch (err) {
    return curriculumError(err);
  }
}
