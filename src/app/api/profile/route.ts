import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { UpdateProfileSchema } from "@/lib/validations/profile.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { profileService } from "@/server/services/defaultLearnerServices";

export async function GET() {
  try {
    const user = await requireAuth();
    const profile = await profileService.getProfile(user.id);
    return learnerSuccess(profile);
  } catch (err) {
    return learnerError(err, "Unable to fetch learner profile");
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();

    const body = await request.json();
    const parsed = UpdateProfileSchema.parse(body);

    const updated = await profileService.updateProfile(user.id, parsed);
    return learnerSuccess(updated, {
      message: "Profile updated successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to update learner profile");
  }
}
