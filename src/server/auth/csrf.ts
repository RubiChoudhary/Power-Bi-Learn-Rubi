import { ForbiddenError } from "@/server/errors/AppError";

/**
 * Verifies same-origin for cookie-authenticated state-changing requests (CSRF defense-in-depth
 * alongside SameSite=Lax session cookies).
 */
export function assertSameOrigin(request: Request): void {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return;
  }

  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    return;
  }

  const allowedOrigins = new Set<string>();
  const host = request.headers.get("host");
  if (host) {
    const proto =
      request.headers.get("x-forwarded-proto") ||
      (host.startsWith("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https");
    allowedOrigins.add(`${proto}://${host}`);
    allowedOrigins.add(`http://${host}`);
    allowedOrigins.add(`https://${host}`);
  }

  if (process.env.APP_URL) {
    try {
      allowedOrigins.add(new URL(process.env.APP_URL).origin);
    } catch {
      // Ignore invalid APP_URL
    }
  }

  for (const vercelHost of [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    if (vercelHost && vercelHost.trim().length > 0) {
      const normalized = vercelHost.startsWith("http")
        ? vercelHost
        : `https://${vercelHost.trim()}`;
      try {
        allowedOrigins.add(new URL(normalized).origin);
      } catch {
        // Ignore malformed host override
      }
    }
  }

  let requestOrigin: string;
  try {
    requestOrigin = new URL(originHeader).origin;
  } catch {
    throw new ForbiddenError("Invalid request origin.", "CSRF_INVALID_ORIGIN");
  }

  if (!allowedOrigins.has(requestOrigin)) {
    throw new ForbiddenError(
      "Cross-origin state-changing request rejected.",
      "CSRF_ORIGIN_MISMATCH"
    );
  }
}
