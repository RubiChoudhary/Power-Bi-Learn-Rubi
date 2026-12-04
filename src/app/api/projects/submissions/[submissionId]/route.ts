import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { LessonIdParamSchema } from "@/lib/validations/progress.schema";
import { UpdateProjectSubmissionSchema } from "@/lib/validations/project.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ submissionId: string }> }
) {
  try {
    const user = await requireAuth();
    const rawParams = await context.params;
    const submissionId = LessonIdParamSchema.parse(rawParams.submissionId);

    const submission = await projectService.getSubmissionById(
      user.id,
      submissionId
    );
    return learnerSuccess(submission);
  } catch (err) {
    return learnerError(err, "Unable to load project submission");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ submissionId: string }> }
) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();
    const rawParams = await context.params;
    const submissionId = LessonIdParamSchema.parse(rawParams.submissionId);

    const body = await request.json();
    const parsed = UpdateProjectSubmissionSchema.parse(body);

    const updated = await projectService.updateSubmission(
      user.id,
      submissionId,
      parsed
    );
    return learnerSuccess(updated, {
      message: "Project submission updated successfully",
    });
  } catch (err) {
    return learnerError(err, "Unable to update project submission");
  }
}
