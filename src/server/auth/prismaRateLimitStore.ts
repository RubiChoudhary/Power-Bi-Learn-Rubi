import "server-only";
import { prisma } from "@/lib/prisma";
import type { RateLimitStore } from "./rateLimit";

export const prismaRateLimitStore: RateLimitStore = {
  async increment(key: string, windowMs: number) {
    const now = new Date();
    const nextReset = new Date(now.getTime() + windowMs);

    return prisma.$transaction(async (tx) => {
      const existing = await tx.rateLimitBucket.findUnique({ where: { key } });

      if (!existing || existing.resetAt <= now) {
        const created = await tx.rateLimitBucket.upsert({
          where: { key },
          update: { count: 1, resetAt: nextReset },
          create: { key, count: 1, resetAt: nextReset },
        });
        return { count: created.count, resetAt: created.resetAt };
      }

      const updated = await tx.rateLimitBucket.update({
        where: { key },
        data: { count: { increment: 1 } },
      });
      return { count: updated.count, resetAt: updated.resetAt };
    });
  },
};
