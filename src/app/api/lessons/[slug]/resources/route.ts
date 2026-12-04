import { SlugSchema } from "@/lib/validations/subject.schema";
import { getCachedPublicLessonResources } from "@/server/cache/curriculumCache";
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
    const subjectParam = searchParams.get("subject");
    const subjectSlug = subjectParam ? SlugSchema.parse(subjectParam) : undefined;

    const data = await getCachedPublicLessonResources(slug, subjectSlug);
    return curriculumSuccess(data);
  } catch (err) {
    return curriculumError(err);
  }
}
