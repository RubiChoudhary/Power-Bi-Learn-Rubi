import { Role } from "@prisma/client";
import { ForbiddenError } from "@/server/errors/AppError";
import type {
  AdminAnalyticsFilters,
  AdminRepository,
} from "@/repositories/admin.repository";

export type AdminAnalyticsReportType =
  | "users"
  | "learning"
  | "quizzes"
  | "practice"
  | "interviews"
  | "projects"
  | "achievements";

export function createAdminAnalyticsService(deps: {
  repo: AdminRepository;
  nowProvider?: () => Date;
}) {
  const { repo, nowProvider = () => new Date() } = deps;

  function ensureAdmin(actorRole: Role) {
    if (actorRole !== Role.ADMIN) {
      throw new ForbiddenError(
        "Only Administrators can view platform analytics and reports."
      );
    }
  }

  return {
    async getDashboardStats(actorRole: Role) {
      ensureAdmin(actorRole);
      return repo.getDashboardStats(nowProvider());
    },

    async getReport(
      actorRole: Role,
      type: AdminAnalyticsReportType,
      filters: AdminAnalyticsFilters
    ) {
      ensureAdmin(actorRole);

      switch (type) {
        case "users":
          return repo.getUsersAnalytics(filters);
        case "learning":
          return repo.getLearningAnalytics(filters);
        case "quizzes":
          return repo.getQuizzesAnalytics(filters);
        case "practice":
          return repo.getPracticeAnalytics(filters);
        case "interviews":
          return repo.getInterviewsAnalytics(filters);
        case "projects":
          return repo.getProjectsAnalytics(filters);
        case "achievements":
          return repo.getAchievementsAnalytics(filters);
      }
    },
  };
}
