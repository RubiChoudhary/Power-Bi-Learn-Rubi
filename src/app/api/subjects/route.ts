import { SubjectListQuerySchema } from "@/lib/validations/subject.schema";
import { getCachedPublicSubjects } from "@/server/cache/curriculumCache";
import {
  curriculumError,
  curriculumSuccess,
} from "@/server/http/curriculumResponse";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = SubjectListQuerySchema.parse({
      search: searchParams.get("search") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
    });

    const result = await getCachedPublicSubjects({
      search: query.search,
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
