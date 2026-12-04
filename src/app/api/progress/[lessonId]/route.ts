import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import {
  LessonIdParamSchema,
  StartLessonProgressSchema,
  UpdateLessonProgressSchema,
} from "@/lib/validations/progress.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { progressService } from "@/server/services/defaultLearnerServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    const user = await requireAuth();
    const rawParams = await context.params;
    const lessonId = LessonIdParamSchema.parse(rawParams.lessonId);

    const record = await progressService.getLessonProgress(user.id, lessonId);
    return learnerSuccess(record);
  } catch (err) {
    return learnerError(err, "Unable to load lesson progress");
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const lessonId = LessonIdParamSchema.parse(rawParams.lessonId);

    let body: unknown = {};
    const text = await request.text();
    if (text.trim().length > 0) {
      body = JSON.parse(text);
    }
    const parsed = StartLessonProgressSchema.parse(body);

    const result = await progressService.startOrVisitLesson(
      user.id,
      lessonId,
      parsed
    );
    return learnerSuccess(result, {
      message: "Lesson progress recorded",
    });
  } catch (err) {
    return learnerError(err, "Unable to start or resume lesson progress");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const lessonId = LessonIdParamSchema.parse(rawParams.lessonId);

    const body = await request.json();
    const parsed = UpdateLessonProgressSchema.parse(body);

    const result = await progressService.updateLessonProgress(
      user.id,
      lessonId,
      parsed
    );
    return learnerSuccess(result, {
      message: "Progress updated successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to update lesson progress");
  }
}
