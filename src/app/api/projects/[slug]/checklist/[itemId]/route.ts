import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { SlugSchema } from "@/lib/validations/subject.schema";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import { ToggleChecklistItemSchema } from "@/lib/validations/project.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string; itemId: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);
    const itemId = LessonIdParamSchema.parse(rawParams.itemId);

    const body = await request.json();
    const parsed = ToggleChecklistItemSchema.parse(body);

    const result = await projectService.toggleChecklistItem(
      user.id,
      slug,
      itemId,
      parsed.completed
    );
    return learnerSuccess(result, {
      message: "Project checklist updated",
    });
  } catch (err) {
    return learnerError(err, "Unable to update checklist item");
  }
}
