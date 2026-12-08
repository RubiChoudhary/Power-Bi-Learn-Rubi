import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildSitemapEntries } from "@/lib/seoSitemap";
import { getSiteOrigin } from "@/lib/siteUrl";

async function getPublishedContent() {
  "use cache";
  cacheLife("minutes");

  const [subjects, lessons, projects] = await Promise.all([
    prisma.subject.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
    prisma.lesson.findMany({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        subject: { is: { status: "PUBLISHED" } },
      },
      select: {
        slug: true,
        updatedAt: true,
        subject: { select: { slug: true } },
      },
    }),
    prisma.project.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  return { subjects, lessons, projects };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  return buildSitemapEntries(getSiteOrigin(), await getPublishedContent());
}
