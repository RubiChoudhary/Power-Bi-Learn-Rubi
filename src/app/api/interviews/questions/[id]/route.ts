import { getCurrentUser } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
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
    const user = await getCurrentUser();
    const rawParams = await context.params;
    const idOrSlug = LessonIdParamSchema.parse(rawParams.id);

    const question = await interviewService.getQuestionDetail(
      idOrSlug,
      user?.id
    );
    return learnerSuccess(question);
  } catch (err) {
    return learnerError(err, "Unable to load interview question");
  }
}
