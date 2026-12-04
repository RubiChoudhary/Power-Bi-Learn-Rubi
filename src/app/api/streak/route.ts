import { requireAuth } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { activityService } from "@/server/services/defaultLearnerServices";

export async function GET() {
  try {
    const user = await requireAuth();
    const streak = await activityService.getStreak(user.id);
    return learnerSuccess(streak);
  } catch (err) {
    return learnerError(err, "Unable to load learning streak");
  }
}
