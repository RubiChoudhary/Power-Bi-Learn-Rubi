import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { SlugSchema } from "@/lib/validations/subject.schema";
import { UpdateProjectProgressSchema } from "@/lib/validations/project.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await requireAuth();
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);

    const progress = await projectService.getProjectProgress(user.id, slug);
    return learnerSuccess(progress);
  } catch (err) {
    return learnerError(err, "Unable to load project progress");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);

    const body = await request.json();
    const parsed = UpdateProjectProgressSchema.parse(body);

    const progress = await projectService.updateProjectProgress(
      user.id,
      slug,
      parsed
    );
    return learnerSuccess(progress, {
      message: "Project progress updated successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to update project progress");
  }
}
