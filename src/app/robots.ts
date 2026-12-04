import type { MetadataRoute } from "next";

function getSiteOrigin(): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/library",
          "/practice",
          "/interviews",
          "/projects",
          "/achievements",
        ],
        disallow: [
          "/api/",
          "/admin",
          "/editor",
          "/profile",
          "/login",
          "/register",
          "/forgot-password",
          "/reset-password",
          "/verify-email",
          "/unauthorized",
        ],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
