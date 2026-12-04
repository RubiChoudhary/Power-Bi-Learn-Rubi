import { requireAuth } from "@/server/auth/guards";
import { QuizAttemptHistoryQuerySchema } from "@/lib/validations/quiz.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { quizService } from "@/server/services/defaultAssessmentServices";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);

    const query = QuizAttemptHistoryQuerySchema.parse({
      quizId: searchParams.get("quizId") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      passed: searchParams.get("passed") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await quizService.listUserAttempts(user.id, {
      quizId: query.quizId,
      subjectSlug: query.subject,
      passed: query.passed,
      page: query.page,
      limit: query.limit,
    });

    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to load quiz attempt history");
  }
}
