import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import {
  AchievementSlugOrIdSchema,
  UpdateAdminAchievementSchema,
} from "@/lib/validations/engagement.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { achievementService } from "@/server/services/defaultEngagementServices";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(["ADMIN"]);
    const rawParams = await context.params;
    const id = AchievementSlugOrIdSchema.parse(rawParams.id);

    const body = await request.json();
    const parsed = UpdateAdminAchievementSchema.parse(body);

    const updated = await achievementService.updateAdminAchievement({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });

    return learnerSuccess(updated, {
      message: "Achievement updated successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to update achievement");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(["ADMIN"]);
    const rawParams = await context.params;
    const id = AchievementSlugOrIdSchema.parse(rawParams.id);

    await achievementService.deleteAdminAchievement({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
    });

    return learnerSuccess(
      { deleted: true },
      { message: "Achievement deleted successfully" }
    );
  } catch (err) {
    return learnerError(err, "Unable to delete achievement");
  }
}
