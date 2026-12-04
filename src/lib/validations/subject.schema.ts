import { z } from "zod";

export const SlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug must be at least 2 characters.")
  .max(100, "Slug must be at most 100 characters.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may only contain lowercase letters, numbers, and hyphens."
  );

export const HexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a 6-digit hex code like #10B981.");

export const ContentStatusSchema = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "PUBLISHED",
  "ARCHIVED",
]);

export const SubjectListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(["order", "title", "createdAt", "updatedAt"]).default("order"),
  order: z.enum(["asc", "desc"]).default("asc"),
  status: ContentStatusSchema.optional(),
});

const SubjectFields = {
  slug: SlugSchema,
  title: z.string().trim().min(2).max(120),
  shortTitle: z.string().trim().min(2).max(40),
  description: z.string().trim().min(10).max(1000),
  levelRange: z.string().trim().min(2).max(60),
  accentColor: HexColorSchema,
  bgTint: HexColorSchema,
  iconName: z.string().trim().min(2).max(40),
  outcomes: z.array(z.string().trim().min(2).max(300)).min(1).max(10),
  sortOrder: z.number().int().min(0).max(1000),
  status: ContentStatusSchema,
};

export const CreateSubjectSchema = z
  .object({
    ...SubjectFields,
    accentColor: SubjectFields.accentColor.default("#10B981"),
    bgTint: SubjectFields.bgTint.default("#ECFDF5"),
    iconName: SubjectFields.iconName.default("Compass"),
    sortOrder: SubjectFields.sortOrder.default(0),
    status: SubjectFields.status.optional(),
  })
  .strict();

export const UpdateSubjectSchema = z
  .object(SubjectFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });
