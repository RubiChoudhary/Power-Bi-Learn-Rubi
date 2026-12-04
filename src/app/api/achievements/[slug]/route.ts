import { getCurrentUser } from "@/server/auth/guards";
import { AchievementSlugOrIdSchema } from "@/lib/validations/engagement.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { achievementService } from "@/server/services/defaultEngagementServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getCurrentUser();
    const rawParams = await context.params;
    const idOrSlug = AchievementSlugOrIdSchema.parse(rawParams.slug);

    const achievement = await achievementService.getAchievementBySlug(
      idOrSlug,
      user?.id
    );
    return learnerSuccess(achievement);
  } catch (err) {
    return learnerError(err, "Unable to load achievement");
  }
}
