import { RateLimitedError } from "@/server/errors/AppError";

export interface RateLimitStore {
  increment(
    key: string,
    windowMs: number
  ): Promise<{ count: number; resetAt: Date }>;
}

export interface RateLimitOptions {
  key: string;
  limit: number;
  windowMs: number;
}

/**
 * Serverless-safe rate limit evaluator using an injected store (PostgreSQL in production,
 * in-memory store in unit tests).
 */
export async function checkRateLimit(
  store: RateLimitStore,
  options: RateLimitOptions
): Promise<{ remaining: number; resetAt: Date }> {
  const { count, resetAt } = await store.increment(
    options.key,
    options.windowMs
  );
  if (count > options.limit) {
    throw new RateLimitedError();
  }
  return {
    remaining: Math.max(0, options.limit - count),
    resetAt,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}
