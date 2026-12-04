import { z } from "zod";
import { ContentStatusSchema, SlugSchema } from "./subject.schema";
import { DifficultyLevelSchema } from "./lesson.schema";

export const SafeExternalUrlSchema = z
  .string()
  .trim()
  .max(500, "URL must be at most 500 characters.")
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must be a valid http(s) link." }
  );

export const ProjectListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  domain: z.string().trim().max(80).optional(),
  level: DifficultyLevelSchema.optional(),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(["order", "title", "level"]).default("order"),
  order: z.enum(["asc", "desc"]).default("asc"),
});

export const UpdateProjectProgressSchema = z
  .object({
    completed: z.boolean().optional(),
    notes: z.string().trim().max(4000).nullable().optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one field (completed or notes) must be provided.",
  });

export const ToggleChecklistItemSchema = z
  .object({
    completed: z.boolean(),
  })
  .strict();

export const CreateProjectSubmissionSchema = z
  .object({
    githubUrl: SafeExternalUrlSchema.nullable().optional(),
    liveUrl: SafeExternalUrlSchema.nullable().optional(),
    notes: z.string().trim().max(4000).nullable().optional(),
  })
  .strict()
  .refine(
    (d) => Boolean(d.githubUrl || d.liveUrl || (d.notes && d.notes.trim().length > 0)),
    {
      message: "Provide at least a GitHub URL, live dashboard URL, or project notes.",
    }
  );

export const UpdateProjectSubmissionSchema = z
  .object({
    githubUrl: SafeExternalUrlSchema.nullable().optional(),
    liveUrl: SafeExternalUrlSchema.nullable().optional(),
    notes: z.string().trim().max(4000).nullable().optional(),
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one field must be provided for update.",
  });

const ChecklistItemInputSchema = z
  .object({
    section: z.enum(["CLEANING", "DASHBOARD", "PRESENTATION"]),
    label: z.string().trim().min(2).max(500),
    sortOrder: z.number().int().min(0).max(500).optional(),
  })
  .strict();

const AdminProjectFields = {
  slug: SlugSchema,
  title: z.string().trim().min(2).max(200),
  domain: z.string().trim().min(2).max(100),
  level: DifficultyLevelSchema,
  duration: z.string().trim().min(2).max(60),
  tools: z.array(z.string().trim().min(1).max(60)).min(1).max(20),
  businessProblem: z.string().trim().min(10).max(4000),
  objective: z.string().trim().min(10).max(4000),
  sampleCsvFilename: z.string().trim().min(3).max(120),
  sampleCsvContent: z.string().min(1).max(200000),
  cleaningSteps: z.array(z.string().trim().min(2).max(500)).min(1),
  analysisProcess: z.array(z.string().trim().min(2).max(500)).min(1),
  dashboardRequirements: z.array(z.string().trim().min(2).max(500)).min(1),
  expectedInsights: z.array(z.string().trim().min(2).max(500)).min(1),
  presentationTips: z.array(z.string().trim().min(2).max(500)).min(1),
  sortOrder: z.number().int().min(0).max(1000),
  status: ContentStatusSchema,
  checklistItems: z.array(ChecklistItemInputSchema).max(100),
};

export const CreateAdminProjectSchema = z
  .object({
    ...AdminProjectFields,
    sortOrder: AdminProjectFields.sortOrder.default(0),
    status: AdminProjectFields.status.optional(),
    checklistItems: AdminProjectFields.checklistItems.default([]),
  })
  .strict();

export const UpdateAdminProjectSchema = z
  .object(AdminProjectFields)
  .partial()
  .strict()
  .refine((d) => Object.keys(d).length > 0, {
    message: "At least one field must be provided for update.",
  });
