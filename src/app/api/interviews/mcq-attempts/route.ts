import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import {
  InterviewHistoryQuerySchema,
  StartInterviewAttemptSchema,
} from "@/lib/validations/interview.schema";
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
      mode: searchParams.get("mode") ?? "LESSON_QUICK_CHECK",
      category: searchParams.get("category") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await interviewService.listHistory(user.id, {
      mode: query.mode,
      category: query.category,
      subjectSlug: query.subject,
      page: query.page,
      limit: query.limit,
    });
    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to fetch interview MCQ attempts");
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();

    const body = await request.json();
    const parsed = StartInterviewAttemptSchema.parse({
      mode: "LESSON_QUICK_CHECK",
      ...body,
    });

    const attempt = await interviewService.startAttempt(user.id, parsed);
    return learnerSuccess(attempt, {
      message: "Interview MCQ attempt started",
      status: 201,
    });
  } catch (err) {
    return learnerError(err, "Unable to start interview MCQ attempt");
  }
}
