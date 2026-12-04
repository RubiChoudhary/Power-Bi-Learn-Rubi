import { getCurrentUser } from "@/server/auth/guards";
import { SlugSchema } from "@/lib/validations/subject.schema";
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
    const user = await getCurrentUser();
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);

    const checklist = await projectService.getProjectChecklist(slug, user?.id);
    return learnerSuccess(checklist);
  } catch (err) {
    return learnerError(err, "Unable to load project checklist");
  }
}
