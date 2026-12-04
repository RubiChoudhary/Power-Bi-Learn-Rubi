import { LessonListQuerySchema } from "@/lib/validations/lesson.schema";
import { SlugSchema } from "@/lib/validations/subject.schema";
import { getCachedPublicSubjectLessons } from "@/server/cache/curriculumCache";
import {
  curriculumError,
  curriculumSuccess,
} from "@/server/http/curriculumResponse";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);

    const { searchParams } = new URL(request.url);
    const query = LessonListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      level: searchParams.get("level") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
    });

    const result = await getCachedPublicSubjectLessons({
      slug,
      search: query.search,
      level: query.level,
      page: query.page,
      limit: query.limit,
      sort: query.sort,
      order: query.order,
    });

    return curriculumSuccess(
      { subject: result.subject, lessons: result.lessons },
      result.meta
    );
  } catch (err) {
    return curriculumError(err);
  }
}
