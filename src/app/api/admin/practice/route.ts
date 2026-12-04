import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { ContentStatusSchema } from "@/lib/validations/subject.schema";
import {
  CreateAdminPracticeSchema,
  PracticeListQuerySchema,
} from "@/lib/validations/practice.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { practiceService } from "@/server/services/defaultAssessmentServices";

export async function GET(request: Request) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const query = PracticeListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      track: searchParams.get("track") ?? undefined,
      level: searchParams.get("level") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
    });
    const statusParam = searchParams.get("status");
    const status = statusParam
      ? ContentStatusSchema.parse(statusParam)
      : undefined;

    const result = await practiceService.listAdminChallenges(actor.role, {
      ...query,
      status,
    });
    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to list admin practice challenges");
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);

    const body = await request.json();
    const parsed = CreateAdminPracticeSchema.parse(body);

    const created = await practiceService.createAdminChallenge({
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });
    return learnerSuccess(created, {
      message: "Practice challenge created successfully",
      status: 201,
    });
  } catch (err) {
    return learnerError(err, "Unable to create practice challenge");
  }
}
