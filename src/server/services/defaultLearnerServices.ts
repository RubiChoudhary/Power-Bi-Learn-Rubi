import "server-only";
import { prisma } from "@/lib/prisma";
import { createPrismaLearnerRepository } from "@/repositories/learner.repository";
import { createProfileService } from "@/services/profile.service";
import { createProgressService } from "@/services/progress.service";
import { createBookmarkService } from "@/services/bookmark.service";
import { createActivityService } from "@/services/activity.service";
import { createDashboardService } from "@/services/dashboard.service";
import { emitLearningEvent } from "@/server/services/defaultEngagementServices";
import { getCachedCurriculumForStats } from "@/server/cache/curriculumCache";

const learnerRepo = createPrismaLearnerRepository(prisma);

export const profileService = createProfileService({ repo: learnerRepo });
export const progressService = createProgressService({
  repo: learnerRepo,
  onLearningEvent: emitLearningEvent,
});
export const bookmarkService = createBookmarkService({ repo: learnerRepo });
export const activityService = createActivityService({ repo: learnerRepo });
export const dashboardService = createDashboardService({
  repo: learnerRepo,
  getCurriculumForStats: getCachedCurriculumForStats,
});
