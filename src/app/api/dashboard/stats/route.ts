import { requireAuth } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { dashboardService } from "@/server/services/defaultLearnerServices";

export async function GET() {
  try {
    const user = await requireAuth();
    const stats = await dashboardService.getDashboardStats(user.id);
    return learnerSuccess(stats);
  } catch (err) {
    return learnerError(err, "Unable to load dashboard statistics");
  }
}
