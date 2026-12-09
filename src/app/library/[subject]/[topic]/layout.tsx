import type { ReactNode } from "react";
import { connection } from "next/server";
import { createSeoMetadata, readableRouteSlug } from "@/lib/seoMetadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>;
}) {
  await connection();
  const { subject, topic } = await params;
  const subjectTitle = readableRouteSlug(subject);
  const topicTitle = readableRouteSlug(topic);

  return createSeoMetadata({
    title: `${topicTitle}: ${subjectTitle} Lesson | Skill Bloom`,
    description: `Understand ${topicTitle} with practical examples and guided activities in this ${subjectTitle} lesson.`,
    canonical: `/library/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}`,
    keywords: [
      topicTitle,
      subjectTitle,
      `${topicTitle} lesson`,
      "data analytics",
    ],
  });
}

export default function TopicLayout({ children }: { children: ReactNode }) {
  return children;
}
