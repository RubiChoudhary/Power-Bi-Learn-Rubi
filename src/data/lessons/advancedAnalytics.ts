import { Lesson } from "@/utils/types";

export const ADVANCED_ANALYTICS_LESSONS: Lesson[] = [
  {
    id: "adv-1",
    slug: "advanced-sql",
    subjectId: "advanced-analytics",
    title: "Advanced SQL Patterns",
    level: "Advanced",
    estimatedMinutes: 9,
    simpleIntro:
      "Advanced SQL combines multi-step CTEs, Window Functions with custom frames (`ROWS BETWEEN`), Cohort Retention tables, and Rolling Metrics—answering complex product and finance questions in a single query.",
    whyItMatters:
      "Senior analysts use SQL not just to pull data, but to build clean analytical models directly in the warehouse before Power BI even connects.",
    realLifeExample: {
      industry: "SaaS",
      scenario:
        "Building a monthly Cohort Retention query in SQL to track what % of January signups remain active in Month 1, Month 2, and Month 3.",
    },
    visual: {
      type: "flow",
      title: "Cohort Retention Query Architecture",
      caption: "3 CTEs turn raw login logs into a retention matrix.",
      items: [
        { label: "CTE 1: user_cohort", detail: "MIN(activity_month) per user" },
        { label: "CTE 2: user_months", detail: "Join activity to cohort & compute months_since_signup", highlight: true },
        { label: "Final SELECT", detail: "COUNT(DISTINCT user_id) / cohort_size" },
      ],
    },
    stepByStep: [
      { stepTitle: "Define each user's Cohort Month", detail: "`DATE_TRUNC('month', MIN(event_date))`." },
      { stepTitle: "Calculate Month Offset", detail: "Months elapsed between Cohort Month and Activity Month." },
    ],
    practicalExample: {
      title: "Rolling 30-Day Active Users (SQL Window Frame)",
      language: "sql",
      code: `WITH daily AS (
  SELECT activity_date, COUNT(DISTINCT user_id) AS dau
  FROM user_events
  GROUP BY activity_date
)
SELECT
  activity_date,
  dau,
  ROUND(AVG(dau) OVER (ORDER BY activity_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 1) AS rolling_7d_avg_dau
FROM daily;`,
      explanation: "`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` creates an exact 7-day rolling window.",
    },
    commonMistakes: [
      { mistake: "Using `RANGE` instead of `ROWS` when dates have gaps.", fix: "Use a Calendar Spine (`LEFT JOIN dim_date`) when daily data can have missing days." },
    ],
    practiceExercise: {
      prompt: "In `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`, how many rows are averaged on each step?",
      hint: "2 before + current row.",
      solution: "**3 rows** (a 3-period moving average).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Cohort First Step",
      prompt: "To build a Monthly Retention Cohort table, what is the very first thing you compute per user?",
      options: [
        "Their Signup / First-Purchase Month",
        "Their last name",
        "Their total lifetime clicks",
      ],
      correctIndex: 0,
      revealExplanation: "Every user belongs to one fixed starting cohort month.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` do in a Window Function?",
        options: [
          "Computes the calculation over the current row and the 6 preceding rows",
          "Deletes 6 rows",
          "Sorts 6 columns",
        ],
        correctIndex: 0,
        explanation: "It defines a 7-row sliding window frame.",
      },
    ],
    keyTakeaways: [
      "Combine CTEs + Window Frames for rolling averages and cohort retention.",
      "Pre-aggregating in SQL keeps downstream Power BI models fast.",
    ],
  },
  {
    id: "adv-2",
    slug: "advanced-dax",
    subjectId: "advanced-analytics",
    title: "Advanced DAX Patterns",
    level: "Advanced",
    estimatedMinutes: 9,
    simpleIntro:
      "Advanced DAX patterns include **Context Transition** (what happens when `CALCULATE` runs inside a Row Context), `USERELATIONSHIP` (for Order Date vs Ship Date), and Virtual Tables (`SUMMARIZE`, `ADDCOLUMNS`).",
    whyItMatters:
      "Almost every real sales dataset has *two* dates (`Order_Date` and `Ship_Date`). `USERELATIONSHIP` lets one `Dim_Date` table power both without duplicating tables!",
    realLifeExample: {
      industry: "Logistics",
      scenario:
        "`Dim_Date[Date]` has an active relationship to `Order_Date` and an inactive dotted relationship to `Ship_Date`. One measure uses `USERELATIONSHIP` to count Shipped Orders by Date!",
    },
    visual: {
      type: "schema",
      title: "Active vs Inactive Date Relationships",
      caption: "One `Dim_Date` table can link to multiple date columns.",
      items: [
        { label: "Solid Line: Dim_Date -> Order_Date", detail: "Active by default", highlight: true },
        { label: "Dotted Line: Dim_Date -> Ship_Date", detail: "Activated on demand via USERELATIONSHIP()" },
      ],
    },
    stepByStep: [
      { stepTitle: "Create the inactive relationship", detail: "Drag `Dim_Date[Date]` to `Fact_Sales[Ship_Date]` (appears dotted)." },
      { stepTitle: "Activate inside `CALCULATE`", detail: "`CALCULATE([Total Orders], USERELATIONSHIP(Dim_Date[Date], Fact_Sales[Ship_Date]))`." },
    ],
    practicalExample: {
      title: "Orders by Ship Date Using `USERELATIONSHIP`",
      language: "dax",
      code: `Shipped Orders =
CALCULATE (
    [Total Orders],
    USERELATIONSHIP ( Dim_Date[Date], Fact_Sales[Ship_Date] )
)`,
      explanation: "Temporarily switches the active relationship just for this measure!",
    },
    commonMistakes: [
      { mistake: "Duplicating `Dim_Date` three times (`Dim_OrderDate`, `Dim_ShipDate`, `Dim_DueDate`) unnecessarily.", fix: "Use one `Dim_Date` + `USERELATIONSHIP` unless you need both dates on the same visual axis simultaneously." },
    ],
    practiceExercise: {
      prompt: "Which DAX function activates a dotted (inactive) relationship inside `CALCULATE`?",
      hint: "Starts with USE...",
      solution: "`USERELATIONSHIP(Col1, Col2)`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Context Transition",
      prompt: "When you call a Measure `[Total Sales]` inside `SUMX(Dim_Customer, [Total Sales])`, what does DAX automatically wrap around it?",
      options: [
        "An implicit `CALCULATE()` (Context Transition)",
        "Power Query",
        "DIVIDE",
      ],
      correctIndex: 0,
      revealExplanation: "Measures automatically trigger Context Transition (converting Row Context to Filter Context) inside iterators.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does `USERELATIONSHIP()` allow in a Power BI Star Schema?",
        options: [
          "Using a single `Dim_Date` table for both Order Date and Ship Date measures",
          "Connecting to Excel without Power Query",
          "Deleting Fact tables",
        ],
        correctIndex: 0,
        explanation: "`USERELATIONSHIP` activates an inactive relationship for a specific `CALCULATE` expression.",
      },
    ],
    keyTakeaways: [
      "Use `USERELATIONSHIP` for role-playing dates (Order Date vs Ship Date).",
      "Understand Context Transition when calling Measures inside iterators.",
    ],
  },
  {
    id: "adv-3",
    slug: "performance-optimisation",
    subjectId: "advanced-analytics",
    title: "Power BI & Model Performance Optimisation",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "Slow Power BI reports frustrate users. Performance optimisation shrinks model memory and speeds up visuals by removing unused high-cardinality columns, using Star Schemas, and tuning DAX.",
    whyItMatters:
      "A few modelling tweaks can cut a report's refresh and visual load time from 12 seconds down to under 1 second.",
    realLifeExample: {
      industry: "Enterprise BI",
      scenario:
        "Removing an unused `Timestamp_Milliseconds` column and `Order_Notes` text column from a 5M-row Fact table cut `.pbix` file size by 65%!",
    },
    visual: {
      type: "comparison",
      title: "Top 4 Speed Boosters in Power BI",
      caption: "Optimise the Data Model first, then DAX, then Visuals.",
      items: [
        { label: "1. Drop unused columns", detail: "High-cardinality columns (timestamps, GUIDs, free text) bloat RAM!", highlight: true },
        { label: "2. Split DateTime into Date + Time", detail: "Reduces unique values dramatically." },
        { label: "3. Turn off Auto Date/Time", detail: "Settings -> Data Load -> Uncheck Auto date/time.", highlight: true },
        { label: "4. Limit visuals per page", detail: "Each visual fires its own DAX query." },
      ],
    },
    stepByStep: [
      { stepTitle: "Run Performance Analyzer", detail: "View -> Performance Analyzer -> Start Recording -> Refresh visuals to see exact millisecond bottlenecks!" },
      { stepTitle: "Check DAX vs Visual Display time", detail: "If DAX Query is slow, optimise measures; if Visual Display is slow, reduce visuals on the page." },
    ],
    practicalExample: {
      title: "High-Cardinality Column Trap",
      language: "powerbi",
      code: `Bad  : Fact_Sales[Created_At] = "2026-11-30 14:23:41.892" (5M unique values!)
Good : Split into Date ("2026-11-30" -> 1,095 unique) & drop seconds if unused`,
      explanation: "VertiPaq compresses columns based on unique value count (cardinality).",
    },
    commonMistakes: [
      { mistake: "Importing all 80 columns from a database table when the dashboard uses 10.", fix: "Remove unused columns in Power Query as early as possible." },
    ],
    practiceExercise: {
      prompt: "Which built-in Power BI Desktop tool measures how many milliseconds each visual takes to load?",
      hint: "View tab -> Performance...",
      solution: "**Performance Analyzer**.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Biggest RAM Saver",
      prompt: "Which change usually shrinks a bloated `.pbix` file the fastest?",
      options: [
        "Removing unused high-cardinality columns (like IDs/timestamps/notes) from Fact tables",
        "Changing chart colours",
        "Renaming report pages",
      ],
      correctIndex: 0,
      revealExplanation: "Unique-heavy columns consume the most memory in Power BI's columnar engine.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should you split `DateTime` into separate `Date` and `Time` columns (or drop Time if unneeded)?",
        options: [
          "To drastically reduce unique values and improve VertiPaq compression",
          "Because DAX cannot read timestamps",
          "To make slicers taller",
        ],
        correctIndex: 0,
        explanation: "Fewer unique values per column = better compression and faster queries.",
      },
    ],
    keyTakeaways: [
      "Drop unused high-cardinality columns and turn off Auto Date/Time.",
      "Use Performance Analyzer to pinpoint slow DAX vs crowded pages.",
    ],
  },
  {
    id: "adv-4",
    slug: "forecasting-fundamentals",
    subjectId: "advanced-analytics",
    title: "Forecasting Fundamentals",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "Forecasting uses historical patterns (trend + seasonality) to project reasonable future ranges—helping Finance plan budgets and Operations order inventory ahead of demand.",
    whyItMatters:
      "Even simple baseline forecasts (Moving Averages, Seasonal YoY Growth, Power BI Analytics Forecast) beat blind guesswork.",
    realLifeExample: {
      industry: "Supermarket",
      scenario:
        "Projecting next month's beverage demand using last year's same-month baseline adjusted by the current 3-month YoY growth rate (+8%).",
    },
    visual: {
      type: "flow",
      title: "Simple Business Forecasting Pipeline",
      caption: "Always include an upper & lower confidence band, never just one magic number.",
      items: [
        { label: "1. Clean Historical Series", detail: "Fix stockout dips or outlier promos" },
        { label: "2. Capture Trend + Seasonality", detail: "Moving Average or Exponential Smoothing", highlight: true },
        { label: "3. Forecast + Range", detail: "Expected value ± Confidence Interval" },
      ],
    },
    stepByStep: [
      { stepTitle: "Try Power BI's built-in Forecast", detail: "On a continuous Date Line Chart -> Analytics pane (magnifying glass) -> Forecast." },
      { stepTitle: "Measure forecast accuracy (MAPE)", detail: "Test your method on past months and check Mean Absolute Percentage Error." },
    ],
    practicalExample: {
      title: "Simple Seasonal Baseline Forecast Formula",
      language: "concept",
      code: `Forecast_Next_Month = Same_Month_Last_Year * (1 + Recent_3M_YoY_Growth_Rate)`,
      explanation: "Naturally respects both annual seasonality and recent momentum.",
    },
    commonMistakes: [
      { mistake: "Presenting a forecast as a single exact number without a confidence range.", fix: "Always communicate uncertainty (e.g., `\$120K, range \$110K–\$130K`)." },
    ],
    practiceExercise: {
      prompt: "Last December sales were `\$100,000`, and recent months are growing `+10% YoY`. What is a simple seasonal forecast for this December?",
      hint: "`100,000 * 1.10`.",
      solution: "`\$110,000`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Forecasting Input",
      prompt: "What happens if you feed historical sales with a 2-week warehouse strike (zero sales) directly into a forecast without noting it?",
      options: [
        "The forecast may falsely predict a huge crash every year on those dates",
        "Nothing happens",
        "It improves accuracy",
      ],
      correctIndex: 0,
      revealExplanation: "One-off anomalies should be flagged or smoothed before forecasting.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should forecasts include a confidence interval (shaded upper/lower band)?",
        options: [
          "To honestly communicate uncertainty around future predictions",
          "To hide mistakes",
          "Because line charts require shading",
        ],
        correctIndex: 0,
        explanation: "Confidence bands show the realistic range of future outcomes.",
      },
    ],
    keyTakeaways: [
      "Account for both Trend and Seasonality in forecasts.",
      "Always pair point forecasts with a confidence range.",
    ],
  },
  {
    id: "adv-5",
    slug: "business-intelligence",
    subjectId: "advanced-analytics",
    title: "Business Intelligence (BI) Architecture",
    level: "Advanced",
    estimatedMinutes: 7,
    simpleIntro:
      "Business Intelligence (BI) is the end-to-end system that turns raw operational data into trusted, self-serve company dashboards—combining ETL/ELT pipelines, a central Data Warehouse, Semantic Models, and BI tools like Power BI.",
    whyItMatters:
      "Understanding the bigger BI picture helps you collaborate smoothly with Data Engineers and design scalable reporting.",
    realLifeExample: {
      industry: "Enterprise",
      scenario:
        "Shopify + HubSpot + Stripe -> Data Warehouse (Snowflake/BigQuery) -> Clean Star Schema Views -> Power BI Semantic Model -> Executive Dashboards.",
    },
    visual: {
      type: "flow",
      title: "Modern BI Stack",
      caption: "Each layer has a clear responsibility.",
      items: [
        { label: "1. Source Systems", detail: "CRM, ERP, Web Analytics" },
        { label: "2. Data Warehouse / Lakehouse", detail: "SQL / dbt / Fabric clean tables", highlight: true },
        { label: "3. Semantic Layer (Power BI)", detail: "Star Schema + Certified DAX KPIs", highlight: true },
        { label: "4. Dashboards & Alerts", detail: "Self-serve reports for teams" },
      ],
    },
    stepByStep: [
      { stepTitle: "Single Source of Truth", detail: "Define certified KPIs once in the Semantic Model so every report agrees." },
      { stepTitle: "Row-Level Security (RLS)", detail: "Configure Power BI RLS so Regional Managers only see their own region's rows." },
    ],
    practicalExample: {
      title: "Row-Level Security (RLS) DAX Rule",
      language: "dax",
      code: `// Role: Regional_Manager on Dim_Store
[Manager_Email] = USERPRINCIPALNAME()`,
      explanation: "One Power BI report automatically filters to each logged-in manager's stores!",
    },
    commonMistakes: [
      { mistake: "Every department building its own conflicting Excel copy of 'Revenue'.", fix: "Centralise certified datasets/semantic models in shared Workspaces." },
    ],
    practiceExercise: {
      prompt: "What Power BI security feature lets 10 regional managers use the SAME report while only seeing their own region's data?",
      hint: "RLS!",
      solution: "**Row-Level Security (RLS)**.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "BI Layer Role",
      prompt: "Where should heavy multi-million-row joins and cleaning ideally happen in a mature BI stack?",
      options: [
        "Upstream in the Data Warehouse / SQL before Power BI",
        "Inside Power BI DAX Calculated Columns",
        "Manually in Excel every Monday",
      ],
      correctIndex: 0,
      revealExplanation: "Cleaning upstream (Roche's Maxim) keeps BI models fast and reusable.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does 'Single Source of Truth' mean in Business Intelligence?",
        options: [
          "Everyone uses the same certified data & KPI definitions so numbers match across teams",
          "Only one person is allowed to open Power BI",
          "Using only 1 chart per company",
        ],
        correctIndex: 0,
        explanation: "Centralised, governed semantic models eliminate conflicting metric definitions.",
      },
    ],
    keyTakeaways: [
      "Clean upstream in SQL/Warehouse when possible; model cleanly in Power BI.",
      "Use Row-Level Security (RLS) and certified Semantic Models for governance.",
    ],
  },
  {
    id: "adv-6",
    slug: "ab-testing",
    subjectId: "advanced-analytics",
    title: "A/B Testing in Practice",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "An **A/B Test** randomly splits users into two groups: **Control (A)** sees the current experience, and **Treatment (B)** sees the new version (a new price, email subject, or checkout flow). Comparing both groups proves what actually caused a lift.",
    whyItMatters:
      "Unlike looking at 'before vs after' (which gets fooled by seasonality or holidays), randomised A/B testing isolates true cause and effect.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "50% of checkout visitors see free shipping at \$35 (Control); 50% see free shipping at \$25 (Treatment). After 10,000 visitors, Treatment lifts Profit per Visitor by +\$0.42 (`p = 0.01`).",
    },
    visual: {
      type: "flow",
      title: "4-Step A/B Test Lifecycle",
      caption: "Plan sample size first, randomise cleanly, check p-value & guardrails.",
      items: [
        { label: "1. Hypothesis & Primary Metric", detail: "e.g., Checkout Conversion %" },
        { label: "2. Random Split (50/50)", detail: "Control (A) vs Treatment (B)", highlight: true },
        { label: "3. Run to Planned Sample Size", detail: "Avoid peeking & stopping early!" },
        { label: "4. Evaluate Lift & Guardrails", detail: "Check p < 0.05 AND profit/returns", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Pick ONE primary metric + guardrail metrics", detail: "If a new banner lifts clicks but increases returns, guardrails catch it." },
      { stepTitle: "Check Sample Ratio Mismatch (SRM)", detail: "If a 50/50 split ends up 58/42, a tracking bug broke randomisation!" },
    ],
    practicalExample: {
      title: "Quick A/B Conversion Summary in SQL",
      language: "sql",
      code: `SELECT
  variant,
  COUNT(*) AS visitors,
  SUM(converted) AS conversions,
  ROUND(100.0 * SUM(converted) / COUNT(*), 2) AS conv_rate_pct
FROM ab_test_events
GROUP BY variant;`,
      explanation: "Gives you the exact inputs (`visitors`, `conversions`) for a significance test.",
    },
    commonMistakes: [
      { mistake: "Running an A/B test for only 2 days (missing weekend vs weekday behaviour).", fix: "Always run tests for at least 1–2 full weeks." },
    ],
    practiceExercise: {
      prompt: "Why is a randomised A/B test better than launching a change on Monday and comparing this week to last week?",
      hint: "External factors!",
      solution: "Week-over-week comparisons can be skewed by payday, weather, or competitor sales. A/B testing tests both versions at the exact same time.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Guardrail Metric Check",
      prompt: "Variant B increased 'Free Trial Signups' by 20%, yet 'Paid Conversions' dropped 15%. Should you ship Variant B?",
      options: [
        "No—it attracted low-intent signups that hurt the core business metric",
        "Yes—signups went up!",
        "Only on Tuesdays",
      ],
      correctIndex: 0,
      revealExplanation: "Guardrail metrics protect long-term revenue and quality.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should an A/B test run for at least 1–2 full weeks?",
        options: [
          "To capture both weekday and weekend user behaviour and reach proper sample size",
          "Because SQL takes 2 weeks to run",
          "To make the p-value larger",
        ],
        correctIndex: 0,
        explanation: "Full weekly cycles prevent day-of-week bias.",
      },
    ],
    keyTakeaways: [
      "Randomise A/B simultaneously, run full weekly cycles, and don't peek early.",
      "Always pair a primary metric with guardrail metrics (profit, churn, returns).",
    ],
  },
  {
    id: "adv-7",
    slug: "advanced-reporting",
    subjectId: "advanced-analytics",
    title: "Advanced Reporting Techniques",
    level: "Advanced",
    estimatedMinutes: 7,
    simpleIntro:
      "Advanced reporting goes beyond static charts—using **Field Parameters** (letting users switch metrics like Revenue/Profit/Units on one chart), **Anomaly Alerts**, and **Paginated / Automated Reports**.",
    whyItMatters:
      "Dynamic metric selectors reduce 6 duplicate report pages down to 1 flexible page.",
    realLifeExample: {
      industry: "Executive BI",
      scenario:
        "A single Trend Chart with a 3-button toggle (`Revenue | Gross Profit | Orders`) built using Power BI Field Parameters.",
    },
    visual: {
      type: "flow",
      title: "Dynamic Metric Switching (Field Parameters)",
      caption: "Modeling -> New Parameter -> Fields.",
      items: [
        { label: "User clicks 'Profit'", detail: "Parameter Slicer" },
        { label: "Chart Y-Axis Updates", detail: "Switches from [Revenue] to [Profit] live", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Create a Field Parameter", detail: "Modeling tab -> New parameter -> Fields -> pick `[Total Revenue]`, `[Total Profit]`, `[Total Orders]`." },
      { stepTitle: "Set Data Alerts in Power BI Service", detail: "Pin a KPI card to a Dashboard and set an email alert if `Return Rate > 5%`." },
    ],
    practicalExample: {
      title: "KPI Alert Thresholds",
      language: "concept",
      code: `Alert Rule: Notify Operations Manager if [Stockout_SKUs] > 10 on daily 7 AM refresh.`,
      explanation: "Proactive alerts bring anomalies to stakeholders instead of waiting for them to open the report.",
    },
    commonMistakes: [
      { mistake: "Building 3 identical pages just to show Revenue, Profit, and Units separately.", fix: "Use Field Parameters so one clean page handles all three!" },
    ],
    practiceExercise: {
      prompt: "Which Power BI feature lets report viewers dynamically switch which Measure is plotted on a chart?",
      hint: "Modeling -> New parameter...",
      solution: "**Field Parameters**.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Reporting Efficiency",
      prompt: "What is the main benefit of Power BI Field Parameters?",
      options: [
        "Users can switch metrics or dimensions on the same chart, reducing duplicate pages",
        "It replaces SQL",
        "It deletes null rows",
      ],
      correctIndex: 0,
      revealExplanation: "Field Parameters make one visual dynamically serve multiple metrics or dimensions.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "How can Power BI notify a manager automatically when a KPI crosses a danger threshold?",
        options: [
          "Data-driven Alerts in Power BI Service",
          "Manual screenshots",
          "Calculated Columns",
        ],
        correctIndex: 0,
        explanation: "Power BI Service supports automated threshold alerts on KPI cards/gauges.",
      },
    ],
    keyTakeaways: [
      "Use Field Parameters to let users switch metrics/dimensions dynamically.",
      "Configure automated alerts on critical operational KPIs.",
    ],
  },
  {
    id: "adv-8",
    slug: "analytical-thinking",
    subjectId: "advanced-analytics",
    title: "Analytical Thinking & Problem Solving",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "Tools (SQL, Excel, Power BI) change over time, but **analytical thinking**—breaking ambiguous problems into testable hypotheses and checking edge cases—is timeless.",
    whyItMatters:
      "Senior analysts are hired for how they think: asking 'Compared to what?', checking denominators, and spotting Simpson's Paradox before jumping to conclusions.",
    realLifeExample: {
      industry: "Product",
      scenario:
        "Overall conversion rose from 4.0% to 4.5%, yet BOTH Mobile and Desktop conversion actually *fell*! Why? Traffic shifted heavily toward Desktop (which converts higher). Checking segments caught **Simpson's Paradox**.",
    },
    visual: {
      type: "comparison",
      title: "4 Habits of Senior Analytical Thinkers",
      caption: "Question every headline number before accepting it.",
      items: [
        { label: "1. 'Compared to what?'", detail: "Always seek a baseline, benchmark, or control group." },
        { label: "2. Segment before concluding", detail: "Overall averages can hide opposite trends inside segments!", highlight: true },
        { label: "3. Check the Denominator", detail: "Rates change when either numerator OR denominator shifts." },
        { label: "4. Falsify your own hypothesis", detail: "Look for evidence that could prove your guess wrong.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Decompose the metric (KPI Tree)", detail: "`Revenue = Traffic × Conversion_Rate × Avg_Order_Value`." },
      { stepTitle: "Isolate which branch moved", detail: "If Traffic is flat and AOV is flat, Conversion Rate caused the revenue drop." },
    ],
    practicalExample: {
      title: "Revenue Root-Cause KPI Tree",
      language: "concept",
      code: `Revenue = Visitors × Conversion_Rate × Average_Order_Value
-> If Revenue fell -10%:
   Check Visitors        (0% change)
   Check Conversion Rate (-10% drop -> Investigate Checkout!)
   Check AOV             (0% change)`,
      explanation: "A KPI Tree turns a vague panic ('Sales are down!') into a 3-minute diagnostic.",
    },
    commonMistakes: [
      { mistake: "Stopping at the first plausible explanation without checking other segments.", fix: "Always slice by device, region, and customer tenure to verify." },
    ],
    practiceExercise: {
      prompt: "Using the KPI Tree `Revenue = Visitors × Conversion × AOV`, if Visitors doubled (+100%) and Revenue stayed flat (0%), what must have happened to `Conversion × AOV`?",
      hint: "2 × ? = 1.",
      solution: "`Conversion × AOV` fell by half (-50%).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Simpson's Paradox",
      prompt: "Why should you always check key segments (like Mobile vs Desktop) even when an overall average looks great?",
      options: [
        "Mix shifts between segments can make an overall average rise even while every segment declines",
        "Power BI requires at least 2 segments",
        "Segments remove NULLs",
      ],
      correctIndex: 0,
      revealExplanation: "Segment mix shifts can reverse overall averages (Simpson's Paradox).",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is a KPI Tree used for?",
        options: [
          "Breaking a top-level metric (like Revenue) into its mathematical drivers to diagnose changes",
          "Drawing family trees",
          "Sorting SQL tables",
        ],
        correctIndex: 0,
        explanation: "KPI Trees decompose outcomes into actionable sub-metrics.",
      },
    ],
    keyTakeaways: [
      "Use KPI Trees (`Revenue = Visitors × Conversion × AOV`) to diagnose changes fast.",
      "Always slice by key segments and ask 'Compared to what?'",
    ],
  },
  {
    id: "adv-9",
    slug: "data-driven-decision-making",
    subjectId: "advanced-analytics",
    title: "Data-Driven Decision Making",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "Data-driven decision making (DDDM) means combining quantitative evidence, domain expertise, and clear accountability so organisations act on facts—and learn from every outcome.",
    whyItMatters:
      "The ultimate measure of your career as a Data Analyst is not how many dashboards you built, but how many better decisions your work enabled.",
    realLifeExample: {
      industry: "Retail & Operations",
      scenario:
        "Using inventory turnover, margin analysis, and seasonal forecasts to discontinue 12% of slow-moving SKUs—freeing \$400K in cash for top-selling products.",
    },
    visual: {
      type: "flow",
      title: "The Decision Feedback Loop",
      caption: "Measure -> Decide -> Act -> Measure Again.",
      items: [
        { label: "1. Evidence & Context", detail: "Data + Stakeholder domain knowledge" },
        { label: "2. Decision & Owner", detail: "Clear action, timeline, and target", highlight: true },
        { label: "3. Post-Launch Review", detail: "Did the KPI move as predicted?", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Balance data with human context", detail: "Data shows *what* happened; frontline teams often know *why* (e.g., a local road closure)." },
      { stepTitle: "Run post-decision reviews", detail: "30 days after launching a recommendation, check the dashboard to measure actual ROI." },
    ],
    practicalExample: {
      title: "Decision Impact Log",
      language: "concept",
      code: `Decision : Raised free-shipping minimum from $15 to $25
Baseline : Net Margin 11.2%, Conversion 3.8%
30 Days  : Net Margin 14.5% (+3.3pp), Conversion 3.7% (-0.1pp) -> Net Win!`,
      explanation: "Tracking post-launch impact proves the value of your analytics team.",
    },
    commonMistakes: [
      { mistake: "Cherry-picking only the data that supports a manager's pre-existing opinion.", fix: "Present objective evidence honestly—even when it challenges assumptions." },
    ],
    practiceExercise: {
      prompt: "Why is 'post-launch measurement' just as important as the initial analysis?",
      hint: "Did the decision actually work?",
      solution: "It verifies whether the expected business impact happened and builds institutional learning.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Data Ethics & Objectivity",
      prompt: "A manager asks you to hide Q2 data because it makes their campaign look bad. What should a professional Data Analyst do?",
      options: [
        "Keep Q2 visible and explain any valid external context transparently",
        "Delete Q2 from the database",
        "Change the numbers slightly",
      ],
      correctIndex: 0,
      revealExplanation: "Integrity and objectivity are non-negotiable for an analyst.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What completes the Data-Driven Decision Making loop after a change is launched?",
        options: [
          "Measuring post-launch KPIs to verify actual impact",
          "Deleting the dashboard",
          "Stopping all data collection",
        ],
        correctIndex: 0,
        explanation: "Post-launch measurement confirms whether the decision delivered its goal.",
      },
    ],
    keyTakeaways: [
      "Combine clean data with domain context and objective integrity.",
      "Always track post-decision outcomes to prove business impact.",
    ],
  },
];
