import { requireAuth } from "@/server/auth/guards";
import { PracticeSubmissionHistoryQuerySchema } from "@/lib/validations/practice.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { practiceService } from "@/server/services/defaultAssessmentServices";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);

    const query = PracticeSubmissionHistoryQuerySchema.parse({
      challengeId: searchParams.get("challengeId") ?? undefined,
      track: searchParams.get("track") ?? undefined,
      isCorrect: searchParams.get("isCorrect") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await practiceService.listUserSubmissions(user.id, query);
    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to load practice submission history");
  }
}
