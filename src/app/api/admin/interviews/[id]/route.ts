import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { UpdateAdminInterviewSchema } from "@/lib/validations/interview.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { interviewService } from "@/server/services/defaultCareerServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { id } = await context.params;
    const item = await interviewService.getAdminQuestionById(actor.role, id);
    return learnerSuccess(item);
  } catch (err) {
    return learnerError(err, "Unable to load interview question");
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
    const parsed = UpdateAdminInterviewSchema.parse(body);

    const updated = await interviewService.updateAdminQuestion({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });
    return learnerSuccess(updated, { message: "Interview question updated" });
  } catch (err) {
    return learnerError(err, "Unable to update interview question");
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

    await interviewService.deleteQuestion({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
    });
    return learnerSuccess(
      { deleted: true, id },
      { message: "Interview question deleted" }
    );
  } catch (err) {
    return learnerError(err, "Unable to delete interview question");
  }
}
