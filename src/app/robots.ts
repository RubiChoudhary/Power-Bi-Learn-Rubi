import type { MetadataRoute } from "next";
import { getSiteOrigin } from "@/lib/siteUrl";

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
