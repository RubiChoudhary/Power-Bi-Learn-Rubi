import { z } from "zod";
import { ContentStatusSchema, SlugSchema } from "./subject.schema";

export const DifficultyLevelSchema = z.enum([
  "Beginner",
  "Intermediate",
  "Advanced",
]);

export const RealLifeExampleSchema = z.object({
  industry: z.string().trim().min(1).max(100),
  scenario: z.string().trim().min(5).max(2000),
});

export const VisualDiagramSchema = z.object({
  type: z.enum([
    "flow",
    "comparison",
    "table-transform",
    "schema",
    "chart-bars",
    "pyramid",
  ]),
  title: z.string().trim().min(1).max(200),
  caption: z.string().trim().min(1).max(500),
  items: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(120),
        detail: z.string().trim().min(1).max(400),
        highlight: z.boolean().optional(),
      })
    )
    .optional(),
  beforeTable: z
    .object({
      headers: z.array(z.string()),
      rows: z.array(z.array(z.string())),
    })
    .optional(),
  afterTable: z
    .object({
      headers: z.array(z.string()),
      rows: z.array(z.array(z.string())),
    })
    .optional(),
  bars: z
    .array(
      z.object({
        label: z.string(),
        value: z.number(),
        color: z.string().optional(),
      })
    )
    .optional(),
});

export const StepByStepItemSchema = z.object({
  stepTitle: z.string().trim().min(1).max(200),
  detail: z.string().trim().min(1).max(1000),
});

export const PracticalExampleSchema = z.object({
  title: z.string().trim().min(1).max(200),
  language: z.enum(["excel", "sql", "python", "dax", "powerbi", "concept"]),
  code: z.string().min(1).max(8000),
  inputPreview: z
    .object({
      headers: z.array(z.string()),
      rows: z.array(z.array(z.union([z.string(), z.number()]))),
    })
    .optional(),
  outputPreview: z
    .object({
      headers: z.array(z.string()),
      rows: z.array(z.array(z.union([z.string(), z.number()]))),
    })
    .optional(),
  explanation: z.string().trim().min(1).max(2000),
});

export const CommonMistakeSchema = z.object({
  mistake: z.string().trim().min(1).max(1000),
  fix: z.string().trim().min(1).max(1000),
});

export const PracticeExerciseSchema = z.object({
  prompt: z.string().trim().min(1).max(1500),
  hint: z.string().trim().min(1).max(1000),
  solution: z.string().trim().min(1).max(2000),
});

export const InteractiveActivitySchema = z.object({
  type: z.enum(["guess-result", "spot-mistake", "order-steps", "before-after"]),
  title: z.string().trim().min(1).max(200),
  prompt: z.string().trim().min(1).max(1500),
  codeOrScenario: z.string().optional(),
  options: z.array(z.string()).optional(),
  correctIndex: z.number().int().min(0).optional(),
  steps: z.array(z.string()).optional(),
  revealExplanation: z.string().trim().min(1).max(1500),
});

export const RelatedLessonLinkSchema = z.object({
  subjectId: SlugSchema,
  slug: SlugSchema,
  title: z.string().trim().min(1).max(200),
});

export const LessonListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  subject: SlugSchema.optional(),
  level: DifficultyLevelSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(20),
  sort: z
    .enum(["order", "title", "estimatedMinutes", "publishedAt", "updatedAt"])
    .default("order"),
  order: z.enum(["asc", "desc"]).default("asc"),
  status: ContentStatusSchema.optional(),
});

const LessonFields = {
  subjectId: z.string().trim().min(1),
  slug: SlugSchema,
  title: z.string().trim().min(2).max(160),
  level: DifficultyLevelSchema,
  estimatedMinutes: z.number().int().min(1).max(180),
  sortOrder: z.number().int().min(0).max(1000),
  simpleIntro: z.string().trim().min(10).max(2000),
  whyItMatters: z.string().trim().min(10).max(3000),
  realLifeExample: RealLifeExampleSchema,
  visual: VisualDiagramSchema,
  stepByStep: z.array(StepByStepItemSchema).min(1),
  practicalExample: PracticalExampleSchema,
  commonMistakes: z.array(CommonMistakeSchema).min(1),
  practiceExercise: PracticeExerciseSchema,
  interactiveActivity: InteractiveActivitySchema,
  keyTakeaways: z.array(z.string().trim().min(1).max(500)).min(1),
  relatedSlugs: z.array(RelatedLessonLinkSchema).nullable(),
  status: ContentStatusSchema,
};

export const CreateLessonSchema = z
  .object({
    ...LessonFields,
    sortOrder: LessonFields.sortOrder.default(0),
    relatedSlugs: LessonFields.relatedSlugs.optional(),
    status: LessonFields.status.optional(),
  })
  .strict();

export const UpdateLessonSchema = z
  .object(LessonFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

export const UpdateLessonSectionsSchema = z
  .object({
    simpleIntro: z.string().trim().min(10).max(2000).optional(),
    whyItMatters: z.string().trim().min(10).max(3000).optional(),
    realLifeExample: RealLifeExampleSchema.optional(),
    visual: VisualDiagramSchema.optional(),
    stepByStep: z.array(StepByStepItemSchema).min(1).optional(),
    practicalExample: PracticalExampleSchema.optional(),
    commonMistakes: z.array(CommonMistakeSchema).min(1).optional(),
    practiceExercise: PracticeExerciseSchema.optional(),
    interactiveActivity: InteractiveActivitySchema.optional(),
    keyTakeaways: z.array(z.string().trim().min(1).max(500)).min(1).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one section field must be provided.",
  });

export const SafeResourceUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(1000)
  .refine(
    (val) => {
      if (val.startsWith("/")) return !val.startsWith("//");
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Resource URL must be a safe relative path or http(s) URL." }
  );

const LessonResourceFields = {
  title: z.string().trim().min(2).max(160),
  resourceType: z.enum(["SVG", "PDF", "CSV", "LINK"]),
  url: SafeResourceUrlSchema,
  sortOrder: z.number().int().min(0).max(1000),
};

export const CreateLessonResourceSchema = z
  .object({
    ...LessonResourceFields,
    sortOrder: LessonResourceFields.sortOrder.default(0),
  })
  .strict();

export const UpdateLessonResourceSchema = z
  .object(LessonResourceFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });
