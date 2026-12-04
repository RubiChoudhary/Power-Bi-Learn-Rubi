import { getCurrentUser } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { practiceService } from "@/server/services/defaultAssessmentServices";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    const rawParams = await context.params;
    const idOrSlug = LessonIdParamSchema.parse(rawParams.id);

    const { searchParams } = new URL(request.url);
    const wantsSolution = searchParams.get("revealSolution") === "true";

    // Only reveal solutions to authenticated learners (and never expose acceptedAnswers)
    const challenge = await practiceService.getPublicChallenge(idOrSlug, {
      userId: user?.id,
      revealSolution: Boolean(user && wantsSolution),
    });

    return learnerSuccess(challenge);
  } catch (err) {
    return learnerError(err, "Unable to load practice challenge");
  }
}
