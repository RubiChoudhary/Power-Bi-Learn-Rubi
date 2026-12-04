import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { practiceService } from "@/server/services/defaultAssessmentServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ submissionId: string }> }
) {
  try {
    const user = await requireAuth();
    const rawParams = await context.params;
    const submissionId = LessonIdParamSchema.parse(rawParams.submissionId);

    const submission = await practiceService.getSubmissionById(
      user.id,
      submissionId
    );
    return learnerSuccess(submission);
  } catch (err) {
    return learnerError(err, "Unable to load practice submission");
  }
}
