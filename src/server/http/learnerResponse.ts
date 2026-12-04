import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/server/errors/AppError";
import type { PaginationMeta } from "@/types/curriculum";

export function learnerSuccess<T>(
  data: T,
  options?: {
    message?: string;
    meta?: PaginationMeta;
    status?: number;
  }
) {
  return NextResponse.json(
    {
      success: true as const,
      ...(options?.message ? { message: options.message } : {}),
      data,
      ...(options?.meta ? { meta: options.meta } : {}),
    },
    { status: options?.status ?? 200 }
  );
}

export function learnerError(err: unknown, fallbackMessage = "Request failed") {
  if (err && typeof err === "object" && "digest" in err) {
    throw err;
  }

  if (err instanceof AppError) {
    return NextResponse.json(
      {
        success: false as const,
        message: err.message,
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
        message: "Please check the highlighted fields.",
        error: {
          code: "VALIDATION_ERROR",
          message: "Please check the highlighted fields.",
          details: fieldErrors,
        },
      },
      { status: 400 }
    );
  }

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
          message: "Record already exists.",
          error: {
            code: "CONFLICT",
            message: "Record already exists.",
          },
        },
        { status: 409 }
      );
    }
    if (prismaCode === "P2025") {
      return NextResponse.json(
        {
          success: false as const,
          message: "Requested resource was not found.",
          error: {
            code: "NOT_FOUND",
            message: "Requested resource was not found.",
          },
        },
        { status: 404 }
      );
    }
  }

  const msg = err instanceof Error ? err.message : "";
  if (msg.includes("DATABASE_URL is not set")) {
    return NextResponse.json(
      {
        success: false as const,
        message: "Database is not configured on this environment yet.",
        error: {
          code: "DATABASE_NOT_CONFIGURED",
          message: "Database is not configured on this environment yet.",
        },
      },
      { status: 503 }
    );
  }

  console.error("[LearnerAPI] Unexpected error:", err);
  return NextResponse.json(
    {
      success: false as const,
      message: fallbackMessage,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: fallbackMessage,
      },
    },
    { status: 500 }
  );
}
