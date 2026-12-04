import { getCurrentUser } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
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
    const user = await getCurrentUser();
    const rawParams = await context.params;
    const quizId = LessonIdParamSchema.parse(rawParams.id);

    const quiz = await quizService.getPublicQuizDetail(quizId, user?.id);
    return learnerSuccess(quiz);
  } catch (err) {
    return learnerError(err, "Unable to load quiz");
  }
}
