import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { UpdateSubjectSchema } from "@/lib/validations/subject.schema";
import { subjectService } from "@/server/services/defaultCurriculumServices";
import {
  curriculumError,
  curriculumSuccess,
} from "@/server/http/curriculumResponse";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { id } = await context.params;

    const subject = await subjectService.getAdminSubjectById(actor.role, id);
    return curriculumSuccess(subject);
  } catch (err) {
    return curriculumError(err);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { id } = await context.params;

    const body = await request.json();
    const parsed = UpdateSubjectSchema.parse(body);

    const updated = await subjectService.updateSubject({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });

    return curriculumSuccess(updated);
  } catch (err) {
    return curriculumError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.ADMIN]);
    const { id } = await context.params;

    await subjectService.deleteSubject({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
    });

    return curriculumSuccess({ deleted: true });
  } catch (err) {
    return curriculumError(err);
  }
}
