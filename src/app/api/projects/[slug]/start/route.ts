import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { SlugSchema } from "@/lib/validations/subject.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);

    const progress = await projectService.startOrResumeProject(user.id, slug);
    return learnerSuccess(progress, {
      message: "Project progress started or resumed",
    });
  } catch (err) {
    return learnerError(err, "Unable to start project");
  }
}
