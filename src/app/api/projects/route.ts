import { getCurrentUser } from "@/server/auth/guards";
import { ProjectListQuerySchema } from "@/lib/validations/project.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);

    const query = ProjectListQuerySchema.parse({
      search: searchParams.get("search") ?? searchParams.get("q") ?? undefined,
      domain: searchParams.get("domain") ?? undefined,
      level: searchParams.get("level") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
    });

    const result = await projectService.listPublicProjects(query, user?.id);
    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to fetch portfolio projects");
  }
}
