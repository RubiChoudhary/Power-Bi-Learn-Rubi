import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { SlugSchema } from "@/lib/validations/subject.schema";
import { CreateProjectSubmissionSchema } from "@/lib/validations/project.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await requireAuth();
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);

    const submissions = await projectService.listProjectSubmissions(
      user.id,
      slug
    );
    return learnerSuccess(submissions);
  } catch (err) {
    return learnerError(err, "Unable to load project submissions");
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);

    const body = await request.json();
    const parsed = CreateProjectSubmissionSchema.parse(body);

    const created = await projectService.createSubmission(user.id, slug, parsed);
    return learnerSuccess(created, {
      message: "Project submission recorded successfully",
      status: 201,
    });
  } catch (err) {
    return learnerError(err, "Unable to submit portfolio project");
  }
}
