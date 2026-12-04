import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { ContentStatusSchema } from "@/lib/validations/subject.schema";
import {
  CreateAdminQuizSchema,
  QuizListQuerySchema,
} from "@/lib/validations/quiz.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { quizService } from "@/server/services/defaultAssessmentServices";

export async function GET(request: Request) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const query = QuizListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      lessonId: searchParams.get("lessonId") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
    });
    const statusParam = searchParams.get("status");
    const status = statusParam
      ? ContentStatusSchema.parse(statusParam)
      : undefined;

    const result = await quizService.listAdminQuizzes(actor.role, {
      search: query.search,
      subjectSlug: query.subject,
      lessonId: query.lessonId,
      page: query.page,
      limit: query.limit,
      sort: query.sort,
      order: query.order,
      status,
    });

    return learnerSuccess(result.items, { meta: result.meta });
  } catch (err) {
    return learnerError(err, "Unable to list admin quizzes");
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);

    const body = await request.json();
    const parsed = CreateAdminQuizSchema.parse(body);

    const created = await quizService.createAdminQuiz({
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });

    return learnerSuccess(created, {
      message: "Quiz created successfully",
      status: 201,
    });
  } catch (err) {
    return learnerError(err, "Unable to create quiz");
  }
}
