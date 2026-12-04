import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { interviewService } from "@/server/services/defaultCareerServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const user = await requireAuth();
    const rawParams = await context.params;
    const attemptId = LessonIdParamSchema.parse(rawParams.attemptId);

    const detail = await interviewService.getAttemptDetail(user.id, attemptId);
    return learnerSuccess(detail);
  } catch (err) {
    return learnerError(err, "Unable to load mock interview attempt");
  }
}
