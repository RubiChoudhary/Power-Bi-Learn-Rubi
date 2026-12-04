import { InterviewQuestion } from "@/utils/types";

export const ADVANCED_ANALYTICS_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "advanced-analytics/advanced-sql": [
    {
      id: "iq-adv-1-1",
      question:
        "How would you write a SQL query to build a monthly Cohort Retention table starting from a raw `user_events(user_id, event_date)` table?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Clean multi-CTE architecture: finding each user's cohort month, joining back to monthly activity, computing month offset, and dividing active users by initial cohort size.",
      sampleAnswer:
        "I structure this with three readable CTEs. First, `user_cohort` computes each user's `DATE_TRUNC('month', MIN(event_date)) AS cohort_month`. Second, `user_activity` deduplicates active months per user (`SELECT DISTINCT user_id, DATE_TRUNC('month', event_date) AS activity_month`). Third, I join `user_activity` to `user_cohort` on `user_id` and compute `month_offset` (months elapsed between `cohort_month` and `activity_month`). In the final `SELECT`, I group by `cohort_month, month_offset`, count `DISTINCT user_id`, and divide by `MAX(COUNT(DISTINCT user_id)) OVER (PARTITION BY cohort_month)`—or Month 0 size—to get retention %.",
      keyPoints: [
        "Use a CTE to assign each user one immutable `cohort_month` via `MIN(event_date)`.",
        "Deduplicate user activity at the month grain before computing `month_offset`.",
        "Divide retained users at each offset by Month 0 cohort size for retention percentage.",
      ],
      followUpTip:
        "Mention handling users who have zero activity in Month 1 but return in Month 2—joining to `user_activity` counts active users accurately at each offset.",
      quickCheck: {
        prompt: "When building a Monthly Cohort Retention query, what is the very first CTE step for every user?",
        options: [
          "Computing their total lifetime clicks",
          "Finding their first activity / signup month (`MIN(event_date)`)",
          "Sorting users alphabetically by last name",
        ],
        correctIndex: 1,
        explanation:
          "Every user must belong to one fixed starting cohort month before you can measure Month 1, Month 2, and Month 3 retention.",
      },
    },
    {
      id: "iq-adv-1-2",
      question:
        "What is the difference between `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` and `RANGE` in a SQL rolling average, and why can missing dates break a rolling metric?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding physical row frames vs logical value frames, plus the calendar-spine pattern for sparse time series.",
      sampleAnswer:
        "`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` always includes the current row and the exact 6 physical rows above it in the sorted partition. If your daily sales table has a gap—say no orders occurred on Sunday—a `ROWS` frame reaches back an extra calendar day and averages 7 *active* days instead of 7 *calendar* days. `RANGE` evaluates a logical interval (like `INTERVAL '6 days' PRECEDING` where supported), which handles gaps differently. The safest production pattern is to `LEFT JOIN` your daily aggregation onto a continuous Calendar Spine (`dim_date`) with `COALESCE(sales, 0)` first, then run `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.",
      keyPoints: [
        "`ROWS` counts physical rows; `RANGE` compares peer/interval values.",
        "Missing dates distort `ROWS`-based 7-day averages unless gaps are filled.",
        "Always `LEFT JOIN` onto a continuous `dim_date` calendar spine before rolling calculations.",
      ],
      quickCheck: {
        prompt: "How many rows are included in `AVG(sales) OVER (ORDER BY dt ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` when no rows are missing?",
        options: ["2 rows", "3 rows", "4 rows"],
        correctIndex: 1,
        explanation:
          "Two preceding rows plus the current row equals a 3-period moving window.",
      },
    },
    {
      id: "iq-adv-1-3",
      question:
        "Why do senior analysts often pre-aggregate complex metrics or cohort tables in SQL views before connecting Power BI?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Performance, maintainability, and pushing heavy transformations upstream.",
      sampleAnswer:
        "Pre-aggregating or shaping clean analytical tables in SQL keeps Power BI's semantic model lean, reduces refresh times, and lets multiple dashboards or Python notebooks reuse the exact same logic without duplicating complex DAX or Power Query steps. It respects Roche's Maxim: transform data as far upstream as possible and as far downstream as necessary.",
      keyPoints: [
        "Reduces Power BI model memory footprint and refresh duration.",
        "Creates reusable, version-controlled warehouse logic across BI tools.",
        "Simplifies downstream DAX measures into fast, readable aggregations.",
      ],
    },
  ],

  "advanced-analytics/advanced-dax": [
    {
      id: "iq-adv-2-1",
      question:
        "Your `Fact_Sales` table has both `Order_Date` and `Ship_Date`. How do you analyse revenue by both dates in Power BI without duplicating your `Dim_Date` table?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowledge of role-playing dimensions, inactive relationships (dotted lines), and `USERELATIONSHIP()` inside `CALCULATE()`.",
      sampleAnswer:
        "I keep one single `Dim_Date` table and create two relationships to `Fact_Sales`: an active solid relationship from `Dim_Date[Date]` to `Fact_Sales[Order_Date]`, and an inactive dotted relationship to `Fact_Sales[Ship_Date]`. Standard measures like `[Total Sales]` automatically use `Order_Date`. For shipped metrics, I write `Shipped Sales = CALCULATE([Total Sales], USERELATIONSHIP(Dim_Date[Date], Fact_Sales[Ship_Date]))`, which temporarily activates the Ship Date path only for that measure.",
      keyPoints: [
        "Create one active relationship (`Order_Date`) and one inactive relationship (`Ship_Date`).",
        "Activate the secondary path on demand with `CALCULATE(..., USERELATIONSHIP(...))`.",
        "Avoid duplicating `Dim_Date` unless you must slice by both dates independently on the same page.",
      ],
      quickCheck: {
        prompt: "Which DAX function activates an inactive (dotted) relationship inside a `CALCULATE` expression?",
        options: ["CROSSFILTER", "USERELATIONSHIP", "RELATEDTABLE"],
        correctIndex: 1,
        explanation:
          "`USERELATIONSHIP(Col1, Col2)` temporarily activates the specified inactive relationship for the duration of that `CALCULATE` evaluation.",
      },
    },
    {
      id: "iq-adv-2-2",
      question:
        "Explain 'Context Transition' in DAX. Why does wrapping a calculation in a Measure behave differently inside `SUMX` than writing the raw column formula directly?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Deep understanding of Row Context vs Filter Context and implicit `CALCULATE` around measure references.",
      sampleAnswer:
        "An iterator like `SUMX(Dim_Customer, ...)` creates a Row Context—it steps through `Dim_Customer` one row at a time, without filtering `Fact_Sales` by itself. If you write `SUM(Fact_Sales[Amount])` directly inside `SUMX`, there is no filter context on `Fact_Sales`, so every customer row gets the grand total! However, if you reference a Measure `[Total Sales]` (which has an implicit `CALCULATE` wrapped around it), DAX performs Context Transition: it converts the current row of `Dim_Customer` into an equivalent Filter Context, filtering `Fact_Sales` to just that customer's sales before summing.",
      keyPoints: [
        "Iterators (`SUMX`, `AVERAGEX`) create Row Context, which does not automatically filter related tables.",
        "Every Measure reference has an implicit `CALCULATE()`, triggering Context Transition.",
        "Context Transition turns current-row values into active filters—essential for per-customer or virtual-table math.",
      ],
      quickCheck: {
        prompt: "When you reference a Measure `[Total Sales]` inside `SUMX(Dim_Customer, [Total Sales])`, what does DAX implicitly wrap around `[Total Sales]`?",
        options: [
          "An implicit `CALCULATE()` causing Context Transition",
          "An implicit `ALL()` removing all slicers",
          "An implicit `DIVIDE()` by 100",
        ],
        correctIndex: 0,
        explanation:
          "Calling a measure inside a row context triggers implicit `CALCULATE()`, converting the row context into a filter context.",
      },
    },
    {
      id: "iq-adv-2-3",
      question:
        "When would you use virtual table functions like `SUMMARIZE` or `ADDCOLUMNS` inside a DAX measure instead of creating a physical Calculated Table?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding dynamic slicer responsiveness and VertiPaq memory efficiency.",
      sampleAnswer:
        "Physical Calculated Tables are computed only at data refresh time, so they ignore report slicers and consume extra RAM. Virtual tables built inside a `VAR` using `ADDCOLUMNS(SUMMARIZE(...), ...)` or `VALUES(...)` are evaluated dynamically at query time, respect every user slicer (like Year or Region), and avoid bloating the `.pbix` file. For example, to compute average monthly sales per customer dynamically, I build a virtual customer-month table inside `AVERAGEX`.",
      keyPoints: [
        "Virtual tables respond dynamically to report filters and slicers.",
        "Physical calculated tables consume RAM and stay static until refresh.",
        "Prefer `ADDCOLUMNS(VALUES(...), ...)` over adding calculated aggregations directly inside `SUMMARIZE`.",
      ],
    },
  ],

  "advanced-analytics/performance-optimisation": [
    {
      id: "iq-adv-3-1",
      question:
        "A Power BI report takes 12 seconds to load visuals and the `.pbix` file is 800 MB. Walk me through your systematic debugging and optimisation process.",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Structured workflow: Performance Analyzer first, then Data Model / Cardinality / VertiPaq compression, then DAX, then Visual count.",
      sampleAnswer:
        "I start with Power BI's Performance Analyzer (`View -> Performance Analyzer -> Start Recording -> Refresh Visuals`) to split each visual's delay into DAX Query time versus Visual Display time. For the 800 MB model size, I inspect column cardinality in the Fact table: dropping unused free-text notes, GUIDs, or millisecond timestamps—and splitting `DateTime` into separate `Date` and `Time` columns (or dropping Time)—usually cuts RAM dramatically because VertiPaq compresses based on unique values. I also disable `Auto date/time` in settings so hidden local date tables aren't generated for every date column, ensure a clean Star Schema, tune slow DAX measures, and reduce redundant visuals on crowded pages.",
      keyPoints: [
        "Diagnose first with Performance Analyzer (DAX Query vs Visual Display ms).",
        "Remove unused high-cardinality columns (timestamps, GUIDs, notes) to boost VertiPaq compression.",
        "Disable Auto Date/Time, split DateTime columns, and trim excess visuals per page.",
      ],
      quickCheck: {
        prompt: "Which change typically shrinks an oversized `.pbix` file's memory footprint the fastest?",
        options: [
          "Changing chart theme colours to grey",
          "Removing unused high-cardinality columns (GUIDs, millisecond timestamps, free text) from Fact tables",
          "Renaming report tabs",
        ],
        correctIndex: 1,
        explanation:
          "Power BI's VertiPaq engine compresses columns by unique value count (cardinality); dropping unused high-cardinality columns yields massive RAM savings.",
      },
    },
    {
      id: "iq-adv-3-2",
      question:
        "Why does turning off Power BI's 'Auto Date/Time' setting and splitting `DateTime` columns improve model performance?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding hidden date table bloat and column cardinality reduction.",
      sampleAnswer:
        "With `Auto date/time` enabled, Power BI silently creates a hidden calendar table in memory for every single date column across every table—which balloons model size when you have `Order_Date`, `Ship_Date`, `Created_At`, and `Updated_At`. Turning it off and using one dedicated `Dim_Date` table saves memory and keeps time intelligence clean. Similarly, a combined `DateTime` column across 5 million orders might have 5 million unique values, whereas splitting out `Date` (only ~1,095 unique values over 3 years) and dropping unused seconds compresses exponentially better.",
      keyPoints: [
        "Auto Date/Time generates hidden calendar tables for every date field, bloating RAM.",
        "One shared `Dim_Date` Star Schema dimension replaces hidden tables cleanly.",
        "Separating `Date` from `Time` slashes cardinality in Fact tables.",
      ],
      quickCheck: {
        prompt: "Which built-in Power BI Desktop tool breaks down exact millisecond load times for DAX Queries and Visual Displays?",
        options: ["Power Query Profiler", "Performance Analyzer", "Bookmark Navigator"],
        correctIndex: 1,
        explanation:
          "Performance Analyzer records DAX Query, Visual Display, and Other durations for every visual on a page.",
      },
    },
    {
      id: "iq-adv-3-3",
      question:
        "Why is putting 20+ visuals on a single Power BI page bad for performance, even if individual DAX measures are fast?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowledge of concurrent DAX query limits, rendering overhead, and UX focus.",
      sampleAnswer:
        "Every visual on a page (cards, slicers, charts, tables) generates at least one independent DAX query when the page loads or a slicer changes. Twenty visuals mean 20+ concurrent queries competing for CPU threads, plus browser/canvas rendering overhead for Visual Display. Keeping pages focused to ~6–8 high-value visuals and moving deeper breakdowns to tooltips or drill-through pages dramatically improves both responsiveness and clarity.",
      keyPoints: [
        "Each visual fires its own DAX query on page load and filter changes.",
        "Too many visuals queue CPU threads and slow Visual Display rendering.",
        "Use tooltips, Field Parameters, or drill-through pages to keep pages lean.",
      ],
    },
  ],

  "advanced-analytics/forecasting-fundamentals": [
    {
      id: "iq-adv-4-1",
      question:
        "Finance asks you for a simple, defensible baseline forecast of next month's retail sales without building a complex ML pipeline. How would you build and present it?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Respecting both seasonality and recent momentum, plus communicating a confidence range rather than a single false-precision point.",
      sampleAnswer:
        "I would build a Seasonal YoY Baseline forecast: take the same month last year (`Same_Month_Last_Year`) to capture annual seasonality, and multiply it by `(1 + Recent_3M_YoY_Growth_Rate)` to reflect current business momentum. Before computing it, I inspect history for one-off shocks like warehouse outages or unusual flash sales so they don't distort the baseline. I would also validate the method on historical months using MAPE (Mean Absolute Percentage Error) and present the output as a central estimate plus an upper/lower confidence range—for example, `$120K (expected range $110K–$130K)`.",
      keyPoints: [
        "Combine annual seasonality (same month last year) with recent YoY growth momentum.",
        "Clean or adjust for one-off historical anomalies (stockouts, outages) first.",
        "Backtest accuracy (e.g., MAPE) and present a confidence interval, not just a point number.",
      ],
      quickCheck: {
        prompt: "Last December's sales were `$100,000` and the recent 3-month YoY growth rate is `+10%`. Using the seasonal baseline formula, what is the point forecast for this December?",
        options: ["$103,000", "$110,000", "$120,000"],
        correctIndex: 1,
        explanation:
          "`$100,000 * (1 + 0.10) = $110,000`, combining December seasonality with the +10% YoY trend.",
      },
    },
    {
      id: "iq-adv-4-2",
      question:
        "Why should business forecasts always include an upper and lower confidence band instead of a single exact number?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Honest communication of uncertainty, inventory/budget risk planning, and stakeholder expectation management.",
      sampleAnswer:
        "Every forecast has inherent uncertainty from demand volatility, external competition, and macro shifts. Presenting a single number like `$124,500` creates an illusion of false precision—if actuals land at `$118,000`, stakeholders view the model as 'wrong' even if it was within normal variance. A shaded confidence band (say `$115K–$134K`) honestly communicates risk so Operations can plan safety stock for the upper bound and Finance can stress-test cash flow at the lower bound.",
      keyPoints: [
        "Avoids false precision and builds stakeholder trust.",
        "Enables scenario planning (best-case inventory vs conservative budget).",
        "Standard practice in Power BI Analytics Forecast and statistical models.",
      ],
      quickCheck: {
        prompt: "What happens if you feed an unflagged 2-week warehouse strike (zero sales) directly into an automated seasonal forecast?",
        options: [
          "The model may falsely predict a huge crash every year around those same calendar dates",
          "The forecast automatically deletes the outlier",
          "Forecast accuracy improves automatically",
        ],
        correctIndex: 0,
        explanation:
          "Seasonal models mistake unadjusted one-off disruptions for recurring seasonal dips unless flagged or smoothed.",
      },
    },
    {
      id: "iq-adv-4-3",
      question:
        "How do you evaluate whether your forecasting approach is actually accurate enough for the business?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Out-of-sample backtesting and standard forecast error metrics like MAPE or MAE.",
      sampleAnswer:
        "I never evaluate accuracy only on the data the model was fit on. Instead, I hold out the last 3–6 actual months (walk-forward backtesting), generate forecasts using only earlier data, and compare predictions against actuals using MAPE (Mean Absolute Percentage Error) or RMSE/MAE. I also compare my forecast against a naive baseline (such as 'same as last month' or 'same as last year')—if my model doesn't beat the naive baseline, it needs revision.",
      keyPoints: [
        "Backtest on held-out historical periods (walk-forward validation).",
        "Measure error with interpretable metrics like MAPE (%) or MAE ($/units).",
        "Benchmark against a simple naive forecast to prove added value.",
      ],
    },
  ],

  "advanced-analytics/business-intelligence": [
    {
      id: "iq-adv-5-1",
      question:
        "Walk me through the layers of a modern Business Intelligence (BI) architecture and where a Data Analyst's responsibilities fit.",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "End-to-end systems thinking: Source Systems -> ETL/ELT & Data Warehouse -> Semantic Layer -> Self-Serve Dashboards & Governance.",
      sampleAnswer:
        "A modern BI stack has four main layers: (1) Source Systems like CRM, ERP, and web/app event logs; (2) the Data Warehouse or Lakehouse (e.g., Snowflake, BigQuery, Microsoft Fabric), where ETL/ELT pipelines (SQL/dbt) clean, join, and store reliable tables; (3) the Semantic Layer (such as a Power BI Semantic Model), which defines the Star Schema relationships, certified DAX KPIs, and Row-Level Security; and (4) the Presentation Layer of dashboards, alerts, and self-serve reports. Data Analysts partner with Data Engineers on layer 2 requirements and typically own layers 3 and 4.",
      keyPoints: [
        "Four layers: Sources -> Warehouse/Lakehouse -> Semantic Layer -> Dashboards/Alerts.",
        "Clean and join heavy tables upstream in SQL/Warehouse; define business KPIs in the Semantic Layer.",
        "Certified semantic models prevent departments from inventing conflicting metrics.",
      ],
      quickCheck: {
        prompt: "In a mature BI architecture, where should heavy multi-million-row joins and data cleaning ideally happen?",
        options: [
          "Upstream in the Data Warehouse / SQL before Power BI connects",
          "Inside Power BI DAX Calculated Columns",
          "Manually in Excel every Monday morning",
        ],
        correctIndex: 0,
        explanation:
          "Doing heavy joins and cleaning upstream in SQL/the warehouse keeps BI models fast, governed, and reusable.",
      },
    },
    {
      id: "iq-adv-5-2",
      question:
        "Finance and Sales bring conflicting 'Total Revenue' numbers to the same executive meeting. How does BI governance ('Single Source of Truth') solve this?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Practical governance: certified datasets, shared metric definitions, and eliminating siloed Excel extracts.",
      sampleAnswer:
        "Conflicting numbers almost always happen because teams pull separate CSV/Excel exports and apply slightly different rules (e.g., Sales includes pending orders or taxes, while Finance excludes returns and discounts). To fix this, we establish a Single Source of Truth: align stakeholders on one documented definition of Net Revenue, encode it once as a certified measure inside a shared Power BI Semantic Model (or dbt/warehouse view), promote/certify that dataset in the BI workspace, and have all reports connect live to it instead of importing private copies.",
      keyPoints: [
        "Audit why the definitions differ (gross vs net, returns, cancelled orders, date basis).",
        "Codify one agreed KPI formula inside a centralized, certified Semantic Model.",
        "Connect departmental reports to the shared model rather than standalone CSVs.",
      ],
      quickCheck: {
        prompt: "Which Power BI security feature allows 10 regional managers to open the exact same report while seeing only their own region's rows?",
        options: [
          "Row-Level Security (RLS) using `USERPRINCIPALNAME()`",
          "Exporting 10 separate `.pbix` files and emailing them",
          "Turning off Cross-Filtering",
        ],
        correctIndex: 0,
        explanation:
          "RLS filters data dynamically based on the logged-in user's identity (`USERPRINCIPALNAME()`), avoiding duplicate reports.",
      },
    },
    {
      id: "iq-adv-5-3",
      question:
        "How would you implement Row-Level Security (RLS) in Power BI for a global sales team?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Dynamic RLS on Dimension tables using `USERPRINCIPALNAME()`, avoiding static roles per region.",
      sampleAnswer:
        "Instead of creating 20 separate static roles, I use Dynamic RLS. I ensure a mapping table or `Dim_Store` / `Dim_Employee` dimension includes the manager's corporate email (`Manager_Email`) and relates cleanly down to `Fact_Sales` via 1-to-Many single-direction filtering. In Power BI's Manage Roles, I create one `Regional_Manager` role with the DAX rule `[Manager_Email] = USERPRINCIPALNAME()`, test it using 'View as', and assign the sales security group to that role in Power BI Service.",
      keyPoints: [
        "Apply Dynamic RLS on Dimension tables so filters propagate cleanly to Fact tables.",
        "Use `USERPRINCIPALNAME()` instead of hardcoding individual emails into separate roles.",
        "Always validate roles using 'View as' before publishing to production.",
      ],
    },
  ],

  "advanced-analytics/ab-testing": [
    {
      id: "iq-adv-6-1",
      question:
        "Product wants to launch a new checkout flow on Monday and compare conversion this week vs last week instead of running an A/B test. Why is that risky, and how would you design the A/B test instead?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding confounding variables (seasonality, paydays, campaigns) and proper simultaneous randomised experimentation.",
      sampleAnswer:
        "Comparing before-vs-after fails to isolate cause and effect because external factors—such as payday timing, competitor promotions, ad spend shifts, or weather—change between weeks. Instead, I design a simultaneous 50/50 randomised A/B test where Control (A) sees the current checkout and Treatment (B) sees the new checkout at the exact same time. Before launching, I define one primary metric (Checkout Conversion Rate) plus guardrail metrics (Average Order Value, Refund Rate, Page Error Rate), calculate the required sample size, and run the test for at least 1–2 full weeks to capture both weekday and weekend behaviour.",
      keyPoints: [
        "Simultaneous randomisation controls for external time-based confounders.",
        "Define one Primary Metric + Guardrail Metrics before launch.",
        "Run for full weekly cycles (1–2+ weeks) and avoid peeking/stopping early.",
      ],
      quickCheck: {
        prompt: "Why should an A/B test typically run for at least 1 to 2 full weeks even if traffic looks large after 2 days?",
        options: [
          "To capture full weekday and weekend user behaviour cycles and avoid novelty/day-of-week bias",
          "Because SQL queries take 14 days to execute",
          "To artificially inflate the p-value",
        ],
        correctIndex: 0,
        explanation:
          "User intent and conversion differ markedly between weekdays and weekends; full weekly cycles prevent day-of-week distortion.",
      },
    },
    {
      id: "iq-adv-6-2",
      question:
        "In an A/B test, Variant B lifts 'Free Trial Signups' by +20% (`p = 0.01`), but 'Paid Conversions' drop by -15%. What happened, and what is your recommendation?",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Respecting guardrail metrics and optimizing for long-term business value rather than vanity top-of-funnel lifts.",
      sampleAnswer:
        "Variant B likely lowered friction or set misleading expectations that attracted low-intent users—inflating free signups while hurting actual paid revenue. Because our Paid Conversion guardrail metric dropped significantly, I would recommend NOT shipping Variant B as-is. Next, I would segment the funnel by traffic source and user cohort to see which audience caused the drop, and iterate on a version that clarifies value without sacrificing paid conversion quality.",
      keyPoints: [
        "Never ship a winner on a top-of-funnel metric if core business guardrails degrade.",
        "Guardrails (profit, retention, paid conversion, returns) protect against hollow lifts.",
        "Diagnose *why* low-intent signups increased before designing the next test.",
      ],
      quickCheck: {
        prompt: "In a 50/50 randomised A/B test, you inspect the SQL summary and see 58,000 users in Control (A) vs 42,000 in Treatment (B). What does this indicate?",
        options: [
          "Variant B is performing 16% better",
          "Sample Ratio Mismatch (SRM) — a tracking or randomisation bug that invalidates results until fixed",
          "Normal statistical significance",
        ],
        correctIndex: 1,
        explanation:
          "A large deviation from the intended 50/50 split (SRM) signals broken randomisation or logging loss, making test conclusions untrustworthy.",
      },
    },
    {
      id: "iq-adv-6-3",
      question:
        "Why is 'peeking'—checking an A/B test daily and stopping the moment `p < 0.05`—a serious analytical mistake?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding false-positive inflation (Type I error) from repeated significance testing.",
      sampleAnswer:
        "Standard p-value thresholds like `p < 0.05` assume you test once after reaching your pre-calculated sample size. If you peek every day and stop early whenever `p` dips below `0.05`, random noise gets multiple chances to cross the threshold—inflating your true false-positive rate well above 5% (often 20–30%). Always pre-commit to a sample size and duration before evaluating significance.",
      keyPoints: [
        "Repeated peeking inflates Type I error (false positives) far above 5%.",
        "Determine sample size (power analysis) and minimum duration upfront.",
        "Wait until the planned sample size and full weekly cycles complete before calling a winner.",
      ],
    },
  ],

  "advanced-analytics/advanced-reporting": [
    {
      id: "iq-adv-7-1",
      question:
        "A stakeholder asks for three nearly identical dashboard pages: one showing Revenue, one showing Gross Profit, and one showing Units Sold. How can you deliver all three on a single clean page in Power BI?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Practical knowledge of Power BI Field Parameters for dynamic metric/dimension switching.",
      sampleAnswer:
        "I would use **Field Parameters** (`Modeling -> New parameter -> Fields`). I add `[Total Revenue]`, `[Gross Profit]`, and `[Units Sold]` into one parameter, place it on the page as a clean segmented button slicer, and bind that parameter to the Trend Chart and Category Bar Chart Y-axes. Users can toggle between all three metrics live on one page—eliminating duplicate tabs, cutting maintenance in third, and keeping visual layouts consistent.",
      keyPoints: [
        "Use Power BI Field Parameters to let users switch measures or dimensions dynamically.",
        "Replaces multiple duplicate report pages with one flexible view.",
        "Ensure number formatting and titles adapt cleanly as the selected metric changes.",
      ],
      quickCheck: {
        prompt: "What is the primary benefit of using Field Parameters in Power BI reports?",
        options: [
          "Viewers can switch metrics or dimensions on the same visuals, eliminating duplicate pages",
          "It automatically replaces SQL databases",
          "It removes all NULLs from raw CSV files",
        ],
        correctIndex: 0,
        explanation:
          "Field Parameters dynamically swap measures or fields inside existing visuals via a slicer.",
      },
    },
    {
      id: "iq-adv-7-2",
      question:
        "How do you make reporting proactive so Operations managers don't have to manually open a dashboard every morning just to spot an issue?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Using automated Data-Driven Alerts, subscriptions, and exception-based reporting.",
      sampleAnswer:
        "I combine scheduled refreshes with Power BI Service **Data Alerts** and **Exception Reporting**. By pinning critical KPI cards (such as `Stockout_SKUs` or `Return_Rate %`) to a Power BI Dashboard and setting threshold alerts (e.g., notify Operations via email or Teams if `Stockout_SKUs > 10` after the 7 AM refresh), stakeholders are alerted only when action is needed. For Finance or leadership who want weekly snapshots, automated email subscriptions or paginated reports deliver consistent summaries on schedule.",
      keyPoints: [
        "Configure Data Alerts on pinned KPI cards/gauges for threshold breaches.",
        "Use Power Automate / Teams integration to route urgent operational alerts.",
        "Focus alerts on actionable exceptions rather than spamming daily 'everything is fine' emails.",
      ],
      quickCheck: {
        prompt: "How can Power BI notify an Operations manager automatically when `Return Rate` exceeds 5% after a scheduled refresh?",
        options: [
          "Data-driven Alerts configured on a pinned KPI/Gauge in Power BI Service",
          "Writing a Python `print()` statement inside Excel",
          "Changing bar chart colours to dark blue",
        ],
        correctIndex: 0,
        explanation:
          "Power BI Service supports automated threshold alerts on pinned KPI, card, and gauge tiles.",
      },
    },
    {
      id: "iq-adv-7-3",
      question:
        "When would you choose a Paginated Report instead of a standard interactive Power BI dashboard?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowing the boundary between interactive exploratory BI and pixel-perfect multi-page printable/exportable operational documents.",
      sampleAnswer:
        "Standard interactive dashboards are built for screen exploration and scroll inside fixed visual containers—so exporting a 500-row table to PDF cuts off rows. When Finance or Operations needs pixel-perfect, multi-page PDF/Excel exports—like monthly customer invoices, regulatory compliance packets, or full SKU inventory lists that print cleanly across pages with repeating headers—Paginated Reports are the right tool.",
      keyPoints: [
        "Interactive dashboards = visual exploration; Paginated Reports = pixel-perfect multi-page documents.",
        "Ideal for invoices, statements, and full-table PDF exports without truncated scrollbars.",
        "Avoid turning interactive dashboards into giant printable spreadsheets.",
      ],
    },
  ],

  "advanced-analytics/analytical-thinking": [
    {
      id: "iq-adv-8-1",
      question:
        "Overall website conversion rose from 4.0% to 4.5% this month, yet when you break it down, BOTH Mobile conversion and Desktop conversion actually fell. How is that possible, and what is it called?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Recognizing Simpson's Paradox, segment mix shifts, and why analysts never trust unsegmented aggregate averages alone.",
      sampleAnswer:
        "This is **Simpson's Paradox**, caused by a segment mix shift. Desktop converts much higher than Mobile (for example, 6% vs 2%). If Desktop's share of total traffic jumped sharply—say due to a B2B email campaign—while Mobile traffic dropped, the weighted overall average can rise from 4.0% to 4.5% even if Mobile fell from 2.2% to 2.0% and Desktop fell from 6.2% to 6.0%. That's why I always segment headline rates by key dimensions (device, channel, region, tenure) and inspect denominators before celebrating an overall lift.",
      keyPoints: [
        "Simpson's Paradox occurs when a trend in aggregated data reverses inside subgroups.",
        "Usually driven by changing subgroup weights (mix shift) in the denominator.",
        "Always check key segments (Device, Channel, Region) before concluding from overall averages.",
      ],
      quickCheck: {
        prompt: "Why must an analyst slice metrics by segments like Mobile vs Desktop even when an overall KPI average looks healthy?",
        options: [
          "Traffic mix shifts between segments can make an overall average rise while every underlying segment declines (Simpson's Paradox)",
          "Power BI refuses to render single-segment averages",
          "Segmenting removes duplicate primary keys from SQL",
        ],
        correctIndex: 0,
        explanation:
          "Aggregate averages are weighted by segment volume; mix shifts can mask real drops inside individual segments.",
      },
    },
    {
      id: "iq-adv-8-2",
      question:
        "Total e-commerce Revenue dropped 12% week-over-week. Walk me through how you use a KPI Tree to diagnose the root cause in minutes.",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Structured metric decomposition (`Revenue = Visitors * Conversion Rate * AOV`), checking internal vs external drivers, and falsifying hypotheses.",
      sampleAnswer:
        "First, I verify data freshness and tracking integrity so we aren't chasing a broken ETL pipeline. Next, I decompose Revenue using a KPI Tree: `Revenue = Visitors × Conversion Rate × Average Order Value (AOV)`. I compare each driver week-over-week and vs prior year: if Visitors and AOV are flat (0% change) while Conversion Rate dropped 12%, I immediately drill down into the checkout funnel by device and browser to see where users dropped off (e.g., an iOS payment bug). I also ask 'Compared to what?' and try to falsify my first hypothesis by checking region, product category, and promo calendars.",
      keyPoints: [
        "Verify data pipeline integrity first before diagnosing business drops.",
        "Decompose top metrics mathematically: `Revenue = Visitors × Conversion × AOV`.",
        "Isolate which branch moved, then segment by device, region, and channel.",
      ],
      quickCheck: {
        prompt: "Using `Revenue = Visitors × Conversion Rate × AOV`, if Visitors doubled (+100%) and Revenue stayed completely flat (0%), what happened to `Conversion Rate × AOV`?",
        options: [
          "It doubled (+100%)",
          "It fell by half (-50%)",
          "It stayed unchanged (0%)",
        ],
        correctIndex: 1,
        explanation:
          "Since `2.0 × 0.5 = 1.0`, doubling traffic with flat revenue means Conversion × AOV dropped by 50%.",
      },
    },
    {
      id: "iq-adv-8-3",
      question:
        "What does the question 'Compared to what?' mean in analytical thinking, and why do senior analysts ask it constantly?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Baseline discipline—evaluating numbers relative to benchmarks, control groups, or denominators rather than in isolation.",
      sampleAnswer:
        "A number without a comparison is meaningless on its own. Knowing '1,200 users churned' doesn't tell you if that's alarming unless you compare it to total active users (the denominator), last month's churn rate, last year's seasonal rate, or a control group. Asking 'Compared to what?' forces you to check baselines, denominators, and counterfactuals before jumping to conclusions.",
      keyPoints: [
        "Always check the denominator when evaluating counts or rates.",
        "Compare against prior periods (MoM/YoY), targets, industry benchmarks, or control groups.",
        "Prevents reacting to normal variance or volume changes.",
      ],
    },
  ],

  "advanced-analytics/data-driven-decision-making": [
    {
      id: "iq-adv-9-1",
      question:
        "A marketing manager asks you to remove Q2 data from an executive deck because a dip makes their campaign look bad. How do you handle this?",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Analytical integrity, objectivity, and constructive stakeholder communication without altering valid facts.",
      sampleAnswer:
        "I would politely decline to remove or alter valid Q2 data, because hiding inconvenient results undermines executive trust and leads to flawed future decisions. Instead, I would keep Q2 visible and partner with the manager to add transparent context—for example, annotating a known external disruption, separating test budget from core spend, or highlighting what we learned and changed in Q3. Integrity and objectivity are non-negotiable for an analyst.",
      keyPoints: [
        "Never cherry-pick, suppress, or alter valid historical data.",
        "Include transparent annotations explaining legitimate external context.",
        "Frame dips around lessons learned and corrective actions taken since.",
      ],
      quickCheck: {
        prompt: "What is the only acceptable response if a stakeholder asks you to hide a poor quarter's valid metrics?",
        options: [
          "Keep the valid data visible and transparently annotate any verified external context",
          "Delete those rows in SQL so the chart looks smooth",
          "Slightly adjust the numbers by 5% to avoid conflict",
        ],
        correctIndex: 0,
        explanation:
          "Objectivity and data integrity are foundational to trusted analytics; context should be explained, never falsified.",
      },
    },
    {
      id: "iq-adv-9-2",
      question:
        "Why is 'post-launch measurement' essential to Data-Driven Decision Making, and how do you track it?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Closing the Measure -> Decide -> Act -> Measure Again loop to prove business ROI.",
      sampleAnswer:
        "Analysis doesn't create value when a slide is presented—value happens when a decision is implemented and verified. Without post-launch measurement, an organisation never learns whether its predictions held true or if a change caused unintended side effects. After a decision launches (such as raising a free-shipping threshold from $15 to $25), I maintain a Decision Impact Log recording the baseline metrics, the expected target, and a 30-to-60-day review comparing Net Margin %, Conversion Rate, and AOV against baseline or a holdout group.",
      keyPoints: [
        "Close the loop: Evidence & Context -> Decision & Owner -> Post-Launch Review.",
        "Record baseline KPIs before launch so 30/60-day impact is verifiable.",
        "Track both target upside and potential side-effect guardrails.",
      ],
      quickCheck: {
        prompt: "What completes the Data-Driven Decision Making feedback loop after a recommended change goes live?",
        options: [
          "Measuring post-launch KPIs against the baseline to verify real business impact",
          "Deleting the old dashboard immediately",
          "Stopping metric collection for 6 months",
        ],
        correctIndex: 0,
        explanation:
          "Post-launch evaluation verifies whether the action achieved its intended goal and builds organisational learning.",
      },
    },
    {
      id: "iq-adv-9-3",
      question:
        "How do you balance quantitative data with qualitative domain expertise when helping leaders make a tough decision?",
      difficulty: "Advanced",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Pragmatic collaboration—recognizing data shows *what* happened while frontline domain experts often explain *why*.",
      sampleAnswer:
        "Data-driven does not mean ignoring human context. Quantitative data excels at showing *what* happened, how big the effect is, and where patterns hold across thousands of transactions. Frontline teams—like store managers, sales reps, or customer support—often know *why* something shifted (such as a local road closure or a competitor's store opening) before it's obvious in tables. I bring objective numbers to the table, ask domain owners what operational realities might explain anomalies, and combine both into a decision with clear ownership and a measurable follow-up date.",
      keyPoints: [
        "Data reveals scale and patterns; domain experts provide unmeasured operational context.",
        "Treat domain intuition as a hypothesis to test, not an excuse to ignore evidence.",
        "Align on an owner, timeline, and post-decision KPI check.",
      ],
    },
  ],
};
