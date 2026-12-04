import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/server/errors/AppError";
import type { PaginationMeta } from "@/types/curriculum";

export function curriculumSuccess<T>(
  data: T,
  meta?: PaginationMeta,
  status = 200
) {
  return NextResponse.json(
    {
      success: true as const,
      data,
      ...(meta ? { meta } : {}),
    },
    { status }
  );
}

export function curriculumError(err: unknown) {
  // Rethrow Next.js internal control-flow / prerender bailout errors
  if (err && typeof err === "object" && "digest" in err) {
    throw err;
  }

  if (err instanceof AppError) {
    return NextResponse.json(
      {
        success: false as const,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        },
      },
      { status: err.statusCode }
    );
  }

  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join(".") || "_root";
      fieldErrors[key] = fieldErrors[key] || [];
      fieldErrors[key].push(issue.message);
    }
    return NextResponse.json(
      {
        success: false as const,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request data.",
          details: fieldErrors,
        },
      },
      { status: 400 }
    );
  }

  // Handle Prisma unique constraint / foreign key errors safely without exposing internals
  if (
    err &&
    typeof err === "object" &&
    "code" in err &&
    typeof (err as { code: unknown }).code === "string"
  ) {
    const prismaCode = (err as { code: string }).code;
    if (prismaCode === "P2002") {
      return NextResponse.json(
        {
          success: false as const,
          error: {
            code: "CONFLICT",
            message: "A record with this unique identifier or slug already exists.",
          },
        },
        { status: 409 }
      );
    }
    if (prismaCode === "P2025") {
      return NextResponse.json(
        {
          success: false as const,
          error: {
            code: "NOT_FOUND",
            message: "Requested resource was not found.",
          },
        },
        { status: 404 }
      );
    }
  }

  const msg = err instanceof Error ? err.message : "Unknown internal error";
  if (msg.includes("DATABASE_URL is not set")) {
    return NextResponse.json(
      {
        success: false as const,
        error: {
          code: "DATABASE_NOT_CONFIGURED",
          message:
            "Curriculum database is not configured. Set DATABASE_URL in .env and run migrations and seed.",
        },
      },
      { status: 503 }
    );
  }

  console.error("[CURRICULUM_API_ERROR]", msg);
  return NextResponse.json(
    {
      success: false as const,
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred. Please try again later.",
      },
    },
    { status: 500 }
  );
}
