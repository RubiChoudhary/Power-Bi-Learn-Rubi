import "server-only";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CURRICULUM_CACHE_TAG } from "@/server/services/defaultCurriculumServices";
import { createPrismaQuizRepository } from "@/repositories/quiz.repository";
import { createPrismaPracticeRepository } from "@/repositories/practice.repository";
import { createQuizService } from "@/services/quiz.service";
import { createPracticeService } from "@/services/practice.service";
import { profileService } from "@/server/services/defaultLearnerServices";
import { emitLearningEvent } from "@/server/services/defaultEngagementServices";

function invalidateAssessmentCache() {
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

const quizRepo = createPrismaQuizRepository(prisma);
const practiceRepo = createPrismaPracticeRepository(prisma);

export const quizService = createQuizService({
  repo: quizRepo,
  getUserTimezone,
  onMutate: invalidateAssessmentCache,
  onLearningEvent: emitLearningEvent,
});

export const practiceService = createPracticeService({
  repo: practiceRepo,
  getUserTimezone,
  onMutate: invalidateAssessmentCache,
  onLearningEvent: emitLearningEvent,
});
