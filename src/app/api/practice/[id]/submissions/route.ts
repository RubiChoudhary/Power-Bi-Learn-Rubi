import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import { SubmitPracticeSchema } from "@/lib/validations/practice.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { practiceService } from "@/server/services/defaultAssessmentServices";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const idOrSlug = LessonIdParamSchema.parse(rawParams.id);

    const body = await request.json();
    const parsed = SubmitPracticeSchema.parse(body);

    const submission = await practiceService.submitAnswer({
      userId: user.id,
      idOrSlug,
      answer: parsed.answer,
      usedHint: parsed.usedHint,
    });

    return learnerSuccess(submission, {
      message: submission.isCorrect
        ? "Correct answer! Challenge solved."
        : submission.evaluationStatus === "PENDING_REVIEW"
        ? "Submission recorded for review."
        : "Submission evaluated. Try again or check the hint.",
      status: 201,
    });
  } catch (err) {
    return learnerError(err, "Unable to submit practice answer");
  }
}
