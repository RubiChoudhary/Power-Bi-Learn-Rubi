export interface EnvValidationResult {
  valid: boolean;
  warnings: string[];
  errors: string[];
  checks: {
    hasDatabaseUrl: boolean;
    hasValidDatabaseUrlFormat: boolean;
    hasAppUrl: boolean;
    hasValidAppUrlFormat: boolean;
    requireEmailVerification: boolean;
    hasResendApiKey: boolean;
    hasEmailFrom: boolean;
    nodeEnv: string;
    isProduction: boolean;
  };
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidPostgresUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === "postgresql:" || parsed.protocol === "postgres:") &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
}

/**
 * Validates server runtime configuration without exposing secret values,
 * raw URLs, or credentials in return payloads or logs.
 */
export function validateServerEnv(
  env: Record<string, string | undefined> = process.env
): EnvValidationResult {
  const nodeEnv = env.NODE_ENV || "development";
  const isProduction = nodeEnv === "production";
  const databaseUrl = env.DATABASE_URL?.trim() || "";
  const appUrl = env.APP_URL?.trim() || "";
  const requireEmailVerification = env.REQUIRE_EMAIL_VERIFICATION === "true";
  const resendApiKey = env.RESEND_API_KEY?.trim() || "";
  const emailFrom = env.EMAIL_FROM?.trim() || "";

  const errors: string[] = [];
  const warnings: string[] = [];

  const hasDatabaseUrl = databaseUrl.length > 0;
  const hasValidDatabaseUrlFormat =
    hasDatabaseUrl && isValidPostgresUrl(databaseUrl);

  if (!hasDatabaseUrl) {
    errors.push("DATABASE_URL is missing.");
  } else if (!hasValidDatabaseUrlFormat) {
    errors.push("DATABASE_URL must be a valid postgresql:// or postgres:// URL.");
  } else if (
    isProduction &&
    (databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1"))
  ) {
    warnings.push(
      "DATABASE_URL points to localhost/127.0.0.1 while NODE_ENV=production."
    );
  }

  const hasAppUrl = appUrl.length > 0;
  const hasValidAppUrlFormat = hasAppUrl && isValidHttpUrl(appUrl);

  if (!hasAppUrl) {
    if (isProduction && !env.VERCEL_URL) {
      warnings.push(
        "APP_URL is unset; set canonical https:// origin in production."
      );
    }
  } else if (!hasValidAppUrlFormat) {
    errors.push("APP_URL must be a valid http:// or https:// URL.");
  } else if (isProduction && appUrl.startsWith("http://") && !appUrl.includes("localhost")) {
    warnings.push("APP_URL uses http:// instead of https:// in production.");
  }

  const hasResendApiKey = resendApiKey.length > 0;
  const hasEmailFrom = emailFrom.length > 0;

  if (requireEmailVerification && (!hasResendApiKey || !hasEmailFrom)) {
    errors.push(
      "REQUIRE_EMAIL_VERIFICATION is enabled, but RESEND_API_KEY or EMAIL_FROM is missing."
    );
  } else if (hasResendApiKey !== hasEmailFrom) {
    warnings.push(
      "Both RESEND_API_KEY and EMAIL_FROM are required for transactional email delivery."
    );
  }

  if (env.ADMIN_EMAIL?.trim() || env.ADMIN_PASSWORD?.trim()) {
    warnings.push(
      "ADMIN_EMAIL/ADMIN_PASSWORD are set; remove bootstrap credentials once the initial Admin account exists."
    );
  }

  return {
    valid: errors.length === 0,
    warnings,
    errors,
    checks: {
      hasDatabaseUrl,
      hasValidDatabaseUrlFormat,
      hasAppUrl,
      hasValidAppUrlFormat,
      requireEmailVerification,
      hasResendApiKey,
      hasEmailFrom,
      nodeEnv,
      isProduction,
    },
  };
}
