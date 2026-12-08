import type { ReactNode } from "react";
import { createSeoMetadata } from "@/lib/seoMetadata";

export const metadata = createSeoMetadata({
  title: "Data Analytics Learning Library",
  description:
    "Explore structured lessons in Excel, SQL, statistics, Python, Power BI, DAX, and data storytelling.",
  canonical: "/library",
  keywords: [
    "data analytics lessons",
    "Power BI lessons",
    "Excel lessons",
    "SQL lessons",
    "Python for data analytics",
  ],
});

export default function LibraryLayout({ children }: { children: ReactNode }) {
  return children;
}
