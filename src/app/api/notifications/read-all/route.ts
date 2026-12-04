import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { notificationService } from "@/server/services/defaultEngagementServices";

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const res = await notificationService.markAllAsRead(user.id);
    return learnerSuccess(res, {
      message: "All notifications marked as read",
    });
  } catch (err) {
    return learnerError(err, "Unable to mark notifications as read");
  }
}
