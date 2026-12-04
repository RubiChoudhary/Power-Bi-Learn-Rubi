import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { ContentStatusSchema } from "@/lib/validations/subject.schema";
import {
  CreateAdminProjectSchema,
  ProjectListQuerySchema,
} from "@/lib/validations/project.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function GET(request: Request) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const parsed = ProjectListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      level: searchParams.get("level") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    const statusParam = searchParams.get("status");
    const status = statusParam
      ? ContentStatusSchema.parse(statusParam)
      : undefined;

    const res = await projectService.listAdminProjects(actor.role, {
      search: parsed.search,
      level: parsed.level,
      status,
      page: parsed.page,
      limit: parsed.limit,
    });

    return learnerSuccess(res.items, { meta: res.meta });
  } catch (err) {
    return learnerError(err, "Unable to list portfolio projects");
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);

    const body = await request.json();
    const parsed = CreateAdminProjectSchema.parse(body);

    const created = await projectService.createAdminProject({
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });

    return learnerSuccess(created, {
      message: "Portfolio project created",
      status: 201,
    });
  } catch (err) {
    return learnerError(err, "Unable to create portfolio project");
  }
}
