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

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteOrigin();
  const routes = [
    "",
    "/library",
    "/practice",
    "/interviews",
    "/projects",
    "/achievements",
  ];

  return routes.map((route, idx) => ({
    url: `${origin}${route}`,
    changeFrequency: idx === 0 ? "weekly" : "monthly",
    priority: idx === 0 ? 1.0 : 0.8,
  }));
}
