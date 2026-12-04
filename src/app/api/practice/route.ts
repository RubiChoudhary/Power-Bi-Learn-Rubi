import { getCurrentUser } from "@/server/auth/guards";
import { PracticeListQuerySchema } from "@/lib/validations/practice.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { practiceService } from "@/server/services/defaultAssessmentServices";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);

    const query = PracticeListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      track: searchParams.get("track") ?? undefined,
      level: searchParams.get("level") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
    });

    const result = await practiceService.listPublicChallenges(query, user?.id);
    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to load practice challenges");
  }
}
