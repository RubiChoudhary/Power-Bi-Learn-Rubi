import { InterviewQuestion } from "@/utils/types";

export const STORYTELLING_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "storytelling/choosing-the-right-chart": [
    {
      id: "iq-ds-1-1",
      question:
        "A stakeholder asks you to visualise monthly revenue over the past 12 months and sends you a 12-slice pie chart as inspiration. How do you respond, and which chart do you recommend instead?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Ability to diplomatically push back on poor chart choices, explain why pie charts fail for time series, and map the analytical question to a clear visual.",
      sampleAnswer:
        "I would acknowledge their goal of tracking monthly performance and explain that pie charts compare parts of a static whole rather than change over time—and with 12 slices, angles become hard to compare. Instead, I would build a Line Chart with months ordered chronologically left-to-right so trends, seasonality, and peaks (like Q4) are immediately visible. If they also need to compare exact monthly totals side by side, a vertical Column Chart is a strong alternative.",
      keyPoints: [
        "Explain that pie charts cannot show chronological progression effectively.",
        "Recommend a Line Chart for continuous time-series trends (or Column Chart for discrete period comparisons).",
        "Frame the recommendation around helping stakeholders spot insights in seconds.",
      ],
      followUpTip:
        "Mention that you would keep the pie chart's intent (e.g., Q4's share of annual revenue) in mind and offer a KPI callout if they want part-to-whole context.",
      quickCheck: {
        prompt: "Which chart best answers: 'Does higher discount percentage reduce profit margin across orders?'",
        options: [
          "12-slice Pie Chart",
          "Scatter Plot",
          "Stacked Area Chart",
          "Radar Chart",
        ],
        correctIndex: 1,
        explanation:
          "A Scatter Plot displays the relationship (correlation) between two continuous numeric variables such as discount % and profit margin.",
      },
    },
    {
      id: "iq-ds-1-2",
      question:
        "How do you decide which chart type to use before building a visual in Excel, Power BI, or Tableau?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "A structured mental framework linking the business question (trend, comparison, correlation, distribution, part-to-whole) to simple 2D visuals.",
      sampleAnswer:
        "I start with the analytical question rather than the tool's visual gallery. If the question is about change over time, I choose a Line Chart. If it compares categories, I use a Bar or Column Chart—specifically a Horizontal Bar Chart when there are many categories or long labels. For relationships between two numeric metrics, I use a Scatter Plot; for spread and outliers, a Histogram or Boxplot; and for simple 2–3 category part-to-whole splits, a Donut or stacked bar.",
      keyPoints: [
        "Start from the business question: Time, Comparison, Relationship, Distribution, or Part-to-Whole.",
        "Prefer simple 2D charts over 3D or exotic visuals that distort perspective.",
        "Consider label length and category count (e.g., horizontal bars for 6+ categories).",
      ],
      followUpTip:
        "Avoid saying 'I pick whatever looks nicest'—interviewers want to hear that readability and perceptual accuracy drive chart selection.",
      quickCheck: {
        prompt: "You need to compare total sales across 18 cities with long names. Which visual works best?",
        options: [
          "Horizontal Bar Chart sorted descending",
          "3D Pie Chart",
          "Line Chart with cities on the X-axis",
        ],
        correctIndex: 0,
        explanation:
          "Horizontal Bar Charts prevent cramped diagonal labels and let readers compare 18 bar lengths accurately.",
      },
    },
    {
      id: "iq-ds-1-3",
      question:
        "Why are 3D charts and dual-axis charts often discouraged in business reporting?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding of visual perception distortion, cognitive load, and misleading scales.",
      sampleAnswer:
        "3D effects add perspective tilt and depth shading that distort bar heights and pie slice areas—making foreground slices look artificially larger. Dual-axis charts can also mislead readers if the two Y-axes use very different scales, creating fake intersections or exaggerating correlations. Unless both metrics clearly share a tight relationship and are colour-coded unambiguously, separate aligned charts or small multiples are safer.",
      keyPoints: [
        "3D perspective distorts lengths and angles, violating accurate visual encoding.",
        "Dual Y-axes can create artificial crossovers depending on axis bounds.",
        "Stacked/aligned separate charts are easier to interpret accurately.",
      ],
    },
  ],

  "storytelling/kpi-cards": [
    {
      id: "iq-ds-2-1",
      question:
        "A dashboard KPI card currently shows `Total Revenue: $1,482,910.47` with no other text. What is wrong with this card, and how would you redesign it?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Recognition that raw unformatted precision and missing comparison context slow down executive comprehension.",
      sampleAnswer:
        "There are two issues: excessive precision and zero context. Executives rarely need cents on a headline KPI, so `$1,482,910.47` creates visual noise; abbreviating it to `$1.48M` communicates magnitude instantly. More importantly, a standalone number doesn't tell the reader if performance is good or bad. I would pair `$1.48M` with a clear comparison delta—such as `+9.2% vs PY` or `104% of $1.42M Target`—plus a clear label like `Net Revenue (YTD)`.",
      keyPoints: [
        "Abbreviate large headline figures (`$1.48M` or `$420K`) to cut cognitive load.",
        "Always add benchmark context (`vs Prior Year`, `vs Last Month`, or `vs Target`).",
        "Include units and time-period clarity in the card title.",
      ],
      followUpTip:
        "If exact cents are needed for Finance reconciliation, note that you would put exact precision in a supporting table or tooltip rather than the headline KPI card.",
      quickCheck: {
        prompt: "What is the most critical element missing from a KPI card displaying only `Active Users: 18,400`?",
        options: [
          "A comparison benchmark (e.g., vs prior period or target)",
          "A 3D border shadow",
          "Four decimal places",
        ],
        correctIndex: 0,
        explanation:
          "Without a reference point like `+8.1% MoM` or `Target: 20K`, stakeholders cannot judge whether 18,400 is strong or concerning.",
      },
    },
    {
      id: "iq-ds-2-2",
      question:
        "How many KPI cards should typically appear in the top row of an executive dashboard, and how do you choose which metrics qualify?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Discipline in metric curation, understanding executive attention limits, and tying KPIs to business goals.",
      sampleAnswer:
        "I aim for 3 to 5 headline KPI cards in the top row—enough to cover core business health without turning the header into a wall of numbers. To select them, I align with the dashboard's primary decision-maker and balance volume with efficiency or quality metrics: for example, Revenue, Gross Margin %, Active Customers, and Return Rate. Putting 10–12 cards at the top dilutes focus and leaves less room for explanatory charts.",
      keyPoints: [
        "Limit top-row KPIs to 3–5 high-signal metrics.",
        "Pair growth/volume metrics (Revenue, Users) with health/guardrail metrics (Margin %, Return Rate).",
        "Every KPI should tie directly to an executive decision or goal.",
      ],
      quickCheck: {
        prompt: "In Power BI DAX, why would you format a KPI delta using `IF(Pct >= 0, \"+\" & FORMAT(...), FORMAT(...))`?",
        options: [
          "To make positive and negative variance immediately explicit alongside colour",
          "Because DAX cannot store negative numbers",
          "To force the card into a Pie Chart",
          "To remove all relationships in the data model",
        ],
        correctIndex: 0,
        explanation:
          "Explicit `+` and `-` prefixes help users read variance direction instantly and support colour-blind accessibility.",
      },
    },
    {
      id: "iq-ds-2-3",
      question:
        "When should a positive change on a KPI card be coloured red instead of green?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Business awareness that 'up' is not always 'good'—metric polarity matters.",
      sampleAnswer:
        "Whenever the metric is a cost, error, or risk indicator where an increase hurts the business—such as Customer Churn Rate, Product Return Rate, Cart Abandonment, or Average Resolution Time. A `+1.5pp` increase in Return Rate should be flagged in red or amber, while a `-0.4pp` drop is positive and coloured green. Defining metric polarity explicitly in KPI logic prevents confusing stakeholders.",
      keyPoints: [
        "Metric direction depends on business meaning, not just positive/negative math.",
        "Increases in churn, returns, defects, or cost are unfavourable (red/amber).",
        "Clearly label variance direction (`▲` / `▼`) alongside semantic colour.",
      ],
    },
  ],

  "storytelling/bar-and-column-charts": [
    {
      id: "iq-ds-3-1",
      question:
        "A colleague presents a vertical column chart comparing Store A (`98` units) and Store B (`96` units) with the Y-axis starting at `95`, making Store A look three times taller. Why is this problematic, and what is the rule?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Knowledge of the zero-baseline rule for bar/column charts and ability to spot misleading visual encoding.",
      sampleAnswer:
        "This is a truncated axis distortion. Human eyes judge bar and column charts by comparing total bar length from the baseline to the tip. Starting the Y-axis at 95 makes a tiny ~2% difference look like a 300% gap. Bar and column charts must always start their value axis at zero so lengths remain proportional to actual quantities. If subtle differences matter, show exact data labels or a variance chart (e.g., `% vs Target`) instead of truncating the bar axis.",
      keyPoints: [
        "Bar and column charts encode values via length, so the value axis must start at 0.",
        "Truncated axes exaggerate minor differences and erode stakeholder trust.",
        "Use data labels or a deviation-from-target bar chart if small variances need emphasis.",
      ],
      quickCheck: {
        prompt: "What visual error occurs when a Bar Chart's numeric axis starts at 50 instead of 0?",
        options: [
          "Bar lengths exaggerate differences and misrepresent proportions",
          "Categories automatically sort alphabetically",
          "The chart turns into a histogram",
        ],
        correctIndex: 0,
        explanation:
          "Because viewers compare bar lengths directly, a non-zero baseline breaks proportional comparison.",
      },
    },
    {
      id: "iq-ds-3-2",
      question:
        "When should you choose a Horizontal Bar Chart over a Vertical Column Chart, and how should bars be ordered?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Practical layout judgment around label readability and sorting logic.",
      sampleAnswer:
        "I use Vertical Column Charts when categories have a natural chronological or ordinal flow—like `Q1, Q2, Q3, Q4` or age brackets—or when there are 5 or fewer short labels. I switch to a Horizontal Bar Chart whenever there are 6+ categories or long category names (such as product names or cities), because horizontal text reads naturally without diagonal rotation. Unless categories have an inherent order, I always sort bars descending by metric value rather than alphabetically so leaders and laggards stand out immediately.",
      keyPoints: [
        "Vertical Columns for time/ordinal buckets or <= 5 short labels; Horizontal Bars for 6+ or long labels.",
        "Sort descending by value for nominal categories; preserve natural order for time/age ranges.",
        "Avoid angled or truncated axis labels.",
      ],
      followUpTip:
        "Mention placing 'Other' or 'Unknown' categories at the bottom even if their summed value is large, so real business categories remain ranked cleanly.",
      quickCheck: {
        prompt: "How should a Horizontal Bar Chart of Sales by Product Category normally be sorted?",
        options: [
          "Alphabetically from A to Z",
          "Descending by Sales (highest at the top)",
          "By the number of characters in the category name",
        ],
        correctIndex: 1,
        explanation:
          "Sorting descending by the metric lets readers spot top and bottom performers at a glance.",
      },
    },
    {
      id: "iq-ds-3-3",
      question:
        "How do you handle a bar chart where one outlier category is 20x larger than the remaining 10 categories, making the smaller bars almost invisible?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Creative yet honest visual problem-solving without resorting to misleading axis truncation.",
      sampleAnswer:
        "First, I keep the zero baseline intact rather than cutting the axis. To show both the dominant category and the detail among smaller categories, I can either: (1) split the view into a top KPI callout for the dominant category plus a bar chart of the remaining segments, (2) use a two-panel or zoomed inset chart clearly labelled as a subset, or (3) switch to a % share or log scale only for technical audiences who understand logarithmic intervals. In executive reporting, splitting out the outlier or grouping small tail items is usually clearest.",
      keyPoints: [
        "Never break the zero baseline silently on a standard bar chart.",
        "Consider separating the dominant segment into a callout or using a clear subset breakdown.",
        "Add exact data labels so small bars remain readable.",
      ],
    },
  ],

  "storytelling/line-charts": [
    {
      id: "iq-ds-4-1",
      question:
        "You have to plot monthly revenue for 12 different sales regions on a single Line Chart, and it looks like an unreadable 'spaghetti chart'. How do you fix it?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Concrete de-cluttering techniques: small multiples, grey-plus-highlight, top-N grouping, or interactive filtering.",
      sampleAnswer:
        "I never leave 12 brightly coloured lines overlapping on one axis. Depending on the goal, I use one of three fixes: (1) Highlight + Context—colour only the 1–2 focus regions (e.g., top performer and lagging region) in bold navy/coral and push the other 10 lines to soft light grey; (2) Small Multiples (trellis chart)—give each region its own mini line chart sharing the same Y-axis scale; or (3) Top 3 Regions plus an aggregated 'All Other' line, paired with a region slicer if the report is interactive.",
      keyPoints: [
        "Limit a single line chart to 1–4 distinct highlighted lines.",
        "Use Small Multiples with a shared Y-axis scale to compare many regions cleanly.",
        "Use 'grey-out context + 1 highlight colour' or Top-N grouping with a slicer.",
      ],
      followUpTip:
        "Emphasise keeping a shared Y-axis scale in Small Multiples so readers don't misread a flat small region as equal to a huge one.",
      quickCheck: {
        prompt: "What happens if you plot unordered discrete categories like `North, South, East, West` on a Line Chart?",
        options: [
          "The connecting lines falsely imply continuous movement or progression between unrelated categories",
          "Power BI automatically converts it into a map",
          "It calculates a moving average automatically",
        ],
        correctIndex: 0,
        explanation:
          "Lines visually encode continuity and rate of change; discrete categories belong in a Bar or Column Chart.",
      },
    },
    {
      id: "iq-ds-4-2",
      question:
        "What formatting choices make an Actual vs Budget Line Chart immediately readable without forcing the viewer to look back and forth at a legend?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Attention to direct labelling, line-style hierarchy (solid vs dashed), and event annotations.",
      sampleAnswer:
        "First, I establish visual hierarchy using line styles: a thicker solid line (e.g., 3px Navy or Emerald) for Actuals and a thinner dashed slate-grey line for Budget/Target. Second, I place direct end-labels at the right end of each line instead of a detached legend at the top or bottom, which eliminates eye-ping-ponging. Finally, I add subtle vertical reference markers or annotations for key business events—such as a price change or holiday campaign—so sudden slope changes are immediately explained.",
      keyPoints: [
        "Distinguish Actual vs Target using solid vs dashed lines and stroke weight.",
        "Use direct end-labels instead of a distant legend when possible.",
        "Annotate major inflection points (campaigns, outages, price changes).",
      ],
      quickCheck: {
        prompt: "What is the recommended maximum number of lines on a single Line Chart before readability degrades?",
        options: ["1 to 4 lines", "8 to 10 lines", "15 to 20 lines"],
        correctIndex: 0,
        explanation:
          "Keeping a single chart to 1–4 lines prevents overlapping 'spaghetti chart' clutter.",
      },
    },
  ],

  "storytelling/pie-and-donut-charts": [
    {
      id: "iq-ds-5-1",
      question:
        "When is it actually appropriate to use a Pie or Donut chart in a professional dashboard, and when should you avoid it?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Nuanced understanding—knowing the 2–4 slice part-to-whole rule rather than repeating 'never use pie charts' blindly.",
      sampleAnswer:
        "Human eyes are poor at comparing slice angles and areas, so pie and donut charts fail when there are many categories or close values. However, they work genuinely well for simple Part-to-Whole comparisons with 2 to 3 (at most 4) mutually exclusive categories that sum to 100%—for example, `Returning Customers (65%) vs New Customers (35%)` or `Mobile vs Desktop`. A Donut chart also lets you place the total KPI in the centre hole. Once you hit 5+ categories, or want precise ranking, a sorted Horizontal Bar Chart is far clearer.",
      keyPoints: [
        "Valid only for mutually exclusive parts summing to 100%.",
        "Best with 2–3 slices (max 4); switch to Horizontal Bars for 5+ categories.",
        "Put category and % labels directly on slices instead of using a colour legend.",
      ],
      quickCheck: {
        prompt: "Which scenario is appropriate for a Donut Chart?",
        options: [
          "Showing Online (64%) vs In-Store (36%) share of total orders with Total Orders in the centre",
          "Comparing revenue across 14 product subcategories",
          "Tracking daily website sessions over 90 days",
        ],
        correctIndex: 0,
        explanation:
          "A 2-category part-to-whole split summing to 100% is the ideal use case for a Donut Chart.",
      },
    },
    {
      id: "iq-ds-5-2",
      question:
        "A marketing manager sends a Pie Chart where slices show conversion rates for 4 different channels (`Email 12%`, `Paid Search 8%`, `Social 5%`, `Display 3%`). Why is this technically wrong?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Checking the mathematical validity of part-to-whole visuals—rates/averages do not sum to a meaningful 100% whole.",
      sampleAnswer:
        "Conversion rates are independent ratios, not parts of a shared 100% total (`12% + 8% + 5% + 3% = 28%`, not 100%). Plotting rates in a pie chart misleads readers into thinking Email represents `12/28` of total conversions. Each channel's conversion rate should instead be plotted on a sorted Horizontal Bar Chart starting at 0% so each rate is compared honestly by length.",
      keyPoints: [
        "Pie/Donut charts require additive counts or sums that equal 100% of one whole.",
        "Never put independent rates, averages, or overlapping segments into a pie chart.",
        "Use a sorted Bar Chart for comparing rates across channels.",
      ],
      quickCheck: {
        prompt: "Why should you avoid placing a Pie Chart with 9 slices and a side legend on an executive report?",
        options: [
          "Readers struggle to compare narrow slice angles and have to hunt back and forth between colours and the legend",
          "Pie charts cannot display percentages in BI tools",
          "Pie charts always slow down SQL queries",
        ],
        correctIndex: 0,
        explanation:
          "Many small slices and legend-hunting create high cognitive friction compared to a direct-labelled Horizontal Bar Chart.",
      },
    },
  ],

  "storytelling/tables-and-matrices": [
    {
      id: "iq-ds-6-1",
      question:
        "In Power BI or Excel reporting, what is the difference between a Table and a Matrix, and when do you use each?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Clear distinction between flat detail records (Table) and grouped cross-tabulations (Matrix / PivotTable).",
      sampleAnswer:
        "A Table displays flat, row-by-row detail across columns—ideal for operational lists like individual invoices, overdue orders, or top 20 customer records. A Matrix cross-tabulates metrics across both grouped rows (like `Category -> Subcategory` with expand/collapse drill-down) and columns (like `Q1, Q2, Q3, Q4`), automatically computing row and column subtotals just like an Excel PivotTable. I use a Matrix when Finance or Sales leaders need multi-dimensional summaries with expandable hierarchy.",
      keyPoints: [
        "Table = flat list of columns for granular record lookup.",
        "Matrix = cross-tabulated rows and columns with hierarchical drill-down and subtotals.",
        "Place summary KPIs/charts above, and Tables/Matrices below or on drill-through pages.",
      ],
      quickCheck: {
        prompt: "Which visual should you pick to show `Category -> Product` expandable rows across `Q1, Q2, Q3, Q4` columns?",
        options: ["Matrix", "Flat Table", "Scatter Plot"],
        correctIndex: 0,
        explanation:
          "A Matrix supports hierarchical row expansion, column grouping, and automatic subtotals.",
      },
    },
    {
      id: "iq-ds-6-2",
      question:
        "What formatting practices turn a dense data table into something executives can scan in seconds?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Practical typography and conditional formatting habits: alignment, consistent decimals, column restraint, and data bars.",
      sampleAnswer:
        "First, I keep dashboard tables concise—around 5 to 7 essential columns rather than dumping a 25-column raw export. Second, I align properly: text left-aligned, numbers right-aligned with consistent decimal places (e.g., all `$1,240` or all `14.2%`) so decimal points line up vertically. Third, I add subtle visual cues like inline Data Bars on Revenue or soft conditional colour icons on Margin % so outliers pop without reading every cell.",
      keyPoints: [
        "Left-align text, right-align numbers, and keep decimal precision consistent.",
        "Limit visible columns to 5–7 high-value fields on main dashboard pages.",
        "Use Data Bars or restrained conditional formatting to guide the eye to high/low rows.",
      ],
      quickCheck: {
        prompt: "How should numeric columns (`Revenue`, `Margin %`) be aligned in a financial Matrix?",
        options: [
          "Left-aligned to match text",
          "Center-aligned for symmetry",
          "Right-aligned so digits and decimal points line up vertically",
        ],
        correctIndex: 2,
        explanation:
          "Right-alignment stacks units, tens, and decimals cleanly, making magnitude comparison effortless.",
      },
    },
  ],

  "storytelling/trend-analysis": [
    {
      id: "iq-ds-7-1",
      question:
        "Sales dropped 28% in January compared to December, and leadership is worried. How do you investigate and explain whether this is a real problem or normal seasonality?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding the three time-series components (Trend, Seasonality, Anomalies) and using YoY/Moving Average baselines.",
      sampleAnswer:
        "Month-over-Month comparisons right after Q4 holidays almost always drop in retail because December has peak holiday demand. First, I compare January this year to January last year (Year-over-Year) and check the last 2–3 years of seasonal indexes to see if a ~28% December-to-January dip is normal. Second, I overlay a 3-month or 12-month Moving Average to see whether the underlying long-term trend is still growing. Finally, I check for one-off anomalies like site outages or stockouts in January before concluding.",
      keyPoints: [
        "Separate long-term Trend, repeating Seasonality, and one-off Anomalies.",
        "Use Year-over-Year (YoY) comparisons instead of MoM alone across seasonal peaks.",
        "Apply a Moving Average to reveal true underlying direction.",
      ],
      followUpTip:
        "Also mention checking calendar effects—such as fewer business days or weekend distribution—when comparing two months.",
      quickCheck: {
        prompt: "Every Saturday, gym check-ins fall 40% and rebound Monday. How should an analyst classify this pattern?",
        options: [
          "Long-term downward trend",
          "Weekly seasonality",
          "Data corruption",
        ],
        correctIndex: 1,
        explanation:
          "A predictable, repeating cycle tied to days of the week is seasonality—not a long-term decline.",
      },
    },
    {
      id: "iq-ds-7-2",
      question:
        "How do you smooth noisy daily metrics in SQL or BI to show stakeholders the real underlying direction?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Familiarity with rolling/moving averages (e.g., 7-day MA for weekly cycles) and calendar-gap awareness.",
      sampleAnswer:
        "I use a 7-day or 28-day Moving Average, because multiples of 7 smooth out predictable weekday-vs-weekend swings. In SQL, I aggregate to daily totals first (using a calendar spine if days can be missing) and then apply a window function like `AVG(daily_sales) OVER (ORDER BY order_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)`. On the chart, I plot the raw daily series lightly in grey and the 7-day moving average as a bold solid line.",
      keyPoints: [
        "7-day or 28-day moving averages neutralize day-of-week seasonality.",
        "In SQL, use `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` on a continuous daily table.",
        "Keep raw daily data subtle in the background so spikes remain visible without dominating.",
      ],
      quickCheck: {
        prompt: "Why is declaring a 'new trend' from just 2 consecutive monthly data points risky?",
        options: [
          "Two points cannot separate normal random noise or seasonality from a sustained directional shift",
          "Line charts require at least 100 points to render",
          "SQL window functions fail on fewer than 10 rows",
        ],
        correctIndex: 0,
        explanation:
          "Analysts typically examine 6–12+ periods (and YoY baselines) to confirm a genuine trend.",
      },
    },
    {
      id: "iq-ds-7-3",
      question:
        "During trend analysis, you notice a sudden single-week 60% drop in orders three months ago. How should you handle it when presenting the trend?",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Root-cause verification mindset—never delete anomalies silently; investigate and annotate them.",
      sampleAnswer:
        "I first verify whether the drop was a data pipeline issue (missing ETL load) or a real operational event (payment gateway outage, warehouse closure, or stockout). Either way, I never silently delete it. If it was a real event, I keep it in the chart and add a direct annotation explaining the cause so leaders don't misinterpret it, and optionally show an 'excluding outage week' run-rate note if we are projecting baseline growth.",
      keyPoints: [
        "Distinguish tracking/ETL bugs from real operational shocks.",
        "Annotate true one-off anomalies directly on the trend chart.",
        "Never alter or hide valid historical data without transparent documentation.",
      ],
    },
  ],

  "storytelling/dashboard-layouts": [
    {
      id: "iq-ds-8-1",
      question:
        "Walk me through how you structure the layout of an executive dashboard from top to bottom. Why do you arrange elements in that order?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowledge of F-pattern / Z-pattern visual scanning, progressive detail flow (summary -> charts -> table), and grid discipline.",
      sampleAnswer:
        "I follow natural F-pattern reading flow—top-left to bottom-right—moving from summary to detail. At the very top (header bar), I place the report title, global slicers, and a Reset Filters button. Immediately below that sits Row 1 with 3–5 headline KPI cards. Row 2 holds the primary analytical charts (typically a wider Time Trend on the left and a Segment/Category Bar Chart on the right). Row 3 at the bottom holds a concise Matrix or actionable exception table. This lets an executive get the answer in 5 seconds at the top and explore deeper only if needed.",
      keyPoints: [
        "Follow top-left to bottom-right scanning (F/Z-pattern).",
        "Layer information: Header/Slicers -> KPI Cards -> Main Charts -> Detail Table.",
        "Sketch a balanced grid with consistent padding (16–24px) before building.",
      ],
      quickCheck: {
        prompt: "In an F-pattern dashboard layout, where should your highest-priority KPI card and primary date slicer sit?",
        options: [
          "Bottom-right corner",
          "Top-left / top header area",
          "Hidden inside a drill-through page",
        ],
        correctIndex: 1,
        explanation:
          "Viewers' eyes naturally start at the top-left, making it prime real estate for title, key filters, and top KPIs.",
      },
    },
    {
      id: "iq-ds-8-2",
      question:
        "A stakeholder wants 14 charts and 3 large tables squeezed onto a single Power BI page 'so everything is in one place'. How do you handle this request?",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Stakeholder management, defending usability/performance, and offering multi-page / progressive disclosure alternatives.",
      sampleAnswer:
        "I first ask which 3–4 decisions they need to make immediately when opening the report. Putting 14 visuals on one page causes visual overload, shrinks charts until labels are unreadable, and slows Power BI queries because every visual fires separately. Instead, I propose a clean Overview page (4 KPIs + 2–3 core charts) paired with dedicated drill-through or themed tabs (e.g., Sales Drivers, Regional Detail) and hover tooltips—giving them all 14 views cleanly without cluttering Page 1.",
      keyPoints: [
        "Connect layout restraint to faster decision-making and faster report load times.",
        "Group extra visuals into focused themed pages, tooltips, or drill-through views.",
        "Use whitespace purposefully rather than packing cards edge-to-edge.",
      ],
      quickCheck: {
        prompt: "Why is generous whitespace (padding between cards) essential in dashboard design?",
        options: [
          "It creates clear visual grouping and lowers cognitive fatigue",
          "It increases DAX query speed",
          "It automatically hides null rows",
        ],
        correctIndex: 0,
        explanation:
          "Consistent spacing separates distinct visual groups so readers can scan without feeling overwhelmed.",
      },
    },
  ],

  "storytelling/colour-combinations": [
    {
      id: "iq-ds-9-1",
      question:
        "What does 'colour is a signal, not decoration' mean in data visualisation, and how do you apply the 60-30-10 rule?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Restrained, intentional colour usage (neutral canvas + brand structure + semantic accents) rather than rainbow palettes.",
      sampleAnswer:
        "It means colour should direct attention to meaning—status, focus categories, or alerts—rather than making every bar a different rainbow hue when the axis already labels them. With the 60-30-10 rule, roughly 60% of the dashboard is a calm neutral background (white or soft grey), 30% is a primary structural colour (like deep navy for headers and main bars), and 10% is reserved for semantic accents (emerald green for positive/on-target, amber/red for risks or underperformers). That way, when red appears, the user immediately notices it.",
      keyPoints: [
        "60% neutral canvas, 30% primary structural colour, 10% semantic highlight.",
        "Use uniform colour for normal bars and highlight only the leader, target, or outlier.",
        "Avoid rainbow bar charts where category names are already on the axis.",
      ],
      quickCheck: {
        prompt: "You have a 7-bar Horizontal Bar Chart showing Sales by Region. One region is far below target. What is the cleanest colour strategy?",
        options: [
          "Colour all 7 bars 7 different rainbow colours",
          "Make 6 normal bars muted slate grey and highlight only the underperforming region in coral/red",
          "Use a neon gradient across the background",
        ],
        correctIndex: 1,
        explanation:
          "Pre-attentive highlighting with muted grey + one accent colour draws the reader's eye straight to the problem.",
      },
    },
    {
      id: "iq-ds-9-2",
      question:
        "Approximately 8% of men have red-green colour blindness. How do you ensure your KPI statuses and RAG (Red/Amber/Green) indicators remain accessible?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Practical accessibility design: double-encoding, contrast checking, and colour-blind-safe palettes.",
      sampleAnswer:
        "I never rely on colour alone to convey good vs bad status. I double-encode every status indicator by pairing colour with shape or text—for example, `▲ +12.4%` alongside green and `▼ -4.2%` alongside red, or distinct icons (checkmark vs warning triangle). When comparing two series on a chart, I prefer colour-blind-safe pairs like Navy/Blue vs Orange/Amber instead of pure red vs green, and check text contrast ratios so labels remain legible on light or dark cards.",
      keyPoints: [
        "Double-encode status using arrows (`▲`/`▼`), `+`/`-` signs, or icons alongside colour.",
        "Prefer Blue/Navy vs Orange/Amber over pure Red vs Green for multi-series charts.",
        "Verify strong text-to-background contrast on cards and labels.",
      ],
      quickCheck: {
        prompt: "Which technique makes a Red/Green variance KPI accessible to a colour-blind executive?",
        options: [
          "Adding directional arrows (`▲ / ▼`) and explicit `+ / -` signs",
          "Removing all text labels",
          "Making the font 9px light grey",
        ],
        correctIndex: 0,
        explanation:
          "Combining shape and sign symbols with colour ensures meaning is clear regardless of colour perception.",
      },
    },
  ],

  "storytelling/visual-hierarchy": [
    {
      id: "iq-ds-10-1",
      question:
        "What is 'visual hierarchy' and what is Edward Tufte's 'data-to-ink ratio' in dashboard design?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Ability to control reader attention with typography/contrast and strip away chartjunk.",
      sampleAnswer:
        "Visual hierarchy is using size, font weight, contrast, and placement to guide the reader's eye to what matters 1st, 2nd, and 3rd. For example, a KPI value might be 28px bold navy, the card title 13px medium, and the source footnote 11px muted grey. Data-to-ink ratio means maximising the proportion of ink (pixels) dedicated to actual data rather than decorative clutter—so I remove heavy box borders, soften gridlines to light grey or drop them when direct data labels are shown, and avoid drop shadows or unnecessary backgrounds.",
      keyPoints: [
        "Create clear typographic levels: Primary Metric > Section Header > Axis/Footnote.",
        "High data-to-ink ratio means removing chartjunk (heavy borders, dark gridlines, redundant axes).",
        "Mute supporting elements (`#64748B` / `#E2E8F0`) so data bars and insight titles pop.",
      ],
      quickCheck: {
        prompt: "If you enable clean Data Labels on every bar of a Bar Chart, what can you usually remove to improve the data-to-ink ratio?",
        options: [
          "Heavy gridlines and the redundant numeric axis",
          "The chart title",
          "The category names",
        ],
        correctIndex: 0,
        explanation:
          "Direct data labels already show exact values, making heavy gridlines and duplicate axis ticks redundant clutter.",
      },
    },
    {
      id: "iq-ds-10-2",
      question:
        "How do chart titles contribute to visual hierarchy and storytelling?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Shifting from generic label titles ('Q3 Sales') to takeaway-driven insight titles.",
      sampleAnswer:
        "Instead of a passive label like `Sales by Region – Q3`, I use an action/insight title at the top of the visual, such as `West Region Drove 58% of Q3 Revenue Growth`, with a smaller muted subtitle stating the scope (`Net Revenue in USD, Jul–Sep 2026`). Because the bold title sits at Level 1 of the visual hierarchy, stakeholders immediately understand the takeaway before even scanning the bars.",
      keyPoints: [
        "Use takeaway-focused headlines rather than generic field-name titles.",
        "Move scope details (units, date range) to a smaller muted subtitle.",
        "Pair bold insight headlines with clean, de-cluttered visuals underneath.",
      ],
      quickCheck: {
        prompt: "Which title better supports visual hierarchy and storytelling on an executive slide?",
        options: [
          "Chart 4: Sheet1_Data",
          "Mobile Checkout Conversion Fell 6% After iOS Update",
          "Conversion Rate by Device and Month (2025-2026)",
        ],
        correctIndex: 1,
        explanation:
          "An insight-first headline tells the stakeholder what changed and why immediately.",
      },
    },
  ],

  "storytelling/interactive-reports": [
    {
      id: "iq-ds-11-1",
      question:
        "How do you design an interactive Power BI report so non-technical users don't get lost after clicking several filters?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "User-centric UX thinking: Reset Filters button, dynamic filter subtitles, Filter vs Highlight interaction tuning, and clear cues.",
      sampleAnswer:
        "Three UX habits solve most user confusion: First, I add a clearly labelled 'Reset Filters' bookmark button in the top header so anyone can return to the default state in one click. Second, I create a dynamic DAX subtitle using `SELECTEDVALUE()` (e.g., `Showing: 2026 | West Region`) so active filters are obvious—even in screenshots. Third, I tune Visual Interactions to use Cross-Filtering instead of messy Cross-Highlighting on dense bar charts, and add subtle helper text like 'Hover for margin detail; right-click to drill through'.",
      keyPoints: [
        "Include a 1-click 'Reset Filters' bookmark button.",
        "Display active slicer selections via a dynamic `SELECTEDVALUE` subtitle.",
        "Switch cluttered Cross-Highlight interactions to Cross-Filter and add subtle UX hints.",
      ],
      quickCheck: {
        prompt: "Why is a dynamic `SELECTEDVALUE` subtitle valuable in an interactive report?",
        options: [
          "It documents active filter selections directly on the canvas—even when exported or screenshotted",
          "It encrypts the dataset",
          "It disables slicers for viewers",
        ],
        correctIndex: 0,
        explanation:
          "Without a dynamic subtitle, screenshots or PDF exports lose context about which slicers were selected.",
      },
    },
    {
      id: "iq-ds-11-2",
      question:
        "Explain 'Progressive Disclosure' in dashboard UX and give examples of features that support it.",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding how to keep the main view clean while still providing granular answers on demand.",
      sampleAnswer:
        "Progressive disclosure means showing high-level KPIs and main trends upfront, while revealing deeper granularity only when the user asks for it. In BI tools, we implement this through four layers: global Slicers for slicing context, Cross-filtering for exploring relationships, custom Hover Tooltips for secondary metrics (like Margin % and YoY delta on hover), and Drill-Through pages for jumping to row-level customer or SKU details.",
      keyPoints: [
        "Overview first -> Filter -> Hover Tooltips -> Drill-Through detail.",
        "Prevents overwhelming casual viewers while empowering deep-dive analysts.",
        "Replaces dozens of static spreadsheets with one well-structured report.",
      ],
      quickCheck: {
        prompt: "Which Power BI feature lets a user right-click a specific product bar and jump to a dedicated page filtered to that product's transactions?",
        options: ["Drill-Through", "Pie Chart", "Word Wrap"],
        correctIndex: 0,
        explanation:
          "Drill-Through navigates to a detail page automatically filtered to the selected item.",
      },
    },
  ],

  "storytelling/explaining-insights": [
    {
      id: "iq-ds-12-1",
      question:
        "A junior analyst writes in an email: 'Q3 churn was 7.2%.' How would you rewrite and expand this using the What -> Why -> So What and BLUF frameworks?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Ability to translate raw numbers into executive narratives with delta, root driver, and quantified business impact.",
      sampleAnswer:
        "Using BLUF (Bottom Line Up Front) and What -> Why -> So What, I would lead with the conclusion and impact: 'Q3 customer churn rose to 7.2% (+1.8pp vs Q2), costing an estimated $18K in lost monthly recurring revenue (What & So What). This spike was concentrated among Starter-plan customers cancelling in Month 2 after our onboarding email sequence was paused (Why).' That gives leadership the magnitude, the specific segment driver, and the dollar stakes in two sentences.",
      keyPoints: [
        "Lead with the main conclusion first (BLUF: Bottom Line Up Front).",
        "Follow What happened (metric + delta) -> Why (segment/root driver) -> So What (dollar/customer impact).",
        "Keep SQL or methodology details out of the executive headline (put them in an appendix if needed).",
      ],
      quickCheck: {
        prompt: "What does BLUF stand for in stakeholder data communication?",
        options: [
          "Bottom Line Up Front — lead with the main takeaway before supporting details",
          "Build Large Unfiltered Files — export raw CSVs first",
          "Baseline Linear User Funnel — a retention chart",
        ],
        correctIndex: 0,
        explanation:
          "Busy stakeholders need the primary conclusion immediately, followed by supporting evidence.",
      },
    },
    {
      id: "iq-ds-12-2",
      question:
        "Tell me about a time you had to explain a complex analytical finding to a non-technical stakeholder. How did you keep them engaged?",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Plain-English translation, zero jargon, focus on business outcomes rather than technical pride.",
      sampleAnswer:
        "When presenting a cohort retention drop to Marketing leaders, I avoided statistical jargon like confidence intervals or window functions in the main deck. I opened with a single plain-English headline: 'Users who don't complete setup in Week 1 are 3x more likely to churn by Month 2.' I backed it with one clean retention curve comparing activated vs non-activated users and translated the gap into recovered annual revenue. Technical methodology stayed in a one-slide appendix for anyone curious.",
      keyPoints: [
        "Translate technical metrics into customer behaviour and revenue/cost impact.",
        "Use one clear visual per point instead of walking through queries or code.",
        "Keep technical caveats and methodology accessible in an appendix.",
      ],
      followUpTip:
        "Use the STAR method (Situation, Task, Action, Result) and mention the concrete reaction or decision the stakeholder made.",
      quickCheck: {
        prompt: "Which mistake most often loses non-technical stakeholders during an insights presentation?",
        options: [
          "Spending 10 minutes explaining how you cleaned the data and wrote the SQL instead of leading with business impact",
          "Quantifying the revenue impact in dollars",
          "Showing a single clean Line Chart",
        ],
        correctIndex: 0,
        explanation:
          "Stakeholders care about 'what it means for the business' first; process details belong in the appendix.",
      },
    },
  ],

  "storytelling/presenting-recommendations": [
    {
      id: "iq-ds-13-1",
      question:
        "You found that orders under $15 with free shipping have a negative contribution margin. How do you structure your recommendation to leadership?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Moving from insight to concrete, owned action with projected impact and a post-launch measurement plan.",
      sampleAnswer:
        "I structure recommendations as Evidence -> Concrete Action -> Expected Impact & Measurement. Specifically: 'Evidence: Orders under $15 represent 22% of volume but lose $2.40 per order due to shipping costs. Recommendation: Raise the free-shipping threshold from $15 to $25 and add an \"Add $X more for free shipping\" cart nudge. Measurement: Run a 30-day A/B test (or phased rollout) tracking Net Margin %, Average Order Value, and Cart Abandonment Rate as a guardrail, targeting +$14K/month in net profit.'",
      keyPoints: [
        "Propose specific, realistic actions (who does what) rather than vague advice.",
        "Quantify expected upside and explicitly call out risks/guardrails (like cart abandonment).",
        "Always define the KPI and timeframe used to verify whether the recommendation worked.",
      ],
      quickCheck: {
        prompt: "What must always accompany a data-backed business recommendation?",
        options: [
          "A specific success metric (KPI) and timeframe to measure whether the action worked",
          "At least 10 pages of raw SQL output",
          "A 3D Pie Chart of historical orders",
        ],
        correctIndex: 0,
        explanation:
          "Defining how success will be measured closes the loop between analysis, action, and accountability.",
      },
    },
    {
      id: "iq-ds-13-2",
      question:
        "What is the difference between an 'insight' and a 'recommendation', and why do some analysts struggle to bridge the gap?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding business context, trade-offs, and ownership boundaries.",
      sampleAnswer:
        "An insight explains what happened and why—for instance, '62% of apparel returns come from 3 SKUs due to sizing mismatch.' A recommendation proposes what the business should actually do next—for example, 'Add a \"Runs Small — Size Up\" badge and size guide on those 3 product pages and monitor return rate over 60 days.' Analysts sometimes stop at insights because they fear overstepping or lack operational context; partnering with Product or Operations early helps craft practical, testable options.",
      keyPoints: [
        "Insight = What + Why + Business Impact; Recommendation = Concrete Action + Success Metric.",
        "Tailor 1–3 realistic options to the team that owns the lever.",
        "Partner with domain stakeholders so recommendations respect operational constraints.",
      ],
      quickCheck: {
        prompt: "Which recommendation is strongest for an executive presentation?",
        options: [
          "We need to improve marketing performance next year",
          "Shift 20% of Display spend to Email Retargeting (3x higher ROAS) and evaluate incremental revenue over 30 days",
          "Create five more Power BI dashboards",
        ],
        correctIndex: 1,
        explanation:
          "It specifies the exact lever, quantifies why based on data, and sets a 30-day evaluation metric.",
      },
    },
    {
      id: "iq-ds-13-3",
      question:
        "What do you do if leadership pushes back on your data-backed recommendation because it conflicts with their intuition?",
      difficulty: "Advanced",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Emotional intelligence, openness to domain context, objectivity, and proposing low-risk tests.",
      sampleAnswer:
        "First, I listen carefully—stakeholders often hold domain context not captured in the database (like an upcoming contract change or brand positioning goal). I check whether their hypothesis can be tested in the data. If the evidence still points to our recommendation, I avoid an argument and instead propose a small, low-risk pilot or 2-week A/B test with clear success and guardrail metrics. Framing it as a shared experiment builds trust while keeping decisions grounded in evidence.",
      keyPoints: [
        "Listen for unmeasured domain context and validate assumptions in data.",
        "Stay objective—never massage numbers to fit an opinion.",
        "Propose a low-risk A/B test or pilot to resolve disagreement with real evidence.",
      ],
    },
  ],
};
