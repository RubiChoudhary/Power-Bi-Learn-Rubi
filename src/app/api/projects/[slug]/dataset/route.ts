import { NextResponse } from "next/server";
import { SlugSchema } from "@/lib/validations/subject.schema";
import { learnerError } from "@/server/http/learnerResponse";
import { projectService } from "@/server/services/defaultCareerServices";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const rawParams = await context.params;
    const slug = SlugSchema.parse(rawParams.slug);
    const project = await projectService.getProjectDetail(slug);

    const safeFilename = project.sampleCsvFilename.replace(/[^a-zA-Z0-9._-]/g, "_");
    return new NextResponse(project.sampleCsvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${safeFilename}"`,
      },
    });
  } catch (err) {
    return learnerError(err, "Unable to download project dataset");
  }
}
