import { requireAuth } from "@/server/auth/guards";
import { ActivityQuerySchema } from "@/lib/validations/progress.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { activityService } from "@/server/services/defaultLearnerServices";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);

    const query = ActivityQuerySchema.parse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      type: searchParams.get("type") ?? undefined,
    });

    const result = await activityService.listActivity(user.id, query);
    return learnerSuccess(
      {
        items: result.items,
        dailySummary: result.dailySummary,
      },
      { meta: result.meta }
    );
  } catch (err) {
    return learnerError(err, "Unable to load learning activity history");
  }
}
