import { z } from "zod";

export const VALID_SECTION_KEYS = [
  "intro",
  "why",
  "scenario",
  "visual",
  "steps",
  "example",
  "mistakes",
  "activity",
  "practice",
  "quiz",
  "interview",
  "takeaways",
] as const;

export const SectionKeySchema = z.enum(VALID_SECTION_KEYS);

export const LessonIdParamSchema = z
  .string()
  .trim()
  .min(1, "Lesson ID is required.")
  .max(100, "Invalid Lesson ID.");

export const StartLessonProgressSchema = z
  .object({
    readingProgressPct: z.number().int().min(0).max(100).optional(),
    lastSectionKey: SectionKeySchema.optional(),
  })
  .strict();

export const UpdateLessonProgressSchema = z
  .object({
    completed: z.boolean().optional(),
    readingProgressPct: z.number().int().min(0).max(100).optional(),
    lastSectionKey: SectionKeySchema.optional(),
    activeHeartbeat: z.boolean().optional(),
    clientUpdatedAt: z.string().datetime().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one progress field must be provided.",
  });

export const CreateBookmarkSchema = z
  .object({
    lessonId: LessonIdParamSchema,
  })
  .strict();

export const ActivityTypeSchema = z.enum([
  "LESSON_STARTED",
  "LESSON_RESUMED",
  "LESSON_COMPLETED",
  "BOOKMARK_ADDED",
  "BOOKMARK_REMOVED",
  "QUIZ_SUBMITTED",
  "PRACTICE_SUBMITTED",
  "INTERVIEW_PRACTICED",
  "INTERVIEW_SUBMITTED",
  "PROJECT_COMPLETED",
  "PROJECT_SUBMITTED",
]);

export const ActivityQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(["asc", "desc"]).default("desc"),
  type: ActivityTypeSchema.optional(),
});

export const LessonKeySchema = z
  .string()
  .trim()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Lesson key must follow 'subject-slug/lesson-slug' format."
  );

export const MigrateLocalProgressSchema = z
  .object({
    completedLessons: z.array(z.string().trim().max(200)).max(500).default([]),
    inProgressLessons: z.array(z.string().trim().max(200)).max(500).default([]),
    savedLessons: z.array(z.string().trim().max(200)).max(500).default([]),
    recentLessons: z
      .array(
        z.object({
          key: z.string().trim().max(200),
          visitedAt: z.string().datetime().optional(),
        })
      )
      .max(100)
      .default([]),
    lastVisitedKey: z.string().trim().max(200).nullable().optional(),
  })
  .strict();
