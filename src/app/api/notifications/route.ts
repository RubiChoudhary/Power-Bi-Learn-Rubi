import { requireAuth } from "@/server/auth/guards";
import { NotificationsQuerySchema } from "@/lib/validations/engagement.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { notificationService } from "@/server/services/defaultEngagementServices";

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);

    const query = NotificationsQuerySchema.parse({
      unreadOnly: searchParams.get("unreadOnly") ?? undefined,
      type: searchParams.get("type") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await notificationService.listNotifications(user.id, query);
    return learnerSuccess(
      { items: result.items, unreadCount: result.unreadCount },
      { meta: result.meta }
    );
  } catch (err) {
    return learnerError(err, "Unable to load notifications");
  }
}
