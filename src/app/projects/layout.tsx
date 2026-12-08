import type { ReactNode } from "react";
import { createSeoMetadata } from "@/lib/seoMetadata";

export const metadata = createSeoMetadata({
  title: "Data Analytics Portfolio Projects",
  description:
    "Build job-ready analytics case studies with business problems, sample datasets, cleaning checklists, KPIs, and presentation guides.",
  canonical: "/projects",
  keywords: [
    "data analytics portfolio projects",
    "Power BI projects",
    "data analyst portfolio",
    "business intelligence projects",
  ],
});

export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return children;
}
