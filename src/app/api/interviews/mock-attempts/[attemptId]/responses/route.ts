import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import { SaveMockResponsesSchema } from "@/lib/validations/interview.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { interviewService } from "@/server/services/defaultCareerServices";

export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const attemptId = LessonIdParamSchema.parse(rawParams.attemptId);

    const body = await request.json();
    const parsed = SaveMockResponsesSchema.parse(body);

    const saved = await interviewService.saveMockResponses(
      user.id,
      attemptId,
      parsed.responses
    );
    return learnerSuccess(saved, { message: "Responses saved" });
  } catch (err) {
    return learnerError(err, "Unable to save mock interview responses");
  }
}
