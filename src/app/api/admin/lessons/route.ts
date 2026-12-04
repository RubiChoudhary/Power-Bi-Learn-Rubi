import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import {
  CreateLessonSchema,
  LessonListQuerySchema,
} from "@/lib/validations/lesson.schema";
import { lessonService } from "@/server/services/defaultCurriculumServices";
import {
  curriculumError,
  curriculumSuccess,
} from "@/server/http/curriculumResponse";

export async function GET(request: Request) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const query = LessonListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      level: searchParams.get("level") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
      status: searchParams.get("status") ?? undefined,
    });

    const result = await lessonService.listAdminLessons({
      actorRole: actor.role,
      search: query.search,
      subjectSlug: query.subject,
      level: query.level,
      page: query.page,
      limit: query.limit,
      sort: query.sort,
      order: query.order,
      status: query.status,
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
    const parsed = CreateLessonSchema.parse(body);

    const created = await lessonService.createLesson({
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });

    return curriculumSuccess(created, undefined, 201);
  } catch (err) {
    return curriculumError(err);
  }
}
