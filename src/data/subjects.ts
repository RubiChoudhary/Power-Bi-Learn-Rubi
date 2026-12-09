import { SubjectMeta } from "@/utils/types";

export const SUBJECTS: SubjectMeta[] = [
  {
    id: "fundamentals",
    title: "Data Analytics Fundamentals",
    shortTitle: "Fundamentals",
    description:
      "Start from zero. Understand what data is, what Data Analysts actually do every day, how businesses measure success with KPIs, and how raw numbers become clear decisions.",
    levelRange: "Beginner",
    accentColor: "#10B981",
    bgTint: "#ECFDF5",
    iconName: "Compass",
    outcomes: [
      "Explain the 4 types of data analytics with real business examples",
      "Translate vague business questions into measurable KPIs",
      "Follow the 6-step end-to-end data analysis workflow",
    ],
  },
  {
    id: "excel",
    title: "Advanced Microsoft Excel",
    shortTitle: "Excel",
    description:
      "Master the world's most used business tool—from clean spreadsheet design and XLOOKUP to PivotTables, Power Query, and executive Excel dashboards.",
    levelRange: "Beginner to Intermediate",
    accentColor: "#059669",
    bgTint: "#D1FAE5",
    iconName: "Table",
    outcomes: [
      "Write dynamic logical, text, date, and lookup formulas (XLOOKUP, INDEX-MATCH)",
      "Summarise hundreds of thousands of rows in seconds with PivotTables",
      "Automate repetitive data cleanup using Excel Power Query",
    ],
  },
  {
    id: "sql",
    title: "SQL for Data Analysis",
    shortTitle: "SQL",
    description:
      "Speak directly to company databases. Learn how to filter, aggregate, join tables, write CTEs, and use window functions to answer complex business questions.",
    levelRange: "Beginner to Advanced",
    accentColor: "#0EA5E9",
    bgTint: "#E0F2FE",
    iconName: "Database",
    outcomes: [
      "Write clean SELECT, WHERE, GROUP BY, and JOIN queries",
      "Build readable multi-step queries with Subqueries and CTEs",
      "Calculate running totals and rankings with Window Functions",
    ],
  },
  {
    id: "statistics",
    title: "Statistics for Data Analysis",
    shortTitle: "Statistics",
    description:
      "Build analytical intuition without intimidating math. Understand averages, spread, outliers, correlation, probability, and hypothesis testing for real business decisions.",
    levelRange: "Beginner to Intermediate",
    accentColor: "#6366F1",
    bgTint: "#EEF2FF",
    iconName: "BarChart",
    outcomes: [
      "Know when to trust the median instead of the mean",
      "Spot misleading outliers and measure correlation accurately",
      "Interpret confidence intervals and hypothesis tests for A/B experiments",
    ],
  },
  {
    id: "python",
    title: "Python for Data Analytics",
    shortTitle: "Python",
    description:
      "Go beyond spreadsheets. Learn Python fundamentals, NumPy, Pandas DataFrames, automated cleaning, and visualisations with Matplotlib and Seaborn.",
    levelRange: "Beginner to Advanced",
    accentColor: "#3B82F6",
    bgTint: "#EFF6FF",
    iconName: "Code",
    outcomes: [
      "Write clean Python functions, loops, and list comprehensions",
      "Manipulate and aggregate large datasets using Pandas DataFrames",
      "Create publication-ready charts using Matplotlib and Seaborn",
    ],
  },
  {
    id: "data-cleaning",
    title: "Data Cleaning & Preparation",
    shortTitle: "Data Cleaning",
    description:
      "Real-world data is always messy. Learn systematic techniques to handle missing values, duplicates, inconsistent text, broken dates, and outliers.",
    levelRange: "Beginner to Intermediate",
    accentColor: "#14B8A6",
    bgTint: "#F0FDFA",
    iconName: "Sparkles",
    outcomes: [
      "Audit any raw dataset for quality issues before analysing",
      "Standardise text, dates, and data types reliably",
      "Prepare clean, validated reporting tables ready for BI tools",
    ],
  },
  {
    id: "power-bi",
    title: "Microsoft Power BI",
    shortTitle: "Power BI",
    description:
      "Transform raw tables into interactive executive reports. Master Power Query, Star Schema data modelling, relationships, slicers, drill-through, and publishing.",
    levelRange: "Beginner to Advanced",
    accentColor: "#F59E0B",
    bgTint: "#FFFBEB",
    iconName: "PieChart",
    outcomes: [
      "Clean and shape data in Power Query Editor (Append vs Merge)",
      "Design fast, reliable Star Schema models with Date tables",
      "Build interactive reports with slicers, bookmarks, and drill-through",
    ],
  },
  {
    id: "dax",
    title: "DAX (Data Analysis Expressions)",
    shortTitle: "DAX",
    description:
      "Unlock the analytical engine inside Power BI. Deeply understand Row Context, Filter Context, CALCULATE, Time Intelligence, and business KPI measures.",
    levelRange: "Intermediate to Advanced",
    accentColor: "#D97706",
    bgTint: "#FEF3C7",
    iconName: "Calculator",
    outcomes: [
      "Explain the difference between Calculated Columns and Measures",
      "Master Row Context, Filter Context, and CALCULATE",
      "Build YTD, YoY, running totals, and dynamic ranking measures",
    ],
  },
  {
    id: "storytelling",
    title: "Dashboard Design & Data Storytelling",
    shortTitle: "Storytelling",
    description:
      "Great analysis fails if nobody understands it. Learn chart selection, visual hierarchy, colour harmony, layout grids, and how to present clear recommendations.",
    levelRange: "Intermediate",
    accentColor: "#EC4899",
    bgTint: "#FDF2F8",
    iconName: "Layout",
    outcomes: [
      "Pick the exact right chart for every analytical question",
      "Design executive dashboards with clean visual hierarchy",
      "Turn numbers into persuasive business narratives and actions",
    ],
  },
  {
    id: "advanced-analytics",
    title: "Advanced Analytics & Decision Making",
    shortTitle: "Advanced",
    description:
      "Think like a senior analyst. Combine advanced SQL & DAX performance tuning, forecasting fundamentals, A/B testing, and strategic business intelligence.",
    levelRange: "Advanced",
    accentColor: "#0B1F3A",
    bgTint: "#F1F5F9",
    iconName: "TrendingUp",
    outcomes: [
      "Optimise slow SQL queries and heavy Power BI DAX models",
      "Run reliable A/B tests and build baseline business forecasts",
      "Drive data-informed decisions across leadership teams",
    ],
  },
  {
    id: "javascript",
    title: "JavaScript for Web & Frontend Interviews",
    shortTitle: "JavaScript",
    description:
      "Master JavaScript from fundamentals to the Event Loop. Learn variables, functions, array methods, closures, async/await, DOM events, ES6+, and Fetch API for real-world apps and frontend interviews.",
    levelRange: "Beginner - Advanced",
    accentColor: "#F59E0B",
    bgTint: "#FEF3C7",
    iconName: "Code",
    outcomes: [
      "Write clean ES6+ JavaScript using functions, arrays, objects, and destructuring",
      "Explain hoisting, closures, prototypes, and the Event Loop in interviews",
      "Build interactive UIs with DOM events, Promises, async/await, and Fetch API",
    ],
  },
];

export function getSubjectById(id: string): SubjectMeta | undefined {
  return SUBJECTS.find((s) => s.id === id);
}
