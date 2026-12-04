import { z } from "zod";
import { ContentStatusSchema, SlugSchema } from "./subject.schema";

export const QuizListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  subject: SlugSchema.optional(),
  lessonId: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(["order", "title", "createdAt"]).default("order"),
  order: z.enum(["asc", "desc"]).default("asc"),
});

export const StartQuizAttemptSchema = z
  .object({
    retryIncorrectFromAttemptId: z.string().trim().min(1).max(100).optional(),
    forceNew: z.boolean().optional(),
  })
  .strict();

export const SubmitQuizAnswerItemSchema = z
  .object({
    questionId: z.string().trim().min(1, "Question ID is required.").max(100),
    selectedOptionId: z
      .string()
      .trim()
      .min(1, "Selected option ID cannot be empty.")
      .max(100)
      .nullable(),
  })
  .strict();

export const SubmitQuizAttemptSchema = z
  .object({
    answers: z
      .array(SubmitQuizAnswerItemSchema)
      .min(1, "At least one answer entry must be submitted.")
      .max(100),
  })
  .strict();

export const QuizAttemptHistoryQuerySchema = z.object({
  quizId: z.string().trim().max(100).optional(),
  subject: SlugSchema.optional(),
  passed: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const AdminQuizOptionInputSchema = z
  .object({
    label: z.string().trim().min(1).max(500),
    isCorrect: z.boolean(),
    sortOrder: z.number().int().min(0).max(50).optional(),
  })
  .strict();

const AdminQuizQuestionInputSchema = z
  .object({
    sourceId: z.string().trim().min(1).max(100),
    prompt: z.string().trim().min(3).max(2000),
    explanation: z.string().trim().min(3).max(2000),
    points: z.number().int().min(1).max(100).default(1),
    sortOrder: z.number().int().min(0).max(200).optional(),
    options: z.array(AdminQuizOptionInputSchema).min(2).max(10),
  })
  .strict()
  .refine((q) => q.options.some((o) => o.isCorrect), {
    message: "Each quiz question must have at least one correct option.",
  });

const AdminQuizBaseFields = {
  lessonId: z.string().trim().min(1).max(100),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(1000).nullable(),
  instructions: z.string().trim().max(2000).nullable(),
  passingScorePct: z.number().int().min(1).max(100),
  maxAttempts: z.number().int().min(1).max(100).nullable(),
  timeLimitSeconds: z.number().int().min(30).max(14400).nullable(),
  status: ContentStatusSchema,
  questions: z.array(AdminQuizQuestionInputSchema).min(1).max(100),
};

export const CreateAdminQuizSchema = z
  .object({
    ...AdminQuizBaseFields,
    description: AdminQuizBaseFields.description.optional(),
    instructions: AdminQuizBaseFields.instructions.optional(),
    passingScorePct: AdminQuizBaseFields.passingScorePct.default(60),
    maxAttempts: AdminQuizBaseFields.maxAttempts.optional(),
    timeLimitSeconds: AdminQuizBaseFields.timeLimitSeconds.optional(),
    status: AdminQuizBaseFields.status.optional(),
  })
  .strict();

export const UpdateAdminQuizSchema = z
  .object({
    title: AdminQuizBaseFields.title.optional(),
    description: AdminQuizBaseFields.description.optional(),
    instructions: AdminQuizBaseFields.instructions.optional(),
    passingScorePct: AdminQuizBaseFields.passingScorePct.optional(),
    maxAttempts: AdminQuizBaseFields.maxAttempts.optional(),
    timeLimitSeconds: AdminQuizBaseFields.timeLimitSeconds.optional(),
    status: AdminQuizBaseFields.status.optional(),
    questions: AdminQuizBaseFields.questions.optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one quiz field must be provided for update.",
  });
