import { Role } from "@prisma/client";
import { requireRole } from "@/server/auth/guards";
import { AdminUsersQuerySchema } from "@/lib/validations/admin.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminUserService } from "@/server/services/defaultAdminServices";

export async function GET(request: Request) {
  try {
    const admin = await requireRole([Role.ADMIN]);
    const { searchParams } = new URL(request.url);

    const query = AdminUsersQuerySchema.parse({
      search: searchParams.get("search") ?? searchParams.get("q") ?? undefined,
      role: searchParams.get("role") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      verified: searchParams.get("verified") ?? undefined,
      from: searchParams.get("from") ?? undefined,
      to: searchParams.get("to") ?? undefined,
      sort: searchParams.get("sort") ?? undefined,
      order: searchParams.get("order") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await adminUserService.listUsers(admin.role, query);
    return learnerSuccess(
      { users: result.items, items: result.items },
      { meta: result.meta }
    );
  } catch (err) {
    return learnerError(err, "Unable to list platform users");
  }
}
