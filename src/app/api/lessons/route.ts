import { LessonListQuerySchema } from "@/lib/validations/lesson.schema";
import { getCachedPublicLessons } from "@/server/cache/curriculumCache";
import {
  curriculumError,
  curriculumSuccess,
} from "@/server/http/curriculumResponse";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = LessonListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      level: searchParams.get("level") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
    });

    const result = await getCachedPublicLessons({
      search: query.search,
      subjectSlug: query.subject,
      level: query.level,
      page: query.page,
      limit: query.limit,
      sort: query.sort,
      order: query.order,
    });

    return curriculumSuccess(result.items, result.meta);
  } catch (err) {
    return curriculumError(err);
  }
}
