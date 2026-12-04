import { getCurrentUser } from "@/server/auth/guards";
import { QuizListQuerySchema } from "@/lib/validations/quiz.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { quizService } from "@/server/services/defaultAssessmentServices";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);

    const query = QuizListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      lessonId: searchParams.get("lessonId") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
    });

    const result = await quizService.listPublicQuizzes(
      {
        search: query.search,
        subjectSlug: query.subject,
        lessonId: query.lessonId,
        page: query.page,
        limit: query.limit,
        sort: query.sort,
        order: query.order,
      },
      user?.id
    );

    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to fetch quizzes");
  }
}
