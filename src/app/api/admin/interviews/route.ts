import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { ContentStatusSchema } from "@/lib/validations/subject.schema";
import {
  CreateAdminInterviewSchema,
  InterviewQuestionsQuerySchema,
} from "@/lib/validations/interview.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { interviewService } from "@/server/services/defaultCareerServices";

export async function GET(request: Request) {
  try {
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const parsed = InterviewQuestionsQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      difficulty: searchParams.get("difficulty") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    const statusParam = searchParams.get("status");
    const status = statusParam
      ? ContentStatusSchema.parse(statusParam)
      : undefined;

    const res = await interviewService.listAdminQuestions(actor.role, {
      search: parsed.search,
      subjectSlug: parsed.subject,
      difficulty: parsed.difficulty,
      category: parsed.category,
      status,
      page: parsed.page,
      limit: parsed.limit,
    });

    return learnerSuccess(res.items, { meta: res.meta });
  } catch (err) {
    return learnerError(err, "Unable to list interview questions");
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole([Role.CONTENT_EDITOR, Role.ADMIN]);

    const body = await request.json();
    const parsed = CreateAdminInterviewSchema.parse(body);

    const created = await interviewService.createAdminQuestion({
      actorUserId: actor.id,
      actorRole: actor.role,
      data: parsed,
    });
    return learnerSuccess(created, {
      message: "Interview question created",
      status: 201,
    });
  } catch (err) {
    return learnerError(err, "Unable to create interview question");
  }
}
