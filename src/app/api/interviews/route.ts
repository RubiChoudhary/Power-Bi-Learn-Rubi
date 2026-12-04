import { getCurrentUser } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { interviewService } from "@/server/services/defaultCareerServices";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const summary = await interviewService.getHubSummary(user?.id);
    return learnerSuccess(summary);
  } catch (err) {
    return learnerError(err, "Unable to fetch interview hub summary");
  }
}
