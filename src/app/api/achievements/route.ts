import { getCurrentUser } from "@/server/auth/guards";
import { AchievementQuerySchema } from "@/lib/validations/engagement.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { achievementService } from "@/server/services/defaultEngagementServices";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);

    const query = AchievementQuerySchema.parse({
      category: searchParams.get("category") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await achievementService.listPublicAchievements(
      query,
      user?.id
    );
    return learnerSuccess(
      { items: result.items, categories: result.categories },
      { meta: result.meta }
    );
  } catch (err) {
    return learnerError(err, "Unable to load achievements");
  }
}
