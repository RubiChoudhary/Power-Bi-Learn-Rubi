import type { ReactNode } from "react";
import { createSeoMetadata, readableRouteSlug } from "@/lib/seoMetadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const subjectTitle = readableRouteSlug(subject);

  return createSeoMetadata({
    title: `${subjectTitle} Data Analytics Lessons | Learn Rubi`,
    description: `Learn ${subjectTitle} through clear, practical lessons, examples, and exercises in the Learn Rubi learning library.`,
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
