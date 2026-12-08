import type { ReactNode } from "react";
import { createSeoMetadata } from "@/lib/seoMetadata";

export const metadata = createSeoMetadata({
  title: "Learning Achievements and Milestones",
  description:
    "Explore learning milestones and achievements earned while practicing data analytics, Excel, SQL, Python, and Power BI.",
  canonical: "/achievements",
  keywords: [
    "data analytics learning achievements",
    "Power BI learning milestones",
    "data analytics study progress",
  ],
});

export default function AchievementsLayout({ children }: { children: ReactNode }) {
  return children;
}
