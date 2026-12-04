import { z } from "zod";
import { ContentStatusSchema, SlugSchema } from "./subject.schema";
import { DifficultyLevelSchema } from "./lesson.schema";

export const PracticeTrackSchema = z.enum([
  "EXCEL",
  "SQL",
  "PYTHON",
  "STATISTICS",
  "POWER_BI",
  "DAX",
]);

export const PracticeEvaluationTypeSchema = z.enum([
  "EXACT_NORMALIZED",
  "MULTIPLE_CHOICE",
  "MANUAL_REVIEW",
]);

export const PracticeListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  track: PracticeTrackSchema.optional(),
  level: DifficultyLevelSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(["order", "title", "level", "createdAt"]).default("order"),
  order: z.enum(["asc", "desc"]).default("asc"),
});

export const SubmitPracticeSchema = z
  .object({
    answer: z
      .string()
      .trim()
      .min(1, "Please enter an answer before submitting.")
      .max(2000, "Submitted answer is too long."),
    usedHint: z.boolean().default(false),
  })
  .strict();

export const PracticeSubmissionHistoryQuerySchema = z.object({
  challengeId: z.string().trim().max(100).optional(),
  track: PracticeTrackSchema.optional(),
  isCorrect: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const AdminPracticeFields = {
  slug: SlugSchema,
  track: PracticeTrackSchema,
  level: DifficultyLevelSchema,
  title: z.string().trim().min(2).max(200),
  scenario: z.string().trim().min(5).max(3000),
  sampleTable: z
    .object({
      headers: z.array(z.string()),
      rows: z.array(z.array(z.union([z.string(), z.number()]))),
    })
    .nullable(),
  prompt: z.string().trim().min(2).max(1000),
  evaluationType: PracticeEvaluationTypeSchema,
  acceptedAnswers: z.array(z.string().trim().min(1).max(500)).min(1).max(30),
  placeholder: z.string().trim().min(1).max(300),
  hint: z.string().trim().min(1).max(1000),
  solutionCode: z.string().trim().min(1).max(4000),
  explanation: z.string().trim().min(2).max(2000),
  maxAttempts: z.number().int().min(1).max(100).nullable(),
  sortOrder: z.number().int().min(0).max(1000),
  status: ContentStatusSchema,
};

export const CreateAdminPracticeSchema = z
  .object({
    ...AdminPracticeFields,
    sampleTable: AdminPracticeFields.sampleTable.optional(),
    evaluationType: AdminPracticeFields.evaluationType.default("EXACT_NORMALIZED"),
    maxAttempts: AdminPracticeFields.maxAttempts.optional(),
    sortOrder: AdminPracticeFields.sortOrder.default(0),
    status: AdminPracticeFields.status.optional(),
  })
  .strict();

export const UpdateAdminPracticeSchema = z
  .object(AdminPracticeFields)
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one field must be provided for update.",
  });
