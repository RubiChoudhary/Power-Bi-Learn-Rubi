import { z } from "zod";
import { HexColorSchema, SlugSchema } from "./subject.schema";

export const AchievementRuleTypeSchema = z.enum([
  "COMPLETED_LESSONS",
  "PASSED_QUIZZES",
  "SOLVED_CHALLENGES",
  "COMPLETED_PROJECTS",
  "PRACTICED_INTERVIEWS",
  "SUBJECT_LESSONS_COMPLETED",
  "SUBJECT_COMPLETED",
  "STREAK_DAYS",
]);

export const NotificationTypeSchema = z.enum([
  "ACHIEVEMENT",
  "STREAK",
  "LESSON",
  "QUIZ",
  "PRACTICE",
  "PROJECT",
  "SYSTEM",
  "CONTENT",
]);

export const AchievementQuerySchema = z.object({
  category: z.string().trim().max(60).optional(),
  status: z.enum(["all", "unlocked", "locked"]).default("all"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(50),
});

export const AchievementSlugOrIdSchema = z
  .string()
  .trim()
  .min(1, "Achievement identifier is required.")
  .max(100, "Achievement identifier is too long.")
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid achievement identifier.");

const AdminAchievementFields = {
  slug: SlugSchema,
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(500),
  badgeColor: HexColorSchema,
  iconName: z
    .string()
    .trim()
    .min(1)
    .max(40)
    .regex(/^[a-z0-9-]+$/)
    .default("award"),
  category: z.string().trim().min(2).max(60).default("Milestones"),
  criteriaText: z.string().trim().min(3).max(200),
  ruleType: AchievementRuleTypeSchema,
  threshold: z.coerce.number().int().min(1).max(1000),
  subjectSlug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9,-]+$/, "Subject slug(s) must be comma-separated slugs.")
    .nullable()
    .optional(),
  points: z.coerce.number().int().min(0).max(1000).default(10),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(5000).default(0),
};

export const CreateAdminAchievementSchema = z
  .object(AdminAchievementFields)
  .strict()
  .superRefine((data, ctx) => {
    if (
      (data.ruleType === "SUBJECT_LESSONS_COMPLETED" ||
        data.ruleType === "SUBJECT_COMPLETED") &&
      !data.subjectSlug
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["subjectSlug"],
        message: "subjectSlug is required for subject-based achievement rules.",
      });
    }
  });

export const UpdateAdminAchievementSchema = z
  .object(AdminAchievementFields)
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one field must be provided for update.",
  });

export const NotificationsQuerySchema = z.object({
  unreadOnly: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .default(false),
  type: NotificationTypeSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const NotificationIdParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid notification identifier.");

export const MarkNotificationReadSchema = z
  .object({
    read: z.boolean().default(true),
  })
  .strict();

export const UpdateNotificationPreferencesSchema = z
  .object({
    emailAchievementAlerts: z.boolean().optional(),
    emailMilestoneAlerts: z.boolean().optional(),
    emailStreakReminders: z.boolean().optional(),
    emailWeeklyDigest: z.boolean().optional(),
    emailProductAnnouncements: z.boolean().optional(),
    inAppToasts: z.boolean().optional(),
    inAppAchievementAlerts: z.boolean().optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one notification preference must be provided.",
  });

export function sanitizeInternalNotificationLink(
  linkUrl: string | null | undefined
): string | null {
  if (!linkUrl) return null;
  const trimmed = linkUrl.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return null;
}
