import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { UpdateNotificationPreferencesSchema } from "@/lib/validations/engagement.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { notificationService } from "@/server/services/defaultEngagementServices";

export async function GET() {
  try {
    const user = await requireAuth();
    const preferences = await notificationService.getPreferences(user.id);
    return learnerSuccess(preferences);
  } catch (err) {
    return learnerError(err, "Unable to load notification preferences");
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const body = await request.json();
    const parsed = UpdateNotificationPreferencesSchema.parse(body);

    const preferences = await notificationService.updatePreferences(
      user.id,
      parsed
    );
    return learnerSuccess(preferences, {
      message: "Notification preferences updated successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to update notification preferences");
  }
}
