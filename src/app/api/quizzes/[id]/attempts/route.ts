import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import { StartQuizAttemptSchema } from "@/lib/validations/quiz.schema";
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
    const user = await requireAuth();
    const rawParams = await context.params;
    const quizId = LessonIdParamSchema.parse(rawParams.id);

    let body: unknown = {};
    const text = await request.text();
    if (text.trim().length > 0) {
      body = JSON.parse(text);
    }
    const parsed = StartQuizAttemptSchema.parse(body);

    const attempt = await quizService.startAttempt(user.id, quizId, {
      forceNew: parsed.forceNew,
    });
    return learnerSuccess(attempt, {
      message: attempt.reusedActiveAttempt
        ? "Resumed existing quiz attempt"
        : "Quiz attempt started",
      status: attempt.reusedActiveAttempt ? 200 : 201,
    });
  } catch (err) {
    return learnerError(err, "Unable to start quiz attempt");
  }
}
