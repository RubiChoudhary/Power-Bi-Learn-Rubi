import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import { ToggleInterviewPracticedSchema } from "@/lib/validations/interview.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { interviewService } from "@/server/services/defaultCareerServices";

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
    const parsed = ToggleInterviewPracticedSchema.parse(body);

    const res = await interviewService.togglePracticed(
      user.id,
      idOrSlug,
      parsed.practiced
    );
    return learnerSuccess(res, {
      message: parsed.practiced
        ? "Marked as practised"
        : "Removed practised marker",
    });
  } catch (err) {
    return learnerError(err, "Unable to update practiced status");
  }
}
