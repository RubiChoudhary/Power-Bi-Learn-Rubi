import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import { SubmitQuizAttemptSchema } from "@/lib/validations/quiz.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { quizService } from "@/server/services/defaultAssessmentServices";

export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const attemptId = LessonIdParamSchema.parse(rawParams.attemptId);

    const body = await request.json();
    const parsed = SubmitQuizAttemptSchema.parse(body);

    const result = await quizService.submitAttempt(
      user.id,
      attemptId,
      parsed.answers
    );
    return learnerSuccess(result, {
      message: result.alreadySubmitted
        ? "Quiz attempt was already submitted"
        : "Quiz submitted successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to submit quiz");
  }
}
