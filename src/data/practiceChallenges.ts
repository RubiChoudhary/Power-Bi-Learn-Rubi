import { PracticeChallenge } from "@/utils/types";

export const PRACTICE_CHALLENGES: PracticeChallenge[] = [
  {
    id: "prac-excel-1",
    track: "Excel",
    level: "Beginner",
    title: "Conditional Revenue with SUMIFS",
    scenario:
      "You have an Excel sales sheet where `Region` is in `B2:B50` and `Revenue` is in `D2:D50`. Calculate total revenue for the `\"West\"` region.",
    sampleTable: {
      headers: ["Row", "B (Region)", "C (Category)", "D (Revenue)"],
      rows: [
        [2, "West", "Electronics", 500],
        [3, "East", "Furniture", 300],
        [4, "West", "Accessories", 250],
      ],
    },
    prompt: "Write the Excel formula (starting with `=`) to sum Revenue for `\"West\"`.",
    acceptedAnswers: [
      "=sumif(b2:b50,'west',d2:d50)",
      "=sumifs(d2:d50,b2:b50,'west')",
    ],
    placeholder: "=SUMIFS(D2:D50, B2:B50, \"West\")",
    hint: "In `SUMIFS`, put the sum range (`D2:D50`) first, followed by `criteria_range`, `criteria`.",
    solutionCode: `=SUMIFS(D2:D50, B2:B50, "West")`,
    explanation: "`SUMIFS` sums `D2:D50` only on rows where `B2:B50` equals `\"West\"` (500 + 250 = 750).",
  },
  {
    id: "prac-excel-2",
    track: "Excel",
    level: "Intermediate",
    title: "Exact Product Price Lookup with XLOOKUP",
    scenario:
      "Cell `A2` holds `\"SKU-102\"`. Look up `A2` in `Products!A:A` and return the matching price from `Products!C:C`.",
    sampleTable: {
      headers: ["Products!A (SKU)", "Products!B (Name)", "Products!C (Price)"],
      rows: [
        ["SKU-101", "USB Hub", "$35"],
        ["SKU-102", "Wireless Mouse", "$29"],
      ],
    },
    prompt: "Write the `XLOOKUP` formula (without an optional 4th argument).",
    acceptedAnswers: [
      "=xlookup(a2,products!a:a,products!c:c)",
    ],
    placeholder: "=XLOOKUP(A2, Products!A:A, Products!C:C)",
    hint: "`=XLOOKUP(lookup_value, lookup_array, return_array)`",
    solutionCode: `=XLOOKUP(A2, Products!A:A, Products!C:C)`,
    explanation: "`XLOOKUP` defaults to an exact match and returns `$29` for `SKU-102`.",
  },
  {
    id: "prac-sql-1",
    track: "SQL",
    level: "Beginner",
    title: "Filter Completed High-Value Orders",
    scenario:
      "Query the `orders` table to return `order_id` and `amount` for rows where `status = 'Completed'` and `amount > 100`.",
    sampleTable: {
      headers: ["order_id", "status", "amount"],
      rows: [
        [101, "Completed", 150],
        [102, "Cancelled", 200],
        [103, "Completed", 45],
      ],
    },
    prompt: "Write the SQL query.",
    acceptedAnswers: [
      "select order_id, amount from orders where status = 'completed' and amount > 100",
      "select order_id, amount from orders where amount > 100 and status = 'completed'",
    ],
    placeholder: "SELECT order_id, amount FROM orders WHERE ...",
    hint: "Combine both conditions in `WHERE` using `AND`.",
    solutionCode: `SELECT order_id, amount
FROM orders
WHERE status = 'Completed' AND amount > 100;`,
    explanation: "Only `order_id = 101` satisfies both `status = 'Completed'` and `amount > 100`.",
  },
  {
    id: "prac-sql-2",
    track: "SQL",
    level: "Intermediate",
    title: "Total Revenue per Category",
    scenario:
      "Using the `sales` table (`category`, `revenue`), calculate total revenue as `total_revenue` for each `category`.",
    sampleTable: {
      headers: ["sale_id", "category", "revenue"],
      rows: [
        [1, "Tech", 400],
        [2, "Office", 120],
        [3, "Tech", 300],
      ],
    },
    prompt: "Write the SQL `GROUP BY` query.",
    acceptedAnswers: [
      "select category, sum(revenue) as total_revenue from sales group by category",
      "select category, sum(revenue) total_revenue from sales group by category",
    ],
    placeholder: "SELECT category, SUM(revenue) AS total_revenue FROM sales ...",
    hint: "Use `SUM(revenue)` and `GROUP BY category`.",
    solutionCode: `SELECT category, SUM(revenue) AS total_revenue
FROM sales
GROUP BY category;`,
    explanation: "`GROUP BY category` collapses rows into one summary row per category (`Tech: 700, Office: 120`).",
  },
  {
    id: "prac-py-1",
    track: "Python",
    level: "Beginner",
    title: "Count Missing Values in Pandas",
    scenario:
      "You loaded a CSV into a DataFrame named `df`. Check how many missing (`NaN`) values exist in every column.",
    prompt: "Write the one-line Pandas expression.",
    acceptedAnswers: [
      "df.isna().sum()",
      "df.isnull().sum()",
    ],
    placeholder: "df.isna().sum()",
    hint: "Combine `.isna()` with `.sum()`.",
    solutionCode: `df.isna().sum()`,
    explanation: "`.isna()` flags each missing cell as `True` (1), and `.sum()` totals them per column.",
  },
  {
    id: "prac-py-2",
    track: "Python",
    level: "Intermediate",
    title: "Group Mean in Pandas",
    scenario:
      "Given DataFrame `df` with columns `region` and `sales`, compute the average `sales` per `region`.",
    prompt: "Write the Pandas `groupby` expression.",
    acceptedAnswers: [
      "df.groupby('region')['sales'].mean()",
      "df.groupby('region', as_index=false)['sales'].mean()",
    ],
    placeholder: "df.groupby('region')['sales'].mean()",
    hint: "Use `.groupby('region')['sales'].mean()`.",
    solutionCode: `df.groupby("region")["sales"].mean()`,
    explanation: "Splits `df` by `region` and computes the arithmetic mean of `sales` for each group.",
  },
  {
    id: "prac-stats-1",
    track: "Statistics",
    level: "Beginner",
    title: "Spot the Outlier-Resistant Median",
    scenario:
      "Five customer order values are: `[$20, $25, $30, $35, $490]`. Calculate the **Median** order value (enter the number only).",
    prompt: "What is the Median?",
    acceptedAnswers: ["30", "$30"],
    placeholder: "30",
    hint: "The values are already sorted—pick the exact middle number.",
    solutionCode: `30`,
    explanation: "The middle (3rd) value of 5 sorted numbers is `30`, whereas the Mean is `120` due to the `$490` outlier.",
  },
  {
    id: "prac-stats-2",
    track: "Statistics",
    level: "Intermediate",
    title: "Calculate Monthly Churn Rate %",
    scenario:
      "A SaaS product started October with `400` subscribers and `20` cancelled during the month.",
    prompt: "What is the Monthly Churn Rate % (enter number with `%`, e.g., `5%`)?",
    acceptedAnswers: ["5%", "5", "5.0%"],
    placeholder: "5%",
    hint: "`20 / 400 * 100`.",
    solutionCode: `5%`,
    explanation: "`20 / 400 = 0.05 = 5%` monthly churn.",
  },
  {
    id: "prac-pbi-1",
    track: "Power BI",
    level: "Intermediate",
    title: "Choose the Right Power Query Operation",
    scenario:
      "You have `Sales_2025` and `Sales_2026` with the exact same 6 columns and want to combine them into one long table.",
    prompt: "Type the name of the Power Query operation: `Append` or `Merge`?",
    acceptedAnswers: ["append", "append queries"],
    placeholder: "Append or Merge?",
    hint: "Stacking rows vertically.",
    solutionCode: `Append`,
    explanation: "**Append** stacks tables vertically on top of each other; Merge joins columns horizontally.",
  },
  {
    id: "prac-dax-1",
    track: "DAX",
    level: "Intermediate",
    title: "Safe Profit Margin % Measure",
    scenario:
      "You already have measures `[Total Profit]` and `[Total Revenue]`. Write a safe DAX measure named `Margin %` that never crashes on zero revenue.",
    prompt: "Write the DAX measure definition.",
    acceptedAnswers: [
      "margin % = divide([total profit], [total revenue])",
      "margin % = divide([total profit],[total revenue])",
      "margin % = divide([total profit], [total revenue], 0)",
    ],
    placeholder: "Margin % = DIVIDE([Total Profit], [Total Revenue])",
    hint: "Use `DIVIDE(numerator, denominator)`.",
    solutionCode: `Margin % = DIVIDE ( [Total Profit], [Total Revenue] )`,
    explanation: "`DIVIDE` safely returns `BLANK()` instead of `Infinity` when `[Total Revenue]` is 0.",
  },
  {
    id: "prac-dax-2",
    track: "DAX",
    level: "Advanced",
    title: "Filtered Measure with CALCULATE",
    scenario:
      "Write a DAX measure named `Online Sales` that computes `[Total Sales]` only where `Dim_Channel[Channel] = \"Online\"`.",
    prompt: "Write the `CALCULATE` measure.",
    acceptedAnswers: [
      "online sales = calculate([total sales], dim_channel[channel] = 'online')",
      "online sales = calculate([total sales],dim_channel[channel]='online')",
    ],
    placeholder: "Online Sales = CALCULATE([Total Sales], ...)",
    hint: "`CALCULATE(Expression, Filter)`.",
    solutionCode: `Online Sales = CALCULATE ( [Total Sales], Dim_Channel[Channel] = "Online" )`,
    explanation: "`CALCULATE` overrides the Channel filter context while keeping all other slicers (like Year) active.",
  },
];
