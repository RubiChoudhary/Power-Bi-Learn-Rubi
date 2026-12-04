import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { bookmarkService } from "@/server/services/defaultLearnerServices";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const bookmarkId = LessonIdParamSchema.parse(rawParams.id);

    await bookmarkService.removeBookmark(user.id, bookmarkId);
    return learnerSuccess(
      { deleted: true, id: bookmarkId },
      { message: "Bookmark removed successfully" }
    );
  } catch (err) {
    return learnerError(err, "Unable to remove bookmark");
  }
}
