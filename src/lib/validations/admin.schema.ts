import { z } from "zod";
import { ContentStatusSchema, SlugSchema } from "./subject.schema";
import { DifficultyLevelSchema } from "./lesson.schema";
import { NotificationTypeSchema } from "./engagement.schema";

export const UserIdParamSchema = z
  .string()
  .trim()
  .min(1, "User ID is required.")
  .max(100, "User ID is too long.")
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid user identifier.");

export const AdminUsersQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    role: z.enum(["LEARNER", "CONTENT_EDITOR", "ADMIN"]).optional(),
    status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
    verified: z
      .enum(["true", "false"])
      .transform((v) => v === "true")
      .optional(),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
    sort: z.enum(["createdAt", "name", "lastLoginAt"]).default("createdAt"),
    order: z.enum(["asc", "desc"]).default("desc"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .refine(
    (d) =>
      !d.from ||
      !d.to ||
      new Date(d.from).getTime() <= new Date(d.to).getTime(),
    { message: "from date must be earlier than or equal to to date." }
  );

export const AdminUpdateUserSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    bio: z.string().trim().max(500).nullable().optional(),
    targetRole: z.string().trim().max(80).nullable().optional(),
    experienceLevel: DifficultyLevelSchema.nullable().optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    role: z.enum(["LEARNER", "CONTENT_EDITOR", "ADMIN"]).optional(),
    status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one user field must be provided.",
  });

export const AdminUpdateUserStatusSchema = z
  .object({
    status: z.enum(["ACTIVE", "SUSPENDED"]),
  })
  .strict();

export const AdminUpdateUserRoleSchema = z
  .object({
    role: z.enum(["LEARNER", "CONTENT_EDITOR", "ADMIN"]),
  })
  .strict();

const MAX_ANALYTICS_WINDOW_MS = 366 * 24 * 60 * 60 * 1000;

export const AdminAnalyticsQuerySchema = z
  .object({
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
    subject: SlugSchema.optional(),
    difficulty: DifficultyLevelSchema.optional(),
    role: z.enum(["LEARNER", "CONTENT_EDITOR", "ADMIN"]).optional(),
    status: ContentStatusSchema.optional(),
    quizId: z.string().trim().max(100).optional(),
    projectId: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .superRefine((d, ctx) => {
    if (d.from && d.to) {
      const fromMs = new Date(d.from).getTime();
      const toMs = new Date(d.to).getTime();
      if (fromMs > toMs) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["from"],
          message: "Start date must be before end date.",
        });
      } else if (toMs - fromMs > MAX_ANALYTICS_WINDOW_MS) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["to"],
          message: "Date range cannot exceed 366 days.",
        });
      }
    }
  });

export const AdminAuditLogsQuerySchema = z
  .object({
    action: z.string().trim().max(80).optional(),
    entityType: z.string().trim().max(60).optional(),
    entityId: z.string().trim().max(100).optional(),
    actorUserId: z.string().trim().max(100).optional(),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .refine(
    (d) =>
      !d.from ||
      !d.to ||
      new Date(d.from).getTime() <= new Date(d.to).getTime(),
    { message: "from date must be earlier than or equal to to date." }
  );

export const AdminNotificationsQuerySchema = z.object({
  type: NotificationTypeSchema.optional(),
  unreadOnly: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .default(false),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const AdminEmailDeliveriesQuerySchema = z.object({
  status: z.enum(["PENDING", "SENT", "FAILED", "SKIPPED"]).optional(),
  templateKey: z.string().trim().max(60).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const CreateAdminAnnouncementSchema = z
  .object({
    announcementKey: z
      .string()
      .trim()
      .min(3)
      .max(80)
      .regex(/^[a-zA-Z0-9_-]+$/, "Invalid announcement key.")
      .optional(),
    title: z.string().trim().min(3).max(120),
    body: z.string().trim().min(5).max(1000),
    type: z.enum(["SYSTEM", "CONTENT"]).default("SYSTEM"),
    audience: z
      .enum(["ALL", "LEARNERS", "EDITORS", "VERIFIED_ONLY"])
      .default("ALL"),
    linkUrl: z
      .string()
      .trim()
      .max(200)
      .refine((v) => v === "" || (v.startsWith("/") && !v.startsWith("//")), {
        message: "Link URL must be an internal relative path starting with /.",
      })
      .nullable()
      .optional(),
    sendEmail: z.boolean().default(false),
    confirmed: z.literal(true, {
      error: "Explicit confirmation is required before publishing an announcement.",
    }),
  })
  .strict();

export const UpdateSystemSettingsSchema = z
  .object({
    platformName: z.string().trim().min(2).max(80).optional(),
    platformDescription: z.string().trim().min(5).max(300).optional(),
    supportEmail: z.string().trim().email().max(254).optional(),
    maintenanceMode: z.boolean().optional(),
    publicRegistrationEnabled: z.boolean().optional(),
    defaultDailyGoalMinutes: z.coerce.number().int().min(5).max(240).optional(),
    defaultQuizPassPct: z.coerce.number().int().min(30).max(100).optional(),
    defaultInAppToasts: z.boolean().optional(),
    defaultEmailAchievementAlerts: z.boolean().optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one platform setting must be provided.",
  });
