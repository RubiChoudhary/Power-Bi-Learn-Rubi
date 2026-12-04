import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { quizService } from "@/server/services/defaultAssessmentServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const user = await requireAuth();
    const rawParams = await context.params;
    const attemptId = LessonIdParamSchema.parse(rawParams.attemptId);

    const review = await quizService.getAttemptReview(user.id, attemptId);
    return learnerSuccess(review);
  } catch (err) {
    return learnerError(err, "Unable to load quiz attempt review");
  }
}
