import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import {
  CreateSubjectSchema,
  SubjectListQuerySchema,
} from "@/lib/validations/subject.schema";
import { subjectService } from "@/server/services/defaultCurriculumServices";
import {
  curriculumError,
  curriculumSuccess,
} from "@/server/http/curriculumResponse";

export async function GET(request: Request) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const query = SubjectListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
      status: searchParams.get("status") ?? undefined,
    });

    const result = await subjectService.listAdminSubjects({
      actorRole: actor.role,
      ...query,
    });

    return curriculumSuccess(result.items, result.meta);
  } catch (err) {
    return curriculumError(err);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);

    const body = await request.json();
    const parsed = CreateSubjectSchema.parse(body);

    const created = await subjectService.createSubject({
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });

    return curriculumSuccess(created, undefined, 201);
  } catch (err) {
    return curriculumError(err);
  }
}
