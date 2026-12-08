import type { ReactNode } from "react";
import { createSeoMetadata } from "@/lib/seoMetadata";

export const metadata = createSeoMetadata({
  title: "Data Analyst Interview Questions and Practice",
  description:
    "Prepare for data analyst interviews with curated questions, model answers, and guided practice across analytics topics.",
  canonical: "/interviews",
  keywords: [
    "data analyst interview questions",
    "data analytics interview preparation",
    "Power BI interview questions",
    "SQL interview practice",
  ],
});

export default function InterviewsLayout({ children }: { children: ReactNode }) {
  return children;
}
