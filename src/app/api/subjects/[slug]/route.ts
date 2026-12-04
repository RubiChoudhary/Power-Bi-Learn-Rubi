import { SlugSchema } from "@/lib/validations/subject.schema";
import { getCachedPublicSubjectDetail } from "@/server/cache/curriculumCache";
import {
  curriculumError,
  curriculumSuccess,
} from "@/server/http/curriculumResponse";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);
    const data = await getCachedPublicSubjectDetail(slug);
    return curriculumSuccess({
      ...data.subject,
      lessons: data.lessons,
    });
  } catch (err) {
    return curriculumError(err);
  }
}
