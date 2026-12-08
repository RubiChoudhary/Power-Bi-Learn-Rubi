const LOCAL_SITE_ORIGIN = "http://localhost:3000";

export function getSiteOrigin(): string {
  const rawOrigin =
    process.env.APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : LOCAL_SITE_ORIGIN);

  try {
    return new URL(rawOrigin).origin;
  } catch {
    return LOCAL_SITE_ORIGIN;
  }
}
