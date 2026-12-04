import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { quizService } from "@/server/services/defaultAssessmentServices";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.ADMIN]);
    const { id } = await context.params;

    const updated = await quizService.publishQuiz({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
    });
    return learnerSuccess(updated, { message: "Quiz published successfully" });
  } catch (err) {
    return learnerError(err, "Unable to publish quiz");
  }
}
