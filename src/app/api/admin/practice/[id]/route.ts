import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { UpdateAdminPracticeSchema } from "@/lib/validations/practice.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { practiceService } from "@/server/services/defaultAssessmentServices";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { id } = await context.params;

    const body = await request.json();
    const parsed = UpdateAdminPracticeSchema.parse(body);

    const updated = await practiceService.updateAdminChallenge({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });
    return learnerSuccess(updated, {
      message: "Practice challenge updated successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to update practice challenge");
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

    await practiceService.deleteChallenge({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
    });
    return learnerSuccess(
      { deleted: true, id },
      { message: "Practice challenge deleted successfully" }
    );
  } catch (err) {
    return learnerError(err, "Unable to delete practice challenge");
  }
}
