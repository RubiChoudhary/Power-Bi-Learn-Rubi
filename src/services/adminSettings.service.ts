import { Role } from "@prisma/client";
import { ForbiddenError } from "@/server/errors/AppError";
import type { AdminRepository } from "@/repositories/admin.repository";
import type { PlatformSettingsDto } from "@/types/admin";

export function createAdminSettingsService(deps: { repo: AdminRepository }) {
  const { repo } = deps;

  function ensureAdmin(actorRole: Role) {
    if (actorRole !== Role.ADMIN) {
      throw new ForbiddenError(
        "Only Administrators can view or modify system settings."
      );
    }
  }

  return {
    async getSettings(actorRole: Role): Promise<PlatformSettingsDto> {
      ensureAdmin(actorRole);
      return repo.getPlatformSettings();
    },

    async updateSettings(input: {
      actorUserId: string;
      actorRole: Role;
      data: Partial<Omit<PlatformSettingsDto, "updatedAt">>;
      ipAddress?: string;
    }): Promise<PlatformSettingsDto> {
      ensureAdmin(input.actorRole);
      return repo.updatePlatformSettingsTx({
        actorUserId: input.actorUserId,
        data: input.data,
        ipAddress: input.ipAddress,
      });
    },
  };
}
