import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { CreateAdminAchievementSchema } from "@/lib/validations/engagement.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { achievementService } from "@/server/services/defaultEngagementServices";

export async function GET() {
  try {
    const actor = await requireRole(["ADMIN"]);
    const items = await achievementService.listAdminAchievements(actor.role);
    return learnerSuccess(items);
  } catch (err) {
    return learnerError(err, "Unable to load achievement catalog");
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(["ADMIN"]);
    const body = await request.json();
    const parsed = CreateAdminAchievementSchema.parse(body);

    const created = await achievementService.createAdminAchievement({
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });

    return learnerSuccess(created, {
      status: 201,
      message: "Achievement created successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to create achievement");
  }
}
