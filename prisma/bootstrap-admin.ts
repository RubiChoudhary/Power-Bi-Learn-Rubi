import bcrypt from "bcryptjs";
import { AccountStatus, PrismaClient, Role } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();

const BootstrapEnvSchema = z.object({
  ADMIN_EMAIL: z.string().trim().email("ADMIN_EMAIL must be a valid email."),
  ADMIN_PASSWORD: z
    .string()
    .min(12, "ADMIN_PASSWORD must be at least 12 characters.")
    .regex(/[A-Z]/, "ADMIN_PASSWORD must include an uppercase letter.")
    .regex(/[a-z]/, "ADMIN_PASSWORD must include a lowercase letter.")
    .regex(/[0-9]/, "ADMIN_PASSWORD must include a number.")
    .regex(/[^A-Za-z0-9]/, "ADMIN_PASSWORD must include a special character."),
  ADMIN_NAME: z.string().trim().min(2).max(80).default("Skill Bloom Admin"),
});

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set.");
  }

  const parsed = BootstrapEnvSchema.safeParse({
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    ADMIN_NAME: process.env.ADMIN_NAME || "Skill Bloom Admin",
  });

  if (!parsed.success) {
    throw new Error(
      `Invalid bootstrap environment variables: ${parsed.error.issues
        .map((i) => i.message)
        .join("; ")}`
    );
  }

  const email = parsed.data.ADMIN_EMAIL.toLowerCase();
  const passwordHash = await bcrypt.hash(parsed.data.ADMIN_PASSWORD, 12);
  const now = new Date();

  const existing = await prisma.user.findUnique({ where: { email } });

  const admin = await prisma.$transaction(async (tx) => {
    const user = existing
      ? await tx.user.update({
          where: { id: existing.id },
          data: {
            name: parsed.data.ADMIN_NAME,
            passwordHash,
            role: Role.ADMIN,
            status: AccountStatus.ACTIVE,
            emailVerifiedAt: existing.emailVerifiedAt ?? now,
            deletedAt: null,
          },
        })
      : await tx.user.create({
          data: {
            email,
            name: parsed.data.ADMIN_NAME,
            passwordHash,
            role: Role.ADMIN,
            status: AccountStatus.ACTIVE,
            emailVerifiedAt: now,
            acceptedTermsAt: now,
            profile: { create: { timezone: "UTC" } },
            preference: { create: {} },
            streak: { create: {} },
          },
        });

    await tx.auditLog.create({
      data: {
        actorUserId: user.id,
        action: existing ? "ADMIN_UPDATED_VIA_BOOTSTRAP" : "ADMIN_BOOTSTRAPPED",
        entityType: "User",
        entityId: user.id,
        metadata: { email: user.email, role: Role.ADMIN },
      },
    });

    return user;
  });

  console.log(
    `Admin account ready: id=${admin.id}, email=${admin.email}, role=${admin.role}`
  );
}

main()
  .catch((err) => {
    console.error("Admin bootstrap failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
