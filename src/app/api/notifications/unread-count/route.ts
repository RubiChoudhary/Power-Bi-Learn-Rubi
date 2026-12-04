import { requireAuth } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { notificationService } from "@/server/services/defaultEngagementServices";

export async function GET() {
  try {
    const user = await requireAuth();
    const unreadCount = await notificationService.getUnreadCount(user.id);
    return learnerSuccess({ unreadCount });
  } catch (err) {
    return learnerError(err, "Unable to load unread count");
  }
}
