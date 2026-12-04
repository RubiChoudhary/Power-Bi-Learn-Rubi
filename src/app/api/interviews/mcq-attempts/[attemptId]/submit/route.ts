import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import { SubmitInterviewAttemptSchema } from "@/lib/validations/interview.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { interviewService } from "@/server/services/defaultCareerServices";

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
    const parsed = SubmitInterviewAttemptSchema.parse(body);

    const result = await interviewService.submitAttempt(
      user.id,
      attemptId,
      parsed.answers
    );
    return learnerSuccess(result, {
      message: result.alreadySubmitted
        ? "Interview attempt already submitted"
        : "Interview attempt scored successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to submit interview attempt");
  }
}
