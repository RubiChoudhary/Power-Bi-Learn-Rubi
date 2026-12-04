import { requireAuth } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { achievementService } from "@/server/services/defaultEngagementServices";

export async function GET() {
  try {
    const user = await requireAuth();
    const summary = await achievementService.getMyAchievements(user.id);
    return learnerSuccess(summary);
  } catch (err) {
    return learnerError(err, "Unable to load achievement progress");
  }
}
