import { SlugSchema } from "@/lib/validations/subject.schema";
import { getCachedPublicLessonBySlug } from "@/server/cache/curriculumCache";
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

    const lesson = await getCachedPublicLessonBySlug(slug, subjectSlug);
    return curriculumSuccess(lesson);
  } catch (err) {
    return curriculumError(err);
  }
}
