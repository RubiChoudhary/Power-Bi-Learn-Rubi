import { requireAuth } from "@/server/auth/guards";
import { InterviewHistoryQuerySchema } from "@/lib/validations/interview.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { interviewService } from "@/server/services/defaultCareerServices";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);

    const query = InterviewHistoryQuerySchema.parse({
      mode: searchParams.get("mode") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      from: searchParams.get("from") ?? undefined,
      to: searchParams.get("to") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const [history, summary] = await Promise.all([
      interviewService.listHistory(user.id, {
        mode: query.mode,
        category: query.category,
        subjectSlug: query.subject,
        from: query.from,
        to: query.to,
        page: query.page,
        limit: query.limit,
      }),
      interviewService.getHubSummary(user.id),
    ]);

    return learnerSuccess(
      {
        attempts: history.items,
        practicedTotal: summary.practicedCount ?? 0,
      },
      { meta: history.meta }
    );
  } catch (err) {
    return learnerError(err, "Unable to load interview history");
  }
}
