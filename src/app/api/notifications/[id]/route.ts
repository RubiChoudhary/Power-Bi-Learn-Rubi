import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import {
  MarkNotificationReadSchema,
  NotificationIdParamSchema,
} from "@/lib/validations/engagement.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { notificationService } from "@/server/services/defaultEngagementServices";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const id = NotificationIdParamSchema.parse(rawParams.id);

    let read = true;
    const text = await request.text();
    if (text.trim().length > 0) {
      const parsed = MarkNotificationReadSchema.parse(JSON.parse(text));
      read = parsed.read;
    }

    const updated = await notificationService.markAsRead(user.id, id, read);
    return learnerSuccess(updated, {
      message: read ? "Notification marked as read" : "Notification marked unread",
    });
  } catch (err) {
    return learnerError(err, "Unable to update notification");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const id = NotificationIdParamSchema.parse(rawParams.id);

    await notificationService.deleteNotification(user.id, id);
    return learnerSuccess(
      { deleted: true },
      { message: "Notification deleted successfully" }
    );
  } catch (err) {
    return learnerError(err, "Unable to delete notification");
  }
}
