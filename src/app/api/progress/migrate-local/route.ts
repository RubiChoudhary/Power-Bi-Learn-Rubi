import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { MigrateLocalProgressSchema } from "@/lib/validations/progress.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { progressService } from "@/server/services/defaultLearnerServices";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();

    const body = await request.json();
    const parsed = MigrateLocalProgressSchema.parse(body);

    const summary = await progressService.migrateLocalProgress(user.id, parsed);
    return learnerSuccess(summary, {
      message: "Local progress synchronized successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to migrate local progress");
  }
}
