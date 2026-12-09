import { AchievementDef } from "@/utils/types";

export const DATA_FACTS: { fact: string; takeaway: string; category: string }[] = [
  {
    category: "Data Cleaning",
    fact: "Data Analysts often spend 60% to 80% of their project time cleaning and preparing messy data—and only 20% building charts.",
    takeaway: "Mastering Power Query, SQL cleaning, and Pandas saves more hours than learning flashy chart tricks.",
  },
  {
    category: "Statistics",
    fact: "If Bill Gates walks into a coffee shop with 10 regular customers, the average (mean) wealth in the room jumps to billions—yet the median barely moves.",
    takeaway: "Always check the Median alongside the Mean when analysing salaries, order values, or house prices.",
  },
  {
    category: "Power BI",
    fact: "A Star Schema data model in Power BI can make DAX formulas up to 10x simpler and reports dramatically faster than one giant flat table.",
    takeaway: "Separating Fact tables from Dimension tables is the single biggest Power BI superpower.",
  },
  {
    category: "SQL",
    fact: "SQL has been the #1 required skill in Data Analyst job postings for over two decades, even as dozens of new tools have come and gone.",
    takeaway: "Investing deeply in SQL pays dividends across PostgreSQL, Snowflake, BigQuery, and Fabric.",
  },
  {
    category: "Storytelling",
    fact: "Human brains process visual patterns in under 150 milliseconds, whereas scanning a dense 20-column spreadsheet table can take minutes.",
    takeaway: "Design dashboards so executives grasp the key message within 5 seconds.",
  },
  {
    category: "Excel",
    fact: "XLOOKUP was introduced in Excel to fix VLOOKUP's biggest headaches: looking left, breaking when columns are inserted, and defaulting to approximate matches.",
    takeaway: "Use XLOOKUP whenever available, and INDEX-MATCH for older Excel workbooks.",
  },
  {
    category: "DAX",
    fact: "In Power BI, a Measure does not store values in your file—it calculates dynamically on the fly based on whatever slicers the user clicks.",
    takeaway: "Prefer Measures over Calculated Columns for aggregations like Sales, Profit Margin, and YoY Growth.",
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first-step",
    title: "First Step Taken",
    description: "Complete your very first lesson on Skill Bloom.",
    badgeColor: "#10B981",
    criteriaText: "Complete 1 lesson",
  },
  {
    id: "momentum-5",
    title: "Building Momentum",
    description: "Complete 5 lessons across any subjects.",
    badgeColor: "#0EA5E9",
    criteriaText: "Complete 5 lessons",
  },
  {
    id: "scholar-15",
    title: "Dedicated Analyst",
    description: "Complete 15 lessons and master core concepts.",
    badgeColor: "#6366F1",
    criteriaText: "Complete 15 lessons",
  },
  {
    id: "quiz-ace",
    title: "Quiz Sharp",
    description: "Pass 3 lesson knowledge checks with 60%+ score.",
    badgeColor: "#F59E0B",
    criteriaText: "Pass 3 quizzes",
  },
  {
    id: "practice-pro",
    title: "Hands-On Practitioner",
    description: "Solve 3 interactive challenges in the Practice Zone.",
    badgeColor: "#059669",
    criteriaText: "Solve 3 practice challenges",
  },
  {
    id: "portfolio-builder",
    title: "Portfolio Builder",
    description: "Complete at least 1 real-world portfolio project.",
    badgeColor: "#EC4899",
    criteriaText: "Complete 1 portfolio project",
  },
  {
    id: "powerbi-explorer",
    title: "Power BI Explorer",
    description: "Complete at least 3 lessons in Microsoft Power BI or DAX.",
    badgeColor: "#D97706",
    criteriaText: "Complete 3 Power BI / DAX lessons",
  },
  {
    id: "sql-querier",
    title: "SQL Querier",
    description: "Complete at least 3 lessons in SQL for Data Analysis.",
    badgeColor: "#0284C7",
    criteriaText: "Complete 3 SQL lessons",
  },
  {
    id: "interview-ready",
    title: "Interview Ready",
    description: "Practice at least 10 Data Analyst interview questions.",
    badgeColor: "#7C3AED",
    criteriaText: "Practice 10 interview questions",
  },
];
