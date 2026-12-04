import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateServerEnv } from "@/server/config/env";

/**
 * Non-leaking health check endpoint for uptime probes & post-deployment checks.
 * Never returns environment secret values, database URLs, or stack traces.
 */
export async function GET() {
  const envReport = validateServerEnv();

  let databaseStatus: "ok" | "unconfigured" | "error" = envReport.checks
    .hasValidDatabaseUrlFormat
    ? "error"
    : "unconfigured";

  if (envReport.checks.hasValidDatabaseUrlFormat) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      databaseStatus = "ok";
    } catch {
      databaseStatus = "error";
    }
  }

  const healthy =
    envReport.checks.hasValidDatabaseUrlFormat && databaseStatus === "ok";

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      checks: {
        database: databaseStatus,
        emailConfigured:
          envReport.checks.hasResendApiKey && envReport.checks.hasEmailFrom,
        requireEmailVerification: envReport.checks.requireEmailVerification,
        envValid: envReport.valid,
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
