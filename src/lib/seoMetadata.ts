import type { Metadata } from "next";

type SeoMetadataInput = {
  title: string;
  description: string;
  canonical: string;
  keywords: string[];
};

export function createSeoMetadata({
  title,
  description,
  canonical,
  keywords,
}: SeoMetadataInput): Metadata {
  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
    },
  };
}

const ACRONYMS: Record<string, string> = {
  api: "API",
  bi: "BI",
  csv: "CSV",
  dax: "DAX",
  kpi: "KPI",
  kpis: "KPIs",
  powerbi: "Power BI",
  sql: "SQL",
};

export function readableRouteSlug(slug: string): string {
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => {
      const lower = part.toLowerCase();
      return ACRONYMS[lower] ?? `${part.charAt(0).toUpperCase()}${part.slice(1)}`;
    })
    .join(" ");
}
