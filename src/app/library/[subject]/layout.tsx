import type { ReactNode } from "react";
import { connection } from "next/server";
import { createSeoMetadata, readableRouteSlug } from "@/lib/seoMetadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  await connection();
  const { subject } = await params;
  const subjectTitle = readableRouteSlug(subject);

  return createSeoMetadata({
    title: `${subjectTitle} Data Analytics Lessons | Skill Bloom`,
    description: `Learn ${subjectTitle} through clear, practical lessons, examples, and exercises in the Skill Bloom learning library.`,
    canonical: `/library/${encodeURIComponent(subject)}`,
    keywords: [
      subjectTitle,
      `${subjectTitle} lessons`,
      "data analytics learning",
      "Power BI course",
    ],
  });
}

export default function SubjectLayout({ children }: { children: ReactNode }) {
  return children;
}
