import type { ReactNode } from "react";
import { connection } from "next/server";
import { createSeoMetadata, readableRouteSlug } from "@/lib/seoMetadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const projectTitle = readableRouteSlug(slug);

  return createSeoMetadata({
    title: `${projectTitle} Analytics Project | Skill Bloom`,
    description: `Explore the ${projectTitle} data analytics project, including its business problem, analysis workflow, key metrics, and presentation guidance.`,
    canonical: `/projects/${encodeURIComponent(slug)}`,
    keywords: [
      projectTitle,
      "data analytics project",
      "analytics portfolio project",
      "Power BI project",
    ],
  });
}

export default function ProjectLayout({ children }: { children: ReactNode }) {
  return children;
}
