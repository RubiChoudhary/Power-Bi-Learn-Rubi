import { z } from "zod";
import { ContentStatusSchema, SlugSchema } from "./subject.schema";
import { DifficultyLevelSchema } from "./lesson.schema";

export const InterviewCategorySchema = z.enum([
  "Conceptual",
  "Scenario",
  "Technical",
  "Behavioral",
]);

export const InterviewAttemptModeSchema = z.enum([
  "LESSON_QUICK_CHECK",
  "MOCK_QUIZ",
]);

export const InterviewQuestionsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  subject: SlugSchema.optional(),
  difficulty: DifficultyLevelSchema.optional(),
  category: InterviewCategorySchema.optional(),
  status: z.enum(["all", "practiced", "unpracticed"]).default("all"),
  hasQuickCheck: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const ToggleInterviewPracticedSchema = z
  .object({
    practiced: z.boolean(),
  })
  .strict();

export const StartInterviewAttemptSchema = z
  .object({
    mode: InterviewAttemptModeSchema.default("MOCK_QUIZ"),
    subjectSlug: SlugSchema.optional(),
    difficulty: DifficultyLevelSchema.optional(),
    category: InterviewCategorySchema.optional(),
    lessonId: z.string().trim().max(100).optional(),
    questionIds: z.array(z.string().trim().min(1).max(100)).min(1).max(30).optional(),
    count: z.coerce.number().int().min(1).max(25).default(10),
  })
  .strict();

export const InterviewAnswerEntrySchema = z
  .object({
    questionId: z.string().trim().min(1).max(100),
    selectedOptionId: z.string().trim().min(1).max(100).nullable(),
  })
  .strict();

export const SaveMockResponsesSchema = z
  .object({
    responses: z.array(InterviewAnswerEntrySchema).min(1).max(50),
  })
  .strict();

export const SubmitInterviewAttemptSchema = z
  .object({
    answers: z.array(InterviewAnswerEntrySchema).min(1).max(50),
  })
  .strict();

export const InterviewHistoryQuerySchema = z.object({
  mode: InterviewAttemptModeSchema.optional(),
  category: InterviewCategorySchema.optional(),
  subject: SlugSchema.optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const AdminInterviewOptionSchema = z
  .object({
    label: z.string().trim().min(1).max(500),
    isCorrect: z.boolean(),
    sortOrder: z.number().int().min(0).max(20).optional(),
  })
  .strict();

const AdminInterviewBaseFields = {
  slug: SlugSchema,
  subjectId: z.string().trim().min(1),
  lessonId: z.string().trim().min(1),
  question: z.string().trim().min(5).max(1500),
  difficulty: DifficultyLevelSchema,
  category: InterviewCategorySchema,
  whatInterviewerLooksFor: z.string().trim().min(5).max(2000),
  sampleAnswer: z.string().trim().min(5).max(5000),
  keyPoints: z.array(z.string().trim().min(1).max(400)).min(1).max(15),
  followUpTip: z.string().trim().max(1500).nullable(),
  quickCheckPrompt: z.string().trim().max(1000).nullable(),
  quickCheckExplanation: z.string().trim().max(2000).nullable(),
  options: z.array(AdminInterviewOptionSchema).min(2).max(8),
  sortOrder: z.number().int().min(0).max(5000),
  status: ContentStatusSchema,
};

export const CreateAdminInterviewSchema = z
  .object({
    ...AdminInterviewBaseFields,
    followUpTip: AdminInterviewBaseFields.followUpTip.optional(),
    quickCheckPrompt: AdminInterviewBaseFields.quickCheckPrompt.optional(),
    quickCheckExplanation: AdminInterviewBaseFields.quickCheckExplanation.optional(),
    options: AdminInterviewBaseFields.options.optional(),
    sortOrder: AdminInterviewBaseFields.sortOrder.default(0),
    status: AdminInterviewBaseFields.status.optional(),
  })
  .strict();

export const UpdateAdminInterviewSchema = z
  .object(AdminInterviewBaseFields)
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one field must be provided for update.",
  });
