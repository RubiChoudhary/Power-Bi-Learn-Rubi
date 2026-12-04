import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { UpdateLessonSectionsSchema } from "@/lib/validations/lesson.schema";
import { lessonService } from "@/server/services/defaultCurriculumServices";
import {
  curriculumError,
  curriculumSuccess,
} from "@/server/http/curriculumResponse";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { id } = await context.params;

    const body = await request.json();
    const parsed = UpdateLessonSectionsSchema.parse(body);

    const updated = await lessonService.updateLessonSections({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
      sectionsData: parsed,
    });

    return curriculumSuccess({
      lessonId: updated.id,
      sections: updated.sections,
    });
  } catch (err) {
    return curriculumError(err);
  }
}
