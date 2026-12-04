import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/guards";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminAnalyticsService } from "@/server/services/defaultAdminServices";

export async function GET() {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const stats = await adminAnalyticsService.getDashboardStats(admin.role);
    return learnerSuccess(stats);
  } catch (err) {
    return learnerError(err, "Unable to load admin dashboard statistics");
  }
}
