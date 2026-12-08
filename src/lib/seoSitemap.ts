import type { MetadataRoute } from "next";

type PublishedSitemapContent = {
  subjects: Array<{ slug: string; updatedAt: Date }>;
  lessons: Array<{
    slug: string;
    updatedAt: Date;
    subject: { slug: string };
  }>;
  projects: Array<{ slug: string; updatedAt: Date }>;
};

export function buildSitemapEntries(
  origin: string,
  content: PublishedSitemapContent
): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = [
    { url: origin, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/library`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/practice`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/interviews`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/projects`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/achievements`, changeFrequency: "monthly", priority: 0.6 },
  ];

  const subjectEntries: MetadataRoute.Sitemap = content.subjects.map((subject) => ({
    url: `${origin}/library/${encodeURIComponent(subject.slug)}`,
    lastModified: subject.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const lessonEntries: MetadataRoute.Sitemap = content.lessons.map((lesson) => ({
    url: `${origin}/library/${encodeURIComponent(lesson.subject.slug)}/${encodeURIComponent(lesson.slug)}`,
    lastModified: lesson.updatedAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const projectEntries: MetadataRoute.Sitemap = content.projects.map((project) => ({
    url: `${origin}/projects/${encodeURIComponent(project.slug)}`,
    lastModified: project.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...subjectEntries, ...lessonEntries, ...projectEntries];
}
