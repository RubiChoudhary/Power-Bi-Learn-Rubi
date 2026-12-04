import { NotFoundError } from "@/server/errors/AppError";
import type { UpdateProfileInput } from "@/lib/validations/profile.schema";
import type { LearnerRepository } from "@/repositories/learner.repository";
import type { LearnerProfileDto } from "@/types/learning";

export function createProfileService(deps: { repo: LearnerRepository }) {
  const { repo } = deps;

  return {
    async getProfile(userId: string): Promise<LearnerProfileDto> {
      const profile = await repo.getProfile(userId);
      if (!profile) {
        throw new NotFoundError("Learner profile not found.");
      }
      return profile;
    },

    async updateProfile(
      userId: string,
      input: UpdateProfileInput
    ): Promise<LearnerProfileDto> {
      const existing = await repo.getProfile(userId);
      if (!existing) {
        throw new NotFoundError("Learner profile not found.");
      }
      return repo.updateProfile(userId, input);
    },
  };
}
