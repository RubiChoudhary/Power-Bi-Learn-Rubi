import { getCurrentUser } from "@/server/auth/guards";
import { InterviewQuestionsQuerySchema } from "@/lib/validations/interview.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { interviewService } from "@/server/services/defaultCareerServices";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);

    const rawCategory =
      searchParams.get("category") ?? searchParams.get("type") ?? undefined;

    const query = InterviewQuestionsQuerySchema.parse({
      search: searchParams.get("search") ?? searchParams.get("q") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      difficulty: searchParams.get("difficulty") ?? undefined,
      category: rawCategory,
      status: searchParams.get("status") ?? undefined,
      hasQuickCheck: searchParams.get("hasQuickCheck") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await interviewService.listQuestions(
      {
        search: query.search,
        subjectSlug: query.subject,
        difficulty: query.difficulty,
        category: query.category,
        status: query.status,
        hasQuickCheck: query.hasQuickCheck,
        page: query.page,
        limit: query.limit,
      },
      user?.id
    );

    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to list interview questions");
  }
}
