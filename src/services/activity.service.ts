import type { LearningActivityType } from "@prisma/client";
import type { LearnerRepository } from "@/repositories/learner.repository";
import { calculateStreaksFromDates } from "@/services/streakCalculator";
import type { PaginationMeta } from "@/types/curriculum";
import type {
  ActivityEventDto,
  DailyActivitySummaryDto,
  StreakDto,
} from "@/types/learning";

export function createActivityService(deps: {
  repo: LearnerRepository;
  nowProvider?: () => Date;
}) {
  const { repo, nowProvider = () => new Date() } = deps;

  return {
    async listActivity(
      userId: string,
      query: {
        page: number;
        limit: number;
        sort: "asc" | "desc";
        type?: LearningActivityType;
      }
    ): Promise<{
      items: ActivityEventDto[];
      dailySummary: DailyActivitySummaryDto[];
      meta: PaginationMeta;
    }> {
      const profile = await repo.getProfile(userId);
      const timezone = profile?.profile.timezone ?? "UTC";

      const [{ items, total }, dailySummary] = await Promise.all([
        repo.listActivityEvents(userId, query, timezone),
        repo.listDailyActivities(userId, 90),
      ]);

      return {
        items,
        dailySummary,
        meta: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
        },
      };
    },

    async getStreak(userId: string): Promise<StreakDto> {
      const profile = await repo.getProfile(userId);
      const timezone = profile?.profile.timezone ?? "UTC";
      const activeDates = await repo.getQualifyingActivityDates(
        userId,
        timezone
      );

      return calculateStreaksFromDates(activeDates, nowProvider(), timezone);
    },
  };
}
