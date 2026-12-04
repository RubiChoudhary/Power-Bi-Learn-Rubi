import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { UpdateSystemSettingsSchema } from "@/lib/validations/admin.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminSettingsService } from "@/server/services/defaultAdminServices";

export async function GET() {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const settings = await adminSettingsService.getSettings(admin.role);
    return learnerSuccess(settings);
  } catch (err) {
    return learnerError(err, "Unable to load platform settings");
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireRole([Role.ADMIN]);
    const body = await request.json();
    const parsed = UpdateSystemSettingsSchema.parse(body);

    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;

    const updated = await adminSettingsService.updateSettings({
      actorUserId: admin.id,
      actorRole: admin.role,
      data: parsed,
      ipAddress,
    });

    return learnerSuccess(updated, {
      message: "System settings updated successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to update system settings");
  }
}
