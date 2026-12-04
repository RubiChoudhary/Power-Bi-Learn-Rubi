import "server-only";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CURRICULUM_CACHE_TAG } from "@/server/services/defaultCurriculumServices";
import { profileService } from "@/server/services/defaultLearnerServices";
import { createPrismaInterviewRepository } from "@/repositories/interview.repository";
import { createInterviewService } from "@/services/interview.service";
import { createPrismaProjectRepository } from "@/repositories/project.repository";
import { createProjectService } from "@/services/project.service";
import { emitLearningEvent } from "@/server/services/defaultEngagementServices";

function invalidateCareerCache() {
  try {
    revalidateTag(CURRICULUM_CACHE_TAG, { expire: 0 });
  } catch {
    // Ignore outside Next.js request context
  }
}

async function getUserTimezone(userId: string): Promise<string> {
  try {
    const profile = await profileService.getProfile(userId);
    return profile.profile.timezone || "UTC";
  } catch {
    return "UTC";
  }
}

const interviewRepo = createPrismaInterviewRepository(prisma);
const projectRepo = createPrismaProjectRepository(prisma);

export const interviewService = createInterviewService({
  repo: interviewRepo,
  getUserTimezone,
  onMutate: invalidateCareerCache,
  onLearningEvent: emitLearningEvent,
});

export const projectService = createProjectService({
  repo: projectRepo,
  getUserTimezone,
  onMutate: invalidateCareerCache,
  onLearningEvent: emitLearningEvent,
});
