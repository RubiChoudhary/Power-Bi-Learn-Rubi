import { z } from "zod";

export const PasswordPolicySchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(128, "Password must be at most 128 characters.")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
  .regex(/[0-9]/, "Password must contain at least one number.")
  .regex(
    /[^A-Za-z0-9]/,
    "Password must contain at least one special character."
  );

export const EmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please enter a valid email address.")
  .max(254, "Email address is too long.");

export const RegisterSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(80, "Full name must be at most 80 characters."),
    email: EmailSchema,
    password: PasswordPolicySchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
    acceptTerms: z.literal(true, {
      error: "You must accept the Terms of Service to register.",
    }),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const LoginSchema = z
  .object({
    email: EmailSchema,
    password: z.string().min(1, "Password is required.").max(128),
  })
  .strict();

export const VerifyEmailSchema = z
  .object({
    token: z.string().trim().min(16, "Verification token is invalid."),
  })
  .strict();

export const ResendVerificationSchema = z
  .object({
    email: EmailSchema,
  })
  .strict();

export const ForgotPasswordSchema = z
  .object({
    email: EmailSchema,
  })
  .strict();

export const ResetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, "Reset token is invalid."),
    newPassword: PasswordPolicySchema,
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .strict()
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: PasswordPolicySchema,
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .strict()
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ["newPassword"],
    message: "New password must differ from your current password.",
  });

export const UpdateMeSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(80, "Full name must be at most 80 characters.")
      .optional(),
    bio: z.string().trim().max(500, "Bio must be under 500 characters.").optional(),
    targetRole: z.string().trim().max(80).optional(),
    experienceLevel: z
      .enum(["Beginner", "Intermediate", "Advanced"])
      .nullable()
      .optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    dailyGoalMinutes: z.number().int().min(5).max(240).optional(),
    preferredSqlDialect: z.string().trim().max(40).nullable().optional(),
    preferredTrack: z.string().trim().max(40).nullable().optional(),
  })
  .strict();

export const AdminUpdateUserSchema = z
  .object({
    role: z.enum(["LEARNER", "CONTENT_EDITOR", "ADMIN"]).optional(),
    status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
  })
  .strict()
  .refine((d) => d.role !== undefined || d.status !== undefined, {
    message: "At least one of role or status must be provided.",
  });
