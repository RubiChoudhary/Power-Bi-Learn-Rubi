import { Lesson } from "@/utils/types";

export const STORYTELLING_LESSONS: Lesson[] = [
  {
    id: "ds-1",
    slug: "choosing-the-right-chart",
    subjectId: "storytelling",
    title: "Choosing the Right Chart",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Every chart type answers a specific question. Choosing the right chart—line for time, bar for categories, scatter for relationships—lets readers understand your point in under 5 seconds.",
    whyItMatters:
      "Picking the wrong chart (like a pie chart for 12 months of sales) hides the insight and frustrates stakeholders.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Replacing a 12-slice pie chart of monthly sales with a clean Line Chart immediately revealed a sharp Q4 holiday spike.",
    },
    visual: {
      type: "comparison",
      title: "Chart Selection Cheat Sheet",
      caption: "Match your analytical question to the clearest visual.",
      items: [
        { label: "Change Over Time -> Line Chart", detail: "Monthly revenue, daily users." },
        { label: "Compare Categories -> Bar / Column", detail: "Sales by Region or Product.", highlight: true },
        { label: "Relationship (2 Numbers) -> Scatter", detail: "Ad Spend vs Revenue." },
        { label: "Distribution -> Histogram / Boxplot", detail: "Order value spread." },
      ],
    },
    stepByStep: [
      { stepTitle: "Ask: What am I comparing?", detail: "Time, Categories, Part-to-Whole, or Correlation?" },
      { stepTitle: "Pick the simplest chart", detail: "A 2D bar or line chart almost always beats exotic radar or 3D charts." },
    ],
    practicalExample: {
      title: "Question-to-Chart Mapping",
      language: "concept",
      code: `"How did revenue trend in 2026?"       -> Line Chart
"Which 5 products earned the most?"    -> Horizontal Bar Chart
"Does higher discount hurt profit?"    -> Scatter Plot
"What % of sales is Online vs Store?"  -> Donut (2 categories only) or Bar`,
      explanation: "Keep a simple mapping rule in mind before dragging visuals onto the canvas.",
    },
    commonMistakes: [
      { mistake: "Using 3D charts or Pie Charts with 10+ slices.", fix: "Never use 3D effects (they distort perspective); use Horizontal Bars for 4+ categories." },
    ],
    practiceExercise: {
      prompt: "You want to show how website traffic changed every week over the past 12 months. Which chart should you pick?",
      hint: "Time-series trend.",
      solution: "A **Line Chart**.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Best Chart Match",
      prompt: "Which chart is best for comparing `Revenue` across `15` different cities?",
      options: ["Horizontal Bar Chart", "Pie Chart", "Line Chart"],
      correctIndex: 0,
      revealExplanation: "Horizontal Bar Charts handle 15 category labels cleanly and allow instant length comparison.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which chart should you NEVER use for trends over 12 months?",
        options: ["Pie Chart", "Line Chart", "Column Chart"],
        correctIndex: 0,
        explanation: "Pie charts do not show chronological progression; use a Line Chart.",
      },
    ],
    keyTakeaways: [
      "Line = Time; Bar = Categories; Scatter = Correlation; Histogram = Distribution.",
      "Avoid 3D charts and crowded pie charts.",
    ],
  },
  {
    id: "ds-2",
    slug: "kpi-cards",
    subjectId: "storytelling",
    title: "KPI Cards",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "A **KPI Card** displays one headline number (like `\$1.42M Revenue`) paired with context (`+12.4% vs Last Year` or `Target: \$1.30M`) at the very top of a dashboard.",
    whyItMatters:
      "Busy executives look at the top row of KPI cards first to decide whether the business is healthy or needs attention.",
    realLifeExample: {
      industry: "Executive Dashboard",
      scenario:
        "A 4-card top row: `Total Revenue (\$1.4M, +12%)`, `Gross Margin (34.2%, +1.1pp)`, `Active Customers (18.4k, +8%)`, `Return Rate (3.1%, -0.4pp)`.",
    },
    visual: {
      type: "comparison",
      title: "Anatomy of a Great KPI Card",
      caption: "Number + Comparison + Clear Unit.",
      items: [
        { label: "1. Clear Label", detail: "e.g., 'Net Revenue (YTD)'" },
        { label: "2. Big Formatted Value", detail: "'$1.42M' (use K/M abbreviations, not $1,423,891.42!)", highlight: true },
        { label: "3. Context / Delta", detail: "'+12.4% vs PY' in green or red", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Format numbers cleanly", detail: "Use `$1.4M` or `$420K` instead of 9-digit strings." },
      { stepTitle: "Always include a comparison", detail: "A standalone number without prior-period or target context leaves users guessing." },
    ],
    practicalExample: {
      title: "KPI Delta Label in DAX",
      language: "dax",
      code: `Revenue YoY Label =
VAR Pct = [YoY Growth %]
RETURN
IF ( Pct >= 0, "+" & FORMAT(Pct, "0.0%"), FORMAT(Pct, "0.0%") ) & " vs PY"`,
      explanation: "Produces crisp `+12.4% vs PY` callouts right inside Power BI's New Card visual.",
    },
    commonMistakes: [
      { mistake: "Showing 10 decimal-heavy KPI cards with no YoY or target comparison.", fix: "Limit to 3–5 headline KPIs with clear `vs PY` or `vs Target` context." },
    ],
    practiceExercise: {
      prompt: "Which display is easier for a CEO to scan on a KPI card: `\$1,482,910.47` or `\$1.48M (+9.2% YoY)`?",
      hint: "Precision vs Clarity.",
      solution: "`\$1.48M (+9.2% YoY)`—rounded units with comparison context communicate immediately.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "KPI Card Essentials",
      prompt: "What is missing from a KPI card that only says `Orders: 4,210`?",
      options: [
        "Comparison context (e.g., vs last month or vs target)",
        "A 3D shadow",
        "A pie chart",
      ],
      correctIndex: 0,
      revealExplanation: "Without a benchmark or prior period, readers don't know if 4,210 is good or bad.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should KPI cards abbreviate large numbers (like `$2.4M` instead of `$2,418,392.15`)?",
        options: [
          "To reduce cognitive load so executives grasp the magnitude instantly",
          "Because Power BI cannot display commas",
          "To hide errors",
        ],
        correctIndex: 0,
        explanation: "Clean abbreviations speed up executive scanning.",
      },
    ],
    keyTakeaways: [
      "Pair every KPI card with a comparison (`vs PY` or `vs Target`).",
      "Use clean abbreviations (`$1.4M`, `42.5K`) and 3–5 cards max per page.",
    ],
  },
  {
    id: "ds-3",
    slug: "bar-and-column-charts",
    subjectId: "storytelling",
    title: "Bar & Column Charts",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Bar charts (horizontal) and Column charts (vertical) compare quantities across categories using bar length. **Always start the value axis at ZERO** so bar lengths stay honest!",
    whyItMatters:
      "Humans judge bar lengths with extreme accuracy—making bar/column charts the most reliable workhorse in analytics.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Sorting a Horizontal Bar Chart from highest to lowest revenue so the #1 and #2 products jump off the page instantly.",
    },
    visual: {
      type: "chart-bars",
      title: "Sorted Horizontal Bar Best Practice",
      caption: "Sort descending by value and highlight the leader or problem.",
      bars: [
        { label: "Electronics", value: 92, color: "#0B1F3A" },
        { label: "Furniture", value: 68, color: "#10B981" },
        { label: "Office Supplies", value: 45, color: "#64748B" },
        { label: "Accessories", value: 28, color: "#94A3B8" },
      ],
    },
    stepByStep: [
      { stepTitle: "Sort by value (highest first)", detail: "Unless categories have a natural order (like `Q1, Q2, Q3, Q4` or `Age 18-24, 25-34`)." },
      { stepTitle: "Start axis at 0", detail: "Truncating a bar chart's axis at 50 exaggerates tiny differences." },
    ],
    practicalExample: {
      title: "Bar vs Column Rule",
      language: "concept",
      code: `Column Chart (Vertical)   : Time buckets (Q1-Q4, 2023-2026) or <= 5 short labels
Bar Chart (Horizontal)    : 6+ categories or long product/city names`,
      explanation: "Horizontal bars prevent awkward diagonal text labels.",
    },
    commonMistakes: [
      { mistake: "Leaving bars sorted alphabetically (`Accessories, Electronics, Furniture`) instead of by value.", fix: "Sort descending by the metric unless the axis is chronological." },
    ],
    practiceExercise: {
      prompt: "Why should a Bar Chart's numeric axis ALWAYS start at `0`?",
      hint: "Think about visual distortion.",
      solution: "Because readers compare bar *lengths*. Starting at 90 makes 100 look twice as big as 95, which is misleading!",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Spot the Misleading Chart",
      prompt: "Store A sold 98 units and Store B sold 96 units, yet Store A's bar looks 3x taller because the Y-axis starts at `95`. What is this error?",
      options: [
        "Truncated Y-axis (bar charts must start at 0)",
        "Too many gridlines",
        "Missing legend",
      ],
      correctIndex: 0,
      revealExplanation: "Bar/column charts must always start at 0 to represent magnitudes honestly.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "How should you normally sort a Bar Chart of Sales by Product?",
        options: [
          "Descending by Sales (largest at top)",
          "Alphabetically A–Z",
          "Randomly",
        ],
        correctIndex: 0,
        explanation: "Sorting by value reveals leaders and laggards immediately.",
      },
    ],
    keyTakeaways: [
      "Always start Bar/Column axes at 0.",
      "Sort by value descending and use Horizontal Bars for long labels.",
    ],
  },
  {
    id: "ds-4",
    slug: "line-charts",
    subjectId: "storytelling",
    title: "Line Charts",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Line charts connect continuous data points over time (days, weeks, months, years) to show direction, speed of growth, seasonality, and sudden drops.",
    whyItMatters:
      "Line charts are the universal way to show trends, forecasts, and Target vs Actual over time.",
    realLifeExample: {
      industry: "SaaS",
      scenario:
        "Plotting 2026 Monthly Recurring Revenue (solid Navy line) against 2025 MRR (dashed grey line) to show steady YoY acceleration.",
    },
    visual: {
      type: "comparison",
      title: "Line Chart Design Rules",
      caption: "Keep lines clean and readable.",
      items: [
        { label: "Max 3–4 lines per chart", detail: "More than 4 lines creates 'spaghetti charts'." },
        { label: "Direct end-labels", detail: "Label the end of each line instead of forcing eyes to hunt a legend.", highlight: true },
        { label: "Chronological X-axis", detail: "Always Left-to-Right from oldest to newest." },
      ],
    },
    stepByStep: [
      { stepTitle: "Put Time on the X-axis", detail: "Never use a line chart for unordered categories like `Apple, Banana, Orange`." },
      { stepTitle: "Highlight key events", detail: "Add a reference line or annotation when a price change or campaign launched." },
    ],
    practicalExample: {
      title: "Actual vs Target Line Chart",
      language: "concept",
      code: `Series 1: Actual Revenue  -> Solid Emerald Green line (3px)
Series 2: Budget Target   -> Dashed Slate Grey line (2px)`,
      explanation: "Using solid vs dashed lines creates instant visual hierarchy.",
    },
    commonMistakes: [
      { mistake: "Using a Line Chart for unrelated categories (e.g., `North, South, East, West`).", fix: "Use a Bar Chart for categories; reserve Line Charts for ordered time/numeric sequences." },
    ],
    practiceExercise: {
      prompt: "You have 12 regional sales lines on one Line Chart and it looks like tangled spaghetti. How do you fix it?",
      hint: "Focus or Small Multiples.",
      solution: "Show Top 3 regions + 'Others', use Small Multiples (1 mini chart per region), or highlight 1 selected region in colour and keep the rest light grey.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Line Chart Rule",
      prompt: "What happens if you plot `North, South, East, West` on a Line Chart?",
      options: [
        "It implies a fake continuous progression between unrelated regions",
        "It automatically converts to a map",
        "It speeds up DAX",
      ],
      correctIndex: 0,
      revealExplanation: "Lines imply continuity—use Bar Charts for discrete categories.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "How many lines should a single Line Chart typically display before becoming hard to read?",
        options: ["1 to 4 lines max", "15 lines", "25 lines"],
        correctIndex: 0,
        explanation: "Keeping to 1–4 lines prevents spaghetti-chart clutter.",
      },
    ],
    keyTakeaways: [
      "Use Line Charts for continuous time trends, sorted oldest to newest.",
      "Limit to 1–4 lines and use solid vs dashed styles for Actual vs Target.",
    ],
  },
  {
    id: "ds-5",
    slug: "pie-and-donut-charts",
    subjectId: "storytelling",
    title: "Pie & Donut Charts",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Pie and Donut charts show **Part-to-Whole** shares summing to 100%. Because human eyes struggle to compare angles, they work best ONLY when you have **2 to 3 categories** (like `Mobile 68%` vs `Desktop 32%`).",
    whyItMatters:
      "Knowing when NOT to use a pie chart is a hallmark of a trained Data Analyst.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "A clean Donut chart showing `New Customers (35%)` vs `Returning Customers (65%)` with `Total Orders` placed inside the centre hole.",
    },
    visual: {
      type: "comparison",
      title: "Good vs Bad Pie/Donut Usage",
      caption: "2–3 slices = great; 6+ slices = switch to a Bar Chart!",
      items: [
        { label: "Good: 2–3 clear categories", detail: "Online (64%) vs In-Store (36%).", highlight: true },
        { label: "Bad: 8+ categories", detail: "Tiny slivers force readers to read a legend." },
      ],
    },
    stepByStep: [
      { stepTitle: "Check slice count", detail: "If more than 3–4 slices, switch to a Horizontal Bar Chart." },
      { stepTitle: "Put % labels directly on slices", detail: "Never force readers to match 7 colours to a legend." },
    ],
    practicalExample: {
      title: "Donut Centre KPI Trick in Power BI",
      language: "concept",
      code: `1. Donut Chart: Legend = Channel, Values = [Total Revenue]
2. Place a transparent Card visual in the centre hole showing [Total Revenue]`,
      explanation: "Uses the empty centre space purposefully.",
    },
    commonMistakes: [
      { mistake: "Using a Donut chart where slices do NOT add up to 100% of a meaningful whole.", fix: "Only use Pie/Donut for mutually exclusive parts of 100%." },
    ],
    practiceExercise: {
      prompt: "You want to show market share across `10` smartphone brands. Should you use a Pie Chart or a Horizontal Bar Chart?",
      hint: "10 slices!",
      solution: "A **Horizontal Bar Chart**—10 pie slices are nearly impossible to compare accurately.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Slice Limit",
      prompt: "What is the maximum recommended number of categories in a Pie or Donut chart?",
      options: ["2 to 4 categories", "12 categories", "20 categories"],
      correctIndex: 0,
      revealExplanation: "Beyond 3–4 slices, bar charts are far easier to read.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "When is a Donut chart genuinely effective?",
        options: [
          "Showing 2–3 part-to-whole categories summing to 100%",
          "Comparing 15 products",
          "Showing daily stock prices over 2 years",
        ],
        correctIndex: 0,
        explanation: "Binary or 3-way part-to-whole splits look clean in a Donut chart.",
      },
    ],
    keyTakeaways: [
      "Reserve Pie/Donut charts for 2–4 categories summing to 100%.",
      "Switch to a Horizontal Bar Chart for 5+ categories.",
    ],
  },
  {
    id: "ds-6",
    slug: "tables-and-matrices",
    subjectId: "storytelling",
    title: "Tables & Matrices",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "A **Table** shows flat rows and columns (like a detailed invoice list), while a **Matrix** cross-tabulates rows AND columns with expandable subtotals—just like an Excel PivotTable.",
    whyItMatters:
      "Charts show the big picture, while Tables/Matrices let Finance and Operations verify exact numbers.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "A Matrix with `Category -> Subcategory` on rows, `Quarter` on columns, and conditional Data Bars on `Profit Margin %`.",
    },
    visual: {
      type: "comparison",
      title: "Making Tables Scannable",
      caption: "Add visual cues inside tables so numbers don't blur together.",
      items: [
        { label: "Right-align numbers, Left-align text", detail: "Aligns decimal points cleanly." },
        { label: "Data Bars / Background Heat", detail: "Highlights high/low values inside cells.", highlight: true },
        { label: "Consistent decimal places", detail: "Keep `$1,240` or `14.2%` uniform down the column." },
      ],
    },
    stepByStep: [
      { stepTitle: "Add Conditional Formatting", detail: "In Power BI: Format -> Cell elements -> Data bars or Font colour." },
      { stepTitle: "Limit columns", detail: "Keep dashboard tables to 5–7 essential columns." },
    ],
    practicalExample: {
      title: "Table Alignment Standard",
      language: "concept",
      code: `Text Columns (Customer, Category) -> Left-aligned
Numeric Columns (Sales, Margin %) -> Right-aligned (tabular figures)`,
      explanation: "Proper alignment makes scanning 20 rows effortless.",
    },
    commonMistakes: [
      { mistake: "Putting a 25-column raw table at the top of an executive dashboard.", fix: "Put summary KPIs & charts at the top, and concise Tables/Matrices at the bottom or on a drill-through page." },
    ],
    practiceExercise: {
      prompt: "When should you choose a **Matrix** over a plain **Table** in Power BI?",
      hint: "Expandable hierarchy + cross-tab columns.",
      solution: "When you want grouped/expandable rows (`Category -> Product`) and/or values split across columns (`Q1, Q2, Q3, Q4`).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Table Polish",
      prompt: "Which Conditional Formatting option draws mini horizontal bars inside a Power BI Matrix column?",
      options: ["Data bars", "Gridlines", "Word wrap"],
      correctIndex: 0,
      revealExplanation: "Data bars let readers spot the largest rows visually inside a table.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "How should numeric columns be aligned in a professional data table?",
        options: ["Right-aligned", "Left-aligned", "Randomly"],
        correctIndex: 0,
        explanation: "Right-aligning numbers lines up ones, tens, and decimals cleanly.",
      },
    ],
    keyTakeaways: [
      "Use Tables for flat details and Matrices for grouped cross-tabs.",
      "Right-align numbers and add subtle Data Bars for fast scanning.",
    ],
  },
  {
    id: "ds-7",
    slug: "trend-analysis",
    subjectId: "storytelling",
    title: "Trend Analysis",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Trend analysis looks at how a metric moves over time to separate **long-term direction** (upward/downward), **seasonality** (repeating holiday or weekend peaks), and **one-off spikes/dips**.",
    whyItMatters:
      "Without separating seasonality from real growth, teams panic every January after December holidays!",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Overlaying a 3-Month Moving Average on noisy daily sales revealed steady +15% underlying growth despite weekend dips.",
    },
    visual: {
      type: "comparison",
      title: "3 Components of Any Time Trend",
      caption: "Look for all three before explaining a chart.",
      items: [
        { label: "Overall Trend", detail: "Long-term upward or downward slope.", highlight: true },
        { label: "Seasonality", detail: "Predictable repeating cycles (weekends, Q4 holidays).", highlight: true },
        { label: "Anomalies / Shocks", detail: "One-time outage, viral post, or flash sale." },
      ],
    },
    stepByStep: [
      { stepTitle: "Smooth noisy daily data", detail: "Use a 7-day or 3-month moving average." },
      { stepTitle: "Always compare same-season periods", detail: "Compare Nov 2026 to Nov 2025 (YoY), not just Oct 2026." },
    ],
    practicalExample: {
      title: "7-Day Moving Average in SQL",
      language: "sql",
      code: `SELECT
  order_date,
  daily_sales,
  AVG(daily_sales) OVER (ORDER BY order_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS ma_7d
FROM daily_summary;`,
      explanation: "Smooths out weekday-vs-weekend noise in one window function.",
    },
    commonMistakes: [
      { mistake: "Declaring a 'trend' from just 2 data points.", fix: "Look at at least 6–12 periods to distinguish a real trend from noise." },
    ],
    practiceExercise: {
      prompt: "Every Saturday, gym check-ins drop 40% and rebound every Monday. Is that a downward trend or seasonality?",
      hint: "Does it repeat predictably every week?",
      solution: "**Seasonality** (a predictable weekly cycle).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Smoothing Noise",
      prompt: "What is the simplest way to reveal the underlying trend in noisy daily sales data?",
      options: [
        "Plot a 7-day or 30-day Moving Average",
        "Delete weekends",
        "Switch to a Pie Chart",
      ],
      correctIndex: 0,
      revealExplanation: "A moving average smooths short-term spikes and reveals the true direction.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why do retail analysts compare December sales to last December (YoY) rather than November?",
        options: [
          "To account for holiday seasonality",
          "Because November has 30 days",
          "Because SQL requires it",
        ],
        correctIndex: 0,
        explanation: "YoY comparisons control for seasonal holiday peaks.",
      },
    ],
    keyTakeaways: [
      "Separate Trend, Seasonality, and One-Off Anomalies.",
      "Use Moving Averages and YoY comparisons for honest trend reading.",
    ],
  },
  {
    id: "ds-8",
    slug: "dashboard-layouts",
    subjectId: "storytelling",
    title: "Dashboard Layouts",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "A great dashboard layout guides the reader's eyes naturally from **top-left to bottom-right** (the F-pattern / Z-pattern), grouping related slicers and charts into a balanced grid.",
    whyItMatters:
      "Even accurate data feels overwhelming when charts are scattered randomly with uneven gaps.",
    realLifeExample: {
      industry: "SaaS",
      scenario:
        "Header bar (Title + 3 Slicers) -> Row 1 (4 equal KPI Cards) -> Row 2 (2/3 Trend Line + 1/3 Top Segments Bar) -> Row 3 (Actionable Table).",
    },
    visual: {
      type: "flow",
      title: "The Classic SaaS Dashboard Grid",
      caption: "12-column responsive grid structure.",
      items: [
        { label: "Header Bar", detail: "Report Title + Global Slicers + Reset Button" },
        { label: "Row 1: 4 KPI Cards", detail: "Equal widths, top-level metrics", highlight: true },
        { label: "Row 2: Primary Charts", detail: "Trend Line (left) + Category Bar (right)", highlight: true },
        { label: "Row 3: Detail / Matrix", detail: "Granular breakdown" },
      ],
    },
    stepByStep: [
      { stepTitle: "Sketch on paper first", detail: "Draw 4–5 boxes before touching Power BI." },
      { stepTitle: "Keep consistent margins (16px–24px)", detail: "White space is not wasted space—it makes dashboards breathable." },
    ],
    practicalExample: {
      title: "Layout Proportions",
      language: "concept",
      code: `Top 15%    : Header + Slicers
Next 20%   : 4 KPI Cards
Middle 40% : 2 Main Analytical Charts
Bottom 25% : Summary Matrix or Insights`,
      explanation: "This 15/20/40/25 split works cleanly on almost any 16:9 screen.",
    },
    commonMistakes: [
      { mistake: "Squeezing charts edge-to-edge with zero padding.", fix: "Leave consistent breathing room between cards." },
    ],
    practiceExercise: {
      prompt: "Where do users' eyes naturally look FIRST when opening a dashboard?",
      hint: "Top-left!",
      solution: "Top-left—so place your report title, primary filter, and #1 KPI card there.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Layout Rule",
      prompt: "Why is whitespace (padding between cards) important on a dashboard?",
      options: [
        "It reduces visual fatigue and separates distinct insights clearly",
        "It makes the file load slower",
        "It hides missing data",
      ],
      correctIndex: 0,
      revealExplanation: "Whitespace creates clear visual grouping and readability.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In the F-pattern / Z-pattern reading flow, where should your highest-priority KPIs sit?",
        options: ["At the top of the dashboard", "At the bottom-right corner", "On Page 4"],
        correctIndex: 0,
        explanation: "Readers scan top-left to top-right first.",
      },
    ],
    keyTakeaways: [
      "Sketch your grid first: Header -> KPIs -> Charts -> Detail.",
      "Use consistent spacing and generous whitespace.",
    ],
  },
  {
    id: "ds-9",
    slug: "colour-combinations",
    subjectId: "storytelling",
    title: "Colour Combinations & Accessibility",
    level: "Intermediate",
    estimatedMinutes: 6,
    simpleIntro:
      "In data visualisation, **colour is a signal, not decoration**. Use a calm neutral base (navy, slate grey, white) and save bright colours (emerald green, amber, red) for highlighting what matters.",
    whyItMatters:
      "Using 10 bright colours exhausts the eye and fails colour-blind readers (~8% of men). Restrained colour makes insights pop immediately.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "Colouring 7 normal bars in soft slate grey and highlighting ONLY the 1 underperforming region in coral red.",
    },
    visual: {
      type: "comparison",
      title: "The 60–30–10 Colour Rule",
      caption: "Our DataPath palette is a textbook example.",
      items: [
        { label: "60% Neutral Canvas", detail: "White (#FFFFFF) & Soft Grey (#F8FAFC)." },
        { label: "30% Primary Brand", detail: "Deep Navy (#0B1F3A) for headers, axes, primary bars.", highlight: true },
        { label: "10% Semantic Accent", detail: "Fresh Green (#10B981) for positive/target; Amber/Red for alerts.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Use colour purposefully", detail: "Green = Good/On-Target; Red = Alert/Below-Target; Grey = Context." },
      { stepTitle: "Check contrast & colour-blindness", detail: "Pair colour with icons/labels (`+12%` vs `-4%`), never rely on red/green alone." },
    ],
    practicalExample: {
      title: "Accessible Status Encoding",
      language: "concept",
      code: `Good : #10B981 + "▲ +12.4%"
Bad  : #EF4444 + "▼ -4.2%"`,
      explanation: "Adding `▲/▼` and `+/-` ensures colour-blind users read the status effortlessly.",
    },
    commonMistakes: [
      { mistake: "Colouring every bar in a bar chart a different rainbow colour when the X-axis already labels each bar.", fix: "Use ONE colour for all bars, or highlight only the leader/outlier." },
    ],
    practiceExercise: {
      prompt: "If all bars in a bar chart already have category names on the axis, should each bar be a different colour?",
      hint: "Does colour add new information here?",
      solution: "No! Using one uniform colour (or highlighting only the top/target bar) is much cleaner.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Accessibility Check",
      prompt: "How can you make a Red/Green KPI status readable for someone with red-green colour blindness?",
      options: [
        "Add directional arrows (`▲ / ▼`) and `+ / -` signs alongside the colour",
        "Make the font smaller",
        "Use neon green",
      ],
      correctIndex: 0,
      revealExplanation: "Double-encoding with shapes/text + colour guarantees accessibility.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In the 60-30-10 dashboard colour rule, what should occupy 60% of the visual space?",
        options: ["Clean neutral backgrounds (white / soft grey)", "Bright neon red", "12 rainbow gradients"],
        correctIndex: 0,
        explanation: "Neutral backgrounds let data and accent alerts stand out.",
      },
    ],
    keyTakeaways: [
      "Apply the 60-30-10 rule: Neutral base + Navy structure + Green/Alert accents.",
      "Double-encode status with `▲/▼` or text, not colour alone.",
    ],
  },
  {
    id: "ds-10",
    slug: "visual-hierarchy",
    subjectId: "storytelling",
    title: "Visual Hierarchy",
    level: "Intermediate",
    estimatedMinutes: 6,
    simpleIntro:
      "Visual hierarchy uses **size, weight, position, and contrast** to tell the reader what to look at 1st, 2nd, and 3rd—without needing a tour guide.",
    whyItMatters:
      "When every font size and card looks equally loud, nothing stands out.",
    realLifeExample: {
      industry: "Dashboard Design",
      scenario:
        "KPI value at `28px Bold Navy`, Card label at `12px Muted Grey`, and subtle `1px` borders—your eye lands on the KPI number instantly.",
    },
    visual: {
      type: "pyramid",
      title: "3 Levels of Typography Hierarchy",
      caption: "Clear size & contrast steps guide the eye.",
      items: [
        { label: "Level 1: Key Metric / Insight Title", detail: "Large, Bold, High Contrast (24–28px)", highlight: true },
        { label: "Level 2: Section Headers & Sub-KPIs", detail: "Medium weight (15–18px)" },
        { label: "Level 3: Axis Labels, Footnotes, Sources", detail: "Small, Muted Grey (11–12px)" },
      ],
    },
    stepByStep: [
      { stepTitle: "Dim supporting elements", detail: "Make gridlines, axis ticks, and borders soft light grey (`#E2E8F0`), never heavy black." },
      { stepTitle: "Emphasise the takeaway", detail: "Put the main insight in bold at the top of each card." },
    ],
    practicalExample: {
      title: "De-cluttering a Chart",
      language: "concept",
      code: `1. Remove heavy dark borders around bars
2. Soften gridlines to #E2E8F0 (or remove if data labels are on)
3. Bold the insight title`,
      explanation: "Removing 'chartjunk' dramatically increases the data-to-ink ratio.",
    },
    commonMistakes: [
      { mistake: "Making axis labels, gridlines, and titles all the exact same dark black weight.", fix: "Use muted grey (`#64748B`) for secondary labels so data stands out." },
    ],
    practiceExercise: {
      prompt: "If you turn ON exact Data Labels above every bar in a Bar Chart, do you still need heavy horizontal gridlines and a Y-axis?",
      hint: "Data-to-ink ratio!",
      solution: "Usually no—removing redundant gridlines and axis numbers makes the chart cleaner.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Contrast Priority",
      prompt: "Which element on a KPI card should have the LARGEST font size?",
      options: ["The KPI Value (e.g., $1.4M)", "The data source footnote", "The border"],
      correctIndex: 0,
      revealExplanation: "The primary metric should always dominate visually.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does 'high data-to-ink ratio' mean?",
        options: [
          "Minimising decorative clutter so most visual elements represent actual data",
          "Printing charts with more ink",
          "Using thicker 3D borders",
        ],
        correctIndex: 0,
        explanation: "Coined by Edward Tufte: strip away non-essential clutter so data shines.",
      },
    ],
    keyTakeaways: [
      "Control attention with size, weight, and colour contrast.",
      "Soften gridlines and mute secondary labels.",
    ],
  },
  {
    id: "ds-11",
    slug: "interactive-reports",
    subjectId: "storytelling",
    title: "Interactive Reports",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Interactive reports let users explore 'What if?' and 'Why?' themselves—through **Slicers**, **Cross-filtering**, **Drill-through**, **Tooltips**, and **View Toggle Buttons**.",
    whyItMatters:
      "One well-designed interactive Power BI report replaces 20 separate static Excel attachments.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Clicking 'Footwear' in the Category bar chart cross-filters the Monthly Trend and Top Stores table simultaneously.",
    },
    visual: {
      type: "flow",
      title: "Layers of Report Interactivity",
      caption: "Progressive disclosure: Overview -> Filter -> Hover -> Drill.",
      items: [
        { label: "1. Slicers", detail: "Filter whole page by Year, Region" },
        { label: "2. Cross-Filtering", detail: "Click any bar to filter sibling charts", highlight: true },
        { label: "3. Hover Tooltips", detail: "Reveal secondary metrics on hover" },
        { label: "4. Drill-Through", detail: "Jump to row-level details", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Prefer Cross-Filter over Cross-Highlight on cluttered bars", detail: "In Power BI, Format -> Edit Interactions -> Filter icon makes bars rescale cleanly." },
      { stepTitle: "Include a 'Reset Filters' button", detail: "Users love a 1-click escape back to the default view." },
    ],
    practicalExample: {
      title: "Dynamic Subtitle Showing Active Filters",
      language: "dax",
      code: `Active Filter Subtitle =
"Showing: " & SELECTEDVALUE(Dim_Date[Year], "All Years") &
" | " & SELECTEDVALUE(Dim_Store[Region], "All Regions")`,
      explanation: "Users always know what filters are active—even in screenshots!",
    },
    commonMistakes: [
      { mistake: "Adding so many popups and hidden buttons that users don't know where to click.", fix: "Keep main navigation obvious and add subtle helper text like `'Right-click a product to drill through'`." },
    ],
    practiceExercise: {
      prompt: "Why is a dynamic `SELECTEDVALUE` subtitle helpful on an interactive report?",
      hint: "What happens if someone takes a screenshot?",
      solution: "It documents which Year/Region filters were active right inside the visual header.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Progressive Disclosure",
      prompt: "What does 'Progressive Disclosure' mean in dashboard UX?",
      options: [
        "Show high-level KPIs first, and reveal deeper details via tooltips or drill-through when asked",
        "Show all 50 columns on Page 1",
        "Hide the dashboard title",
      ],
      correctIndex: 0,
      revealExplanation: "Progressive disclosure prevents overwhelm while keeping deep detail accessible.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which UX feature gives users a quick way back after clicking multiple slicers?",
        options: ["A 'Reset Filters' Bookmark button", "Deleting the report", "Turning off Slicers"],
        correctIndex: 0,
        explanation: "A Reset Filters bookmark restores the clean default view in one click.",
      },
    ],
    keyTakeaways: [
      "Use Slicers, Cross-filtering, Tooltips, and Drill-through for progressive disclosure.",
      "Add a dynamic filter subtitle and a Reset Filters button.",
    ],
  },
  {
    id: "ds-12",
    slug: "explaining-insights",
    subjectId: "storytelling",
    title: "Explaining Insights Clearly",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Numbers don't speak for themselves—**you** speak for the numbers. Explaining insights means translating a chart observation ('West dropped 18%') into the **Why** and **So What?**.",
    whyItMatters:
      "The difference between a junior reporter and a trusted analyst is explaining *what changed, why it matters, and what it means* in plain English.",
    realLifeExample: {
      industry: "Marketing",
      scenario:
        "Instead of saying 'Email open rate was 18%', say: 'Email open rate dropped from 24% to 18% after we changed subject lines to all-caps, costing ~400 fewer clicks.'",
    },
    visual: {
      type: "flow",
      title: "The 3-Part Insight Formula: What -> Why -> So What",
      caption: "Use this template for every dashboard annotation or email summary.",
      items: [
        { label: "1. What happened?", detail: "Mobile checkout conversion fell 6% in Q3" },
        { label: "2. Why did it happen?", detail: "iOS page load time jumped from 1.8s to 4.5s", highlight: true },
        { label: "3. So what? (Impact)", detail: "Costs an estimated $35,000/month in lost orders", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Lead with the headline", detail: "Put the main conclusion in the first sentence (BLUF: Bottom Line Up Front)." },
      { stepTitle: "Quantify the business impact", detail: "Translate % drops into dollars, hours, or customers." },
    ],
    practicalExample: {
      title: "Weak vs Strong Insight Summary",
      language: "concept",
      code: `Weak   : "Here is the Q3 Churn chart. Churn is 7.2%."
Strong : "Q3 Churn rose to 7.2% (+1.8pp), driven by Starter-plan users cancelling in Month 2—representing $18K in lost MRR."`,
      explanation: "The strong version gives the metric, the delta, the segment driver, and the dollar impact.",
    },
    commonMistakes: [
      { mistake: "Describing how you built the SQL query instead of what the data revealed.", fix: "Stakeholders care about business impact first; keep technical methodology in an appendix." },
    ],
    practiceExercise: {
      prompt: "Turn this raw observation into a 'What -> Why -> So What' insight: `Support tickets rose 25% on Tuesday; 80% were password-reset errors after Monday's app update.`",
      hint: "Include the numbers and impact.",
      solution: "'Support tickets spiked 25% on Tuesday (What), driven almost entirely by password-reset errors following Monday's app release (Why), creating a 4-hour backlog for the support team (So What).'",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "BLUF Principle",
      prompt: "What does 'BLUF' stand for in executive communication?",
      options: [
        "Bottom Line Up Front (lead with the main takeaway)",
        "Build Large Unfiltered Files",
        "Basic Linear User Flow",
      ],
      correctIndex: 0,
      revealExplanation: "Busy leaders want the main conclusion first, followed by supporting evidence.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What makes a data insight truly actionable for leadership?",
        options: [
          "Quantifying the business impact (dollars/customers) and root driver, not just reading a chart number",
          "Including 50 lines of SQL code in the email",
          "Using 6 font colours",
        ],
        correctIndex: 0,
        explanation: "Connecting metrics to drivers and dollar/customer impact drives decisions.",
      },
    ],
    keyTakeaways: [
      "Use the **What -> Why -> So What** structure.",
      "Lead with the Bottom Line Up Front (BLUF) and quantify impact.",
    ],
  },
  {
    id: "ds-13",
    slug: "presenting-recommendations",
    subjectId: "storytelling",
    title: "Presenting Recommendations",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "The final step of data storytelling is **Recommendation**: proposing concrete, realistic next actions backed by your data, plus how you will measure whether the action worked.",
    whyItMatters:
      "Insights without recommendations leave managers asking 'Okay, so what do we do now?' Recommendations turn you into a strategic partner.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "After showing that free shipping under \$15 loses money, recommending: 'Raise free-shipping threshold to \$25 and add a \"Add \$8 more for free shipping\" cart banner—projected +\$14K/month profit.'",
    },
    visual: {
      type: "flow",
      title: "Insight -> Recommendation -> Measurement",
      caption: "Close the loop on every presentation.",
      items: [
        { label: "1. Evidence", detail: "Orders < $15 have negative margin" },
        { label: "2. Concrete Action", detail: "Test $25 free-shipping threshold for 30 days", highlight: true },
        { label: "3. Success Metric", detail: "Track Net Margin % and Cart Abandonment Rate" },
      ],
    },
    stepByStep: [
      { stepTitle: "Propose 1–3 specific options", detail: "Keep recommendations practical and owned by a clear team." },
      { stepTitle: "Define how to measure success", detail: "Suggest a 2-week A/B test or KPI target to track after launch." },
    ],
    practicalExample: {
      title: "Executive Slide / Summary Template",
      language: "concept",
      code: `Finding        : 62% of returns come from 3 Apparel SKUs due to sizing mismatch.
Recommendation : Add a "Runs Small — Size Up" badge + size guide on those 3 product pages.
Expected Impact: Cut apparel return rate from 18% to ~11% within 60 days.`,
      explanation: "Clear, specific, measurable, and directly tied to the data.",
    },
    commonMistakes: [
      { mistake: "Giving vague advice like 'We should improve marketing.'", fix: "Be specific: 'Shift 20% of Display ad spend to Email Retargeting, which has 3x higher ROAS.'" },
    ],
    practiceExercise: {
      prompt: "Your analysis shows customers who don't use Feature X in Week 1 are 3x more likely to churn. Write a concrete recommendation.",
      hint: "What can Onboarding or Email do in Week 1?",
      solution: "Trigger an automated Day-2 onboarding email + in-app checklist guiding new users to try Feature X, and measure 30-day retention lift.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Strong vs Vague Recommendation",
      prompt: "Which recommendation is best for a stakeholder presentation?",
      options: [
        "Increase sales next quarter",
        "Focus Q4 promo budget on Top 5 high-margin Electronics SKUs, targeting +12% gross profit",
        "Make more Power BI pages",
      ],
      correctIndex: 1,
      revealExplanation: "It specifies WHAT to do, WHERE to focus, and HOW success is measured.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What should always accompany a business recommendation?",
        options: [
          "A clear metric/KPI to measure whether the action succeeded",
          "A 10-page raw CSV printout",
          "A pie chart",
        ],
        correctIndex: 0,
        explanation: "Defining how to measure success closes the analytics feedback loop.",
      },
    ],
    keyTakeaways: [
      "Pair every key finding with a specific, practical recommendation.",
      "Always state how you will measure the outcome.",
    ],
  },
];
