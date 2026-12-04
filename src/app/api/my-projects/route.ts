import { requireAuth } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function GET() {
  try {
    const user = await requireAuth();
    const projects = await projectService.listMyProjects(user.id);
    return learnerSuccess(projects);
  } catch (err) {
    return learnerError(err, "Unable to load your portfolio projects");
  }
}
