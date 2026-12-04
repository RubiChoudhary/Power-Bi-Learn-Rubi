import { z } from "zod";
import { DifficultyLevelSchema } from "./lesson.schema";

export function isValidIanaTimezone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const SafeAvatarUrlSchema = z
  .string()
  .trim()
  .max(500, "Avatar URL is too long.")
  .refine(
    (val) => {
      if (val === "") return true;
      if (val.startsWith("/")) return !val.startsWith("//");
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Avatar URL must be a relative / path or valid http(s) URL." }
  );

export const TimezoneSchema = z
  .string()
  .trim()
  .min(1, "Timezone is required.")
  .max(64, "Timezone identifier is too long.")
  .refine(isValidIanaTimezone, {
    message: "Invalid IANA timezone identifier (e.g. UTC, Asia/Kolkata, America/New_York).",
  });

export const UpdateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(80, "Full name must be at most 80 characters.")
      .optional(),
    bio: z
      .string()
      .trim()
      .max(500, "Bio must be under 500 characters.")
      .nullable()
      .optional(),
    targetRole: z
      .string()
      .trim()
      .max(80, "Target role must be under 80 characters.")
      .nullable()
      .optional(),
    experienceLevel: DifficultyLevelSchema.nullable().optional(),
    avatarUrl: SafeAvatarUrlSchema.nullable().optional(),
    timezone: TimezoneSchema.optional(),
    dailyGoalMinutes: z.number().int().min(5).max(240).optional(),
    preferredSqlDialect: z.string().trim().max(40).nullable().optional(),
    preferredTrack: z.string().trim().max(40).nullable().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one profile field must be provided for update.",
  });

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
