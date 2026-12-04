import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { UpdateAdminQuizSchema } from "@/lib/validations/quiz.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { quizService } from "@/server/services/defaultAssessmentServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { id } = await context.params;
    const quiz = await quizService.getAdminQuizById(actor.role, id);
    return learnerSuccess(quiz);
  } catch (err) {
    return learnerError(err, "Unable to fetch quiz");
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
    const parsed = UpdateAdminQuizSchema.parse(body);

    const updated = await quizService.updateAdminQuiz({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });
    return learnerSuccess(updated, { message: "Quiz updated successfully" });
  } catch (err) {
    return learnerError(err, "Unable to update quiz");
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

    await quizService.deleteQuiz({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
    });
    return learnerSuccess(
      { deleted: true, id },
      { message: "Quiz deleted successfully" }
    );
  } catch (err) {
    return learnerError(err, "Unable to delete quiz");
  }
}
