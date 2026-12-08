import type { ReactNode } from "react";
import { createSeoMetadata } from "@/lib/seoMetadata";

export const metadata = createSeoMetadata({
  title: "Interactive Data Analytics Practice Challenges",
  description:
    "Build practical skills with hands-on Excel, SQL, Python, statistics, Power BI, and DAX challenges.",
  canonical: "/practice",
  keywords: [
    "data analytics practice",
    "SQL practice challenges",
    "Excel exercises",
    "Power BI practice",
    "Python data exercises",
  ],
});

export default function PracticeLayout({ children }: { children: ReactNode }) {
  return children;
}
