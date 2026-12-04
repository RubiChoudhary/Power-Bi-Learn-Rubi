import { Role } from "@prisma/client";
import { z } from "zod";
import { NotFoundError } from "@/server/errors/AppError";
import { requireRole } from "@/server/auth/guards";
import { AdminAnalyticsQuerySchema } from "@/lib/validations/admin.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminAnalyticsService } from "@/server/services/defaultAdminServices";

const REPORT_TYPES = [
  "users",
  "learning",
  "quizzes",
  "practice",
  "interviews",
  "projects",
  "achievements",
] as const;

const ReportTypeSchema = z.enum(REPORT_TYPES);

export async function GET(
  request: Request,
  context: { params: Promise<{ report: string }> }
) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const rawParams = await context.params;
    const parsedType = ReportTypeSchema.safeParse(rawParams.report);
    if (!parsedType.success) {
      throw new NotFoundError("Analytics report endpoint not found.");
    }

    const { searchParams } = new URL(request.url);
    const filters = AdminAnalyticsQuerySchema.parse({
      from: searchParams.get("from") ?? undefined,
      to: searchParams.get("to") ?? undefined,
      subject: searchParams.get("subject") ?? undefined,
      difficulty: searchParams.get("difficulty") ?? undefined,
      role: searchParams.get("role") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      quizId: searchParams.get("quizId") ?? undefined,
      projectId: searchParams.get("projectId") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const reportData = await adminAnalyticsService.getReport(
      admin.role,
      parsedType.data,
      filters
    );

    return learnerSuccess(reportData);
  } catch (err) {
    return learnerError(err, "Unable to generate analytics report");
  }
}
