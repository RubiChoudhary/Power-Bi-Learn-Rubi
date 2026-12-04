import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { UpdateAdminProjectSchema } from "@/lib/validations/project.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { id } = await context.params;
    const item = await projectService.getAdminProjectById(actor.role, id);
    return learnerSuccess(item);
  } catch (err) {
    return learnerError(err, "Unable to load portfolio project");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { id } = await context.params;

    const body = await request.json();
    const parsed = UpdateAdminProjectSchema.parse(body);

    const updated = await projectService.updateAdminProject({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });
    return learnerSuccess(updated, { message: "Portfolio project updated" });
  } catch (err) {
    return learnerError(err, "Unable to update portfolio project");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.ADMIN]);
    const { id } = await context.params;

    await projectService.deleteAdminProject({
      id,
      actorUserId: actor.id,
      actorRole: actor.role,
    });
    return learnerSuccess(
      { deleted: true, id },
      { message: "Portfolio project deleted" }
    );
  } catch (err) {
    return learnerError(err, "Unable to delete portfolio project");
  }
}
