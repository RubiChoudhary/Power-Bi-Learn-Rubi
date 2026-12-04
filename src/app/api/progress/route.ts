import { requireAuth } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { progressService } from "@/server/services/defaultLearnerServices";

export async function GET() {
  try {
    const user = await requireAuth();
    const overview = await progressService.getOverview(user.id);
    return learnerSuccess(overview);
  } catch (err) {
    return learnerError(err, "Unable to load learning progress");
  }
}
