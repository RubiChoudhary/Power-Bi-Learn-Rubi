import { Lesson } from "@/utils/types";

export const FUNDAMENTALS_LESSONS: Lesson[] = [
  {
    id: "fund-1",
    slug: "what-is-data-analytics",
    subjectId: "fundamentals",
    title: "What is Data Analytics?",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Data analytics is the process of looking closely at recorded facts and numbers—called data—to discover useful patterns, answer questions, and help people make smarter decisions instead of guessing.",
    whyItMatters:
      "Without data analytics, businesses rely on gut feelings. An online store might think a product is popular because people talk about it, while data shows it actually has a 40% return rate. Data Analysts turn raw logs, receipts, and spreadsheets into clear truths.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "FreshCart, an online grocery store, noticed total sales were rising, yet profits were flat. By analysing order data, an analyst discovered that free-delivery orders under \$15 were costing more in courier fees than the profit earned on the groceries. Setting a \$20 minimum for free delivery raised profit by 18% in one month.",
    },
    visual: {
      type: "flow",
      title: "How Raw Data Becomes a Business Decision",
      caption: "Every analytics project follows this core transformation pipeline.",
      items: [
        { label: "1. Raw Data", detail: "Receipts, clicks, Excel logs, sensor readings" },
        { label: "2. Clean & Organise", detail: "Fix typos, remove duplicates, align dates" },
        { label: "3. Analyse", detail: "Calculate totals, trends, comparisons", highlight: true },
        { label: "4. Visualise", detail: "Charts & dashboards anyone can read" },
        { label: "5. Decision", detail: "Concrete action that improves revenue or efficiency", highlight: true },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Start with a clear question",
        detail: "Never open a dataset aimlessly. Ask something specific like: 'Why did Tuesday sales drop by 12%?'",
      },
      {
        stepTitle: "Gather the relevant records",
        detail: "Collect only the columns and date ranges needed—such as order date, product category, and net revenue.",
      },
      {
        stepTitle: "Clean and verify the numbers",
        detail: "Check for missing values, duplicate orders, or test transactions before doing any math.",
      },
      {
        stepTitle: "Spot patterns and share the story",
        detail: "Summarise what changed, why it likely happened, and what the team should do next.",
      },
    ],
    practicalExample: {
      title: "Turning Raw Order Rows into an Insight",
      language: "concept",
      code: `Total Revenue = SUM(Order_Amount)
Return Rate = Returned_Orders / Total_Orders
Net Profit = Total_Revenue - Product_Cost - Shipping_Cost`,
      inputPreview: {
        headers: ["Order ID", "Category", "Order Amount", "Shipping Cost", "Returned?"],
        rows: [
          ["#101", "Snacks", "$12", "$5", "No"],
          ["#102", "Beverages", "$45", "$5", "No"],
          ["#103", "Snacks", "$10", "$5", "Yes"],
        ],
      },
      outputPreview: {
        headers: ["Segment", "Orders", "Avg Order Value", "Shipping % of Sales"],
        rows: [
          ["Under $15", 2, "$11.00", "45.5% (Loss Risk)"],
          ["$15 and Over", 1, "$45.00", "11.1% (Healthy)"],
        ],
      },
      explanation:
        "Looking at individual rows only shows three orders. Grouping them by order size immediately reveals that small orders lose almost half their value to shipping.",
    },
    commonMistakes: [
      {
        mistake: "Jumping straight into making fancy charts before understanding what the data means.",
        fix: "Spend the first 10 minutes reading column names, checking units (dollars vs cents), and verifying row counts.",
      },
      {
        mistake: "Confusing data volume with insight—thinking 100 columns is better than 5 relevant ones.",
        fix: "Focus on the few metrics directly tied to the business question.",
      },
    ],
    practiceExercise: {
      prompt:
        "A coffee shop records 200 orders on Monday (\$1,000 total) and 100 orders on Tuesday (\$800 total). Which day had the higher Average Order Value (AOV), and by how much?",
      hint: "Average Order Value = Total Sales / Number of Orders.",
      solution:
        "Monday AOV = \$1,000 / 200 = \$5.00. Tuesday AOV = \$800 / 100 = \$8.00. Tuesday had a higher AOV by \$3.00 per order, even though total sales were lower.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Quick Analyst Intuition Check",
      prompt:
        "An e-commerce app sees website visits jump by 50% after a viral ad, but total purchases stay flat. What is the most likely immediate conclusion?",
      options: [
        "The website servers crashed completely",
        "The conversion rate (visitors who buy) dropped significantly",
        "Every visitor bought two items instead of one",
      ],
      correctIndex: 1,
      revealExplanation:
        "If visits rise by 50% while purchases stay the same, a smaller percentage of visitors are buying—meaning the conversion rate dropped. The ad likely attracted curious clicks rather than ready buyers.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is the ultimate goal of data analytics in a business?",
        options: [
          "To collect as many spreadsheets as possible",
          "To turn raw data into actionable insights for better decisions",
          "To replace all managers with automated scripts",
        ],
        correctIndex: 1,
        explanation:
          "Data analytics exists to support smarter, evidence-based decisions—not just to store data or build charts for their own sake.",
      },
      {
        id: "q2",
        question: "Which step should come FIRST in an analytics task?",
        options: [
          "Building a colour-coded Power BI dashboard",
          "Defining the business question you want to answer",
          "Running machine learning algorithms",
        ],
        correctIndex: 1,
        explanation:
          "A clear business question guides what data you collect, how you clean it, and which metrics matter.",
      },
    ],
    keyTakeaways: [
      "Data analytics transforms raw facts into clear answers and business actions.",
      "Always start with a specific question, not with random charts.",
      "Even simple ratios like Average Order Value can uncover hidden profit leaks.",
    ],
    relatedSlugs: [
      { subjectId: "fundamentals", slug: "what-does-a-data-analyst-do", title: "What does a Data Analyst do?" },
      { subjectId: "fundamentals", slug: "types-of-data-analytics", title: "Types of Data Analytics" },
    ],
  },
  {
    id: "fund-2",
    slug: "what-does-a-data-analyst-do",
    subjectId: "fundamentals",
    title: "What does a Data Analyst do?",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "A Data Analyst is like a detective for a company's numbers. They gather clues from databases and spreadsheets, clean up messy records, spot what is happening, and explain it clearly to decision-makers.",
    whyItMatters:
      "Understanding the day-to-day role helps you focus on the exact skills employers value: SQL, Excel, Power BI, basic statistics, and clear communication—rather than getting lost in unrelated engineering topics.",
    realLifeExample: {
      industry: "Human Resources",
      scenario:
        "A retail chain noticed many store associates quitting after 3 months. The Data Analyst combined HR exit surveys with shift schedules and found that employees assigned back-to-back closing-then-opening shifts were 3x more likely to resign.",
    },
    visual: {
      type: "comparison",
      title: "Data Analyst vs Data Scientist vs Data Engineer",
      caption: "How the three common data roles work together in a modern company.",
      items: [
        { label: "Data Engineer", detail: "Builds pipelines & databases so data lands safely and reliably." },
        { label: "Data Analyst", detail: "Queries, cleans, analyses, and builds dashboards to answer business questions.", highlight: true },
        { label: "Data Scientist", detail: "Builds predictive machine learning models and complex statistical algorithms." },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Meet with stakeholders",
        detail: "Talk to Marketing, Sales, or Finance to understand what problem they are trying to solve.",
      },
      {
        stepTitle: "Extract data using SQL or Excel",
        detail: "Pull the right tables from a company database or export CSV files.",
      },
      {
        stepTitle: "Clean and model the data",
        detail: "Use Power Query, Excel, or Python to fix formatting, nulls, and duplicates.",
      },
      {
        stepTitle: "Build reports and present recommendations",
        detail: "Create a Power BI dashboard or slide summary showing what happened and what to do next.",
      },
    ],
    practicalExample: {
      title: "A Typical Analyst Weekly Toolkit",
      language: "concept",
      code: `Monday   -> SQL query to pull weekly sales & returns
Tuesday  -> Excel / Power Query cleanup & reconciliation
Wednesday-> Power BI data modelling & DAX KPI measures
Thursday -> Dashboard layout & insight storytelling
Friday   -> 15-minute executive review & action items`,
      explanation:
        "Notice how a Data Analyst blends technical tools (SQL, Excel, Power BI) with human communication.",
    },
    commonMistakes: [
      {
        mistake: "Thinking a Data Analyst only writes code all day without talking to people.",
        fix: "Expect to spend 30% of your time clarifying business context and explaining insights in plain English.",
      },
      {
        mistake: "Sending raw Excel files full of numbers to busy executives.",
        fix: "Always attach a 3-bullet summary highlighting the key finding and recommended action.",
      },
    ],
    practiceExercise: {
      prompt:
        "A Marketing Manager asks: 'Did our email campaign work?' Write two specific follow-up questions a Data Analyst should ask before pulling any data.",
      hint: "Think about what 'worked' means: clicks, revenue, new customers, or timeframe?",
      solution:
        "1. 'How do we define success for this campaign—email open rate, website clicks, or actual purchases?' 2. 'What date range should we compare against—last month's campaign or the same week last year?'",
    },
    interactiveActivity: {
      type: "order-steps",
      title: "Order a Data Analyst's Workflow",
      prompt: "Click through the logical sequence a Data Analyst follows when given a new request:",
      steps: [
        "Clarify the business question with the stakeholder",
        "Extract raw data from SQL database or CSV",
        "Clean missing values and standardise formats",
        "Analyse trends and build Power BI visuals",
        "Present clear insights and recommendations",
      ],
      revealExplanation:
        "Clarifying the question always comes first, followed by extraction, cleaning, analysis/visualisation, and finally storytelling.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which role is primarily responsible for building dashboards and answering business questions from existing data?",
        options: ["Data Engineer", "Data Analyst", "Network Administrator"],
        correctIndex: 1,
        explanation:
          "Data Analysts focus on querying, cleaning, analysing, and visualising data to support business decisions.",
      },
    ],
    keyTakeaways: [
      "Data Analysts bridge raw data and business decisions.",
      "Core daily tools are SQL, Excel, Power BI (with DAX), Statistics, and Python.",
      "Communication is just as important as technical querying.",
    ],
  },
  {
    id: "fund-3",
    slug: "types-of-data-analytics",
    subjectId: "fundamentals",
    title: "Types of Data Analytics",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Data analytics is usually grouped into four levels, from looking in the rear-view mirror (what happened) to looking through the windshield (what will happen next and what we should do).",
    whyItMatters:
      "Knowing the four types helps you understand what level of analysis a manager is asking for—and shows you how to grow from reporting basic numbers to giving strategic recommendations.",
    realLifeExample: {
      industry: "Supermarket Retail",
      scenario:
        "Descriptive: Sales dropped 10% in June. Diagnostic: Rainy weekends reduced foot traffic and ice-cream sales. Predictive: Next week's forecast predicts more rain, so demand will stay low. Prescriptive: Reduce perishable ice-cream orders by 15% and promote hot coffee bundles.",
    },
    visual: {
      type: "pyramid",
      title: "The 4 Levels of Data Analytics Maturity",
      caption: "Each stage builds on the previous one, increasing both complexity and business value.",
      items: [
        { label: "1. Descriptive", detail: "What happened? (Monthly sales reports, KPI dashboards)" },
        { label: "2. Diagnostic", detail: "Why did it happen? (Drill-downs, segment comparisons)" },
        { label: "3. Predictive", detail: "What is likely to happen? (Forecasting, churn risk)", highlight: true },
        { label: "4. Prescriptive", detail: "What action should we take? (Price optimisation, inventory rules)", highlight: true },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Descriptive Analytics (The Foundation)",
        detail: "Summarises historical data using totals, averages, and charts. Example: 'Q1 revenue was \$240,000.'",
      },
      {
        stepTitle: "Diagnostic Analytics (The Investigation)",
        detail: "Slices data by region, product, or customer group to find root causes. Example: 'West region dropped 22% due to stockouts.'",
      },
      {
        stepTitle: "Predictive Analytics (The Forecast)",
        detail: "Uses historical patterns and statistics to estimate future outcomes. Example: 'Expect 1,400 orders next week.'",
      },
      {
        stepTitle: "Prescriptive Analytics (The Recommendation)",
        detail: "Suggests the best decision among options. Example: 'Offer a 10% retention discount to high-risk subscribers.'",
      },
    ],
    practicalExample: {
      title: "Same Dataset, Four Different Questions",
      language: "concept",
      code: `Descriptive : SELECT SUM(sales) FROM orders WHERE month = 'June';
Diagnostic  : SELECT region, SUM(sales) FROM orders GROUP BY region;
Predictive  : Forecast July sales using 12-month moving average
Prescriptive: Recommend shifting 20% ad budget to top-converting region`,
      explanation:
        "Most entry-level analyst work starts in Descriptive and Diagnostic analytics, then grows into Predictive and Prescriptive.",
    },
    commonMistakes: [
      {
        mistake: "Trying to build predictive models before the company even has reliable descriptive numbers.",
        fix: "Always verify basic historical counts and definitions first—garbage in equals garbage out.",
      },
    ],
    practiceExercise: {
      prompt:
        "Classify this question into one of the 4 types: 'Why did customer support tickets spike by 35% last Thursday?'",
      hint: "It asks for the root cause of a past event.",
      solution: "Diagnostic Analytics—because it investigates why a past metric changed.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Match the Analytics Type",
      prompt: "A bank's system automatically flags a transaction and blocks a card because the pattern matches fraud. Which type is this?",
      options: ["Descriptive Analytics", "Diagnostic Analytics", "Prescriptive Analytics"],
      correctIndex: 2,
      revealExplanation:
        "Because the system recommends/executes a specific action (blocking the card) based on data, it is Prescriptive Analytics.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which type of analytics answers the question 'What happened?'",
        options: ["Descriptive", "Diagnostic", "Predictive"],
        correctIndex: 0,
        explanation: "Descriptive analytics summarises historical performance (totals, averages, trends).",
      },
      {
        id: "q2",
        question: "Forecasting next quarter's product demand is an example of:",
        options: ["Descriptive Analytics", "Predictive Analytics", "Data Cleaning"],
        correctIndex: 1,
        explanation: "Predictive analytics uses past patterns to estimate future outcomes.",
      },
    ],
    keyTakeaways: [
      "Descriptive = What happened; Diagnostic = Why it happened.",
      "Predictive = What might happen; Prescriptive = What should we do.",
      "Every strong Power BI dashboard covers Descriptive and Diagnostic analytics clearly.",
    ],
  },
  {
    id: "fund-4",
    slug: "data-analyst-responsibilities",
    subjectId: "fundamentals",
    title: "Data Analyst Responsibilities",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "A Data Analyst's responsibilities go beyond writing formulas. They own data accuracy, build repeatable reports, protect privacy, and help teams measure what actually matters.",
    whyItMatters:
      "When you understand all five core responsibilities, you can structure your portfolio projects to prove you are job-ready.",
    realLifeExample: {
      industry: "Healthcare Clinic",
      scenario:
        "An analyst tracks patient wait times. Beyond calculating the average wait, they ensure patient names are anonymised (privacy), flag broken check-in timestamps (quality), and share a weekly Monday dashboard with clinic leads (reporting).",
    },
    visual: {
      type: "comparison",
      title: "5 Core Pillars of Responsibility",
      caption: "What hiring managers expect from a professional Data Analyst.",
      items: [
        { label: "Data Collection & Extraction", detail: "Pulling accurate records from SQL, APIs, and Excel." },
        { label: "Data Quality & Cleaning", detail: "Ensuring zero duplicates, valid dates, and reconciled totals.", highlight: true },
        { label: "Exploratory Analysis", detail: "Finding trends, anomalies, and segment differences." },
        { label: "Reporting & Dashboards", detail: "Maintaining automated Power BI / Excel reports.", highlight: true },
        { label: "Data Governance & Ethics", detail: "Protecting customer privacy (PII) and documenting metric rules." },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Verify data integrity",
        detail: "Cross-check your totals against Finance or source systems so nobody loses trust in your numbers.",
      },
      {
        stepTitle: "Automate recurring reports",
        detail: "Instead of rebuilding the same Excel report every Monday, use Power Query or Power BI refresh.",
      },
      {
        stepTitle: "Document metric definitions",
        detail: "Write down clearly whether 'Active User' means logged in once a month or once a week.",
      },
    ],
    practicalExample: {
      title: "Data Reconciliation Checklist",
      language: "concept",
      code: `1. Row count in Power BI == Row count in SQL source?
2. Total Sales matches Finance monthly close?
3. Personal data (emails, phone numbers) masked if not needed?
4. Refresh timestamp visible on dashboard?`,
      explanation: "A 2-minute reconciliation check prevents embarrassing executive meeting surprises.",
    },
    commonMistakes: [
      {
        mistake: "Sharing customer emails or phone numbers in public portfolio screenshots.",
        fix: "Always anonymise or use synthetic/masked IDs when sharing dashboards.",
      },
    ],
    practiceExercise: {
      prompt:
        "You notice your Power BI dashboard shows \$502,000 in June sales, while the Finance team's official report shows \$490,000. What should you do first?",
      hint: "Think about filters, cancelled orders, or tax inclusion.",
      solution:
        "Compare the definitions: check if your dataset includes cancelled/refunded orders, test accounts, or sales tax that Finance excludes.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Spot the Responsibility Gap",
      prompt: "An analyst builds a sales dashboard and emails it to the CEO without checking why 140 rows had blank dates. What happened?",
      options: [
        "They skipped Data Quality & Reconciliation",
        "They used too many DAX measures",
        "They forgot to install Python",
      ],
      correctIndex: 0,
      revealExplanation:
        "Blank dates often cause totals to drop out of monthly charts silently. Quality checks must happen before sharing.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should an analyst document how a KPI like 'Active Customer' is defined?",
        options: [
          "So every department uses the exact same rule and numbers match",
          "To make the file size larger",
          "Because SQL requires it",
        ],
        correctIndex: 0,
        explanation: "Shared metric definitions prevent conflicting numbers across Marketing, Sales, and Finance.",
      },
    ],
    keyTakeaways: [
      "Accuracy and trust are an analyst's most valuable assets.",
      "Always reconcile totals and protect sensitive customer data.",
      "Automate repetitive weekly work using Power Query and Power BI.",
    ],
  },
  {
    id: "fund-5",
    slug: "data-collection-and-data-sources",
    subjectId: "fundamentals",
    title: "Data Collection and Data Sources",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Data does not magically appear inside Power BI. It comes from everyday systems—like checkout registers, website trackers, CRM software, and spreadsheets—that record events as they happen.",
    whyItMatters:
      "Knowing where data lives helps you ask for the right access at work and understand why different tables sometimes disagree.",
    realLifeExample: {
      industry: "Retail & Marketing",
      scenario:
        "An online clothing brand collects checkout transactions in a PostgreSQL database, ad spend from Google Ads CSV exports, and customer support tickets from Zendesk.",
    },
    visual: {
      type: "flow",
      title: "Common Business Data Sources",
      caption: "How operational systems feed into analytics tools.",
      items: [
        { label: "Relational Databases", detail: "PostgreSQL, SQL Server, MySQL (Orders, Users)" },
        { label: "Flat Files", detail: "CSV, Excel (.xlsx), JSON exports" },
        { label: "Cloud & SaaS APIs", detail: "Google Analytics, Shopify, Salesforce, HubSpot", highlight: true },
        { label: "Surveys & Forms", detail: "Customer feedback, NPS scores" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Identify internal vs external sources",
        detail: "Internal: your company's sales DB. External: government census data, weather, or competitor pricing.",
      },
      {
        stepTitle: "Check the refresh frequency",
        detail: "Does the source update live, hourly, or only once a night?",
      },
      {
        stepTitle: "Verify the join key",
        detail: "When combining two sources (e.g., Ads + Sales), look for a shared key like Date or Campaign_ID.",
      },
    ],
    practicalExample: {
      title: "Combining Two Data Sources by Date",
      language: "concept",
      code: `Source A (Google Ads CSV) : Date, Campaign, Ad_Spend
Source B (Sales Database) : Order_ID, Order_Date, Revenue
Shared Key                : Date = Order_Date`,
      explanation: "Joining ad spend with revenue by Date lets you calculate Return on Ad Spend (ROAS).",
    },
    commonMistakes: [
      {
        mistake: "Assuming two systems use the same time zone (e.g., UTC vs local time).",
        fix: "Always check whether timestamps are stored in UTC or local time before joining daily tables.",
      },
    ],
    practiceExercise: {
      prompt: "Name two internal data sources and one external data source a hotel chain could use to analyse room occupancy.",
      hint: "Think about booking systems, loyalty apps, and local events/weather.",
      solution:
        "Internal: Reservation database & Guest loyalty app. External: Local weather forecast or city conference/holiday calendar.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Choose the Best Source",
      prompt: "You need exact order totals and payment statuses for 500,000 transactions. Which source is most reliable?",
      options: [
        "A manually typed Excel sheet",
        "The company's transactional SQL database",
        "A screenshot from a marketing slide",
      ],
      correctIndex: 1,
      revealExplanation:
        "The transactional SQL database is the system of record for orders and scales cleanly to hundreds of thousands of rows.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is a 'CSV' file?",
        options: [
          "A plain-text table where values are separated by commas",
          "A Power BI visual chart",
          "A type of SQL server",
        ],
        correctIndex: 0,
        explanation: "CSV stands for Comma-Separated Values—the most universal flat-file format for sharing tabular data.",
      },
    ],
    keyTakeaways: [
      "Analysts pull from databases, flat files (CSV/Excel), and SaaS APIs.",
      "Combining internal sales data with external context creates richer insights.",
      "Always verify time zones and shared keys when merging sources.",
    ],
  },
  {
    id: "fund-6",
    slug: "structured-vs-unstructured-data",
    subjectId: "fundamentals",
    title: "Structured vs Unstructured Data",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Structured data fits neatly into rows and columns like an Excel table. Unstructured data—like customer review paragraphs, photos, or voice calls—does not have a fixed table layout.",
    whyItMatters:
      "Excel, SQL, and Power BI are built primarily for structured data. Knowing the difference helps you understand when data is ready for analysis and when it needs extraction first.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "A product page has Structured data (Price: \$49, Rating: 4.5, Stock: 23) and Unstructured data (500 written customer reviews and uploaded product photos).",
    },
    visual: {
      type: "comparison",
      title: "Three Data Formats at a Glance",
      caption: "Structured, Semi-Structured, and Unstructured data.",
      items: [
        { label: "Structured", detail: "Fixed rows & columns (SQL tables, Excel sheets, CSVs).", highlight: true },
        { label: "Semi-Structured", detail: "Tagged or nested format (JSON, XML, email headers)." },
        { label: "Unstructured", detail: "Free text, images, PDFs, audio recordings, videos." },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Spot structured tables",
        detail: "Every column has one data type (e.g., Date, Number, Category) and every row represents one record.",
      },
      {
        stepTitle: "Recognise semi-structured JSON",
        detail: "APIs often return nested JSON like `{ \"user\": { \"name\": \"Sara\" } }`, which Power Query can flatten into columns.",
      },
      {
        stepTitle: "Turn unstructured text into structured tags",
        detail: "Tagging support emails as 'Billing', 'Shipping', or 'Bug' converts unstructured text into countable structured categories.",
      },
    ],
    practicalExample: {
      title: "Structured Table vs Semi-Structured JSON",
      language: "concept",
      code: `// Semi-structured JSON
{"order_id": 501, "customer": {"city": "Austin", "tier": "Gold"}, "total": 89.50}

// Flattened Structured Row
| order_id | city   | tier | total |
| 501      | Austin | Gold | 89.50 |`,
      explanation: "Power Query and Python Pandas can flatten JSON into clean structured columns in seconds.",
    },
    commonMistakes: [
      {
        mistake: "Putting notes, numbers, and dates all into one 'Comments' Excel column.",
        fix: "Keep one piece of information per column so you can filter and sum reliably.",
      },
    ],
    practiceExercise: {
      prompt: "Classify these three items as Structured, Semi-Structured, or Unstructured: (1) A bank statement CSV, (2) A customer voice call recording, (3) A JSON API response.",
      hint: "Tables = Structured; nested key-value = Semi-structured; audio = Unstructured.",
      solution: "1. CSV = Structured, 2. Voice call = Unstructured, 3. JSON = Semi-Structured.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Can SQL Query It Directly?",
      prompt: "Which of these can a standard SQL SELECT SUM() query aggregate immediately without pre-processing?",
      options: [
        "1,000 scanned PDF receipts",
        "A database table with numeric Amount column",
        "Customer WhatsApp voice notes",
      ],
      correctIndex: 1,
      revealExplanation: "Standard SQL aggregations require structured numeric columns.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which format is an example of Structured Data?",
        options: ["A SQL database table", "A JPEG photograph", "A video recording"],
        correctIndex: 0,
        explanation: "SQL tables organise data into strict rows and typed columns.",
      },
    ],
    keyTakeaways: [
      "Structured data lives in rows and columns and is easiest to analyse.",
      "Semi-structured data (JSON/XML) uses tags and can be flattened.",
      "Unstructured data (text, images, audio) needs tagging or extraction before charting.",
    ],
  },
  {
    id: "fund-7",
    slug: "data-analysis-workflow",
    subjectId: "fundamentals",
    title: "Data Analysis Workflow",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Great Data Analysts do not improvise. They follow a repeatable 6-step workflow—from defining the question to sharing the final recommendation—so nothing important gets missed.",
    whyItMatters:
      "Following a structured workflow prevents wasted hours, catches data errors early, and gives you a clear story to explain in job interviews.",
    realLifeExample: {
      industry: "SaaS Subscription",
      scenario:
        "A software company wants to reduce monthly cancellations. The analyst follows the 6-step workflow to discover that users who fail to invite a teammate in Week 1 cancel at 4x the rate.",
    },
    visual: {
      type: "flow",
      title: "The 6-Step Data Analysis Lifecycle",
      caption: "Repeat this cycle on every Excel, SQL, Python, or Power BI project.",
      items: [
        { label: "1. Ask", detail: "Define the business question & success metric" },
        { label: "2. Collect", detail: "Gather data from SQL, CSVs, or APIs" },
        { label: "3. Clean", detail: "Fix nulls, duplicates, types & outliers", highlight: true },
        { label: "4. Explore", detail: "Calculate stats, slice segments, find patterns" },
        { label: "5. Visualise", detail: "Build clear charts & interactive dashboards", highlight: true },
        { label: "6. Act", detail: "Present insights & track business impact" },
      ],
    },
    stepByStep: [
      { stepTitle: "Step 1: Ask", detail: "Clarify who needs the answer, what decision they will make, and by when." },
      { stepTitle: "Step 2: Collect", detail: "Pull raw tables and check row counts and date coverage." },
      { stepTitle: "Step 3: Clean", detail: "Remove duplicates, handle missing values, and standardise formats." },
      { stepTitle: "Step 4: Explore (EDA)", detail: "Run summary statistics (mean, median, min, max) and group comparisons." },
      { stepTitle: "Step 5: Visualise", detail: "Choose the right charts to highlight the key pattern." },
      { stepTitle: "Step 6: Act", detail: "Deliver a concise recommendation and measure the result later." },
    ],
    practicalExample: {
      title: "EDA (Exploratory Data Analysis) Quick Check",
      language: "sql",
      code: `SELECT
  COUNT(*) AS total_rows,
  MIN(order_date) AS first_date,
  MAX(order_date) AS last_date,
  AVG(order_amount) AS avg_amount
FROM orders;`,
      explanation: "Running this 4-metric check during Step 4 immediately verifies your date range and average values.",
    },
    commonMistakes: [
      {
        mistake: "Skipping Step 3 (Clean) and going straight to Step 5 (Visualise).",
        fix: "Always inspect for duplicates and nulls before building any chart.",
      },
    ],
    practiceExercise: {
      prompt: "You are given a 50,000-row CSV of hospital visits. List what you would check in Step 3 (Clean) before calculating average wait time.",
      hint: "Think about negative wait times, blank checkout times, and duplicate patient visit IDs.",
      solution:
        "Check for duplicate Visit_IDs, missing check-in/check-out timestamps, negative wait times (clock errors), and extreme outliers (e.g., 999 hours).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Where Does This Task Belong?",
      prompt: "Checking if 'Country' has both 'USA' and 'United States' and merging them into one label belongs to which step?",
      options: ["Step 1: Ask", "Step 3: Clean", "Step 6: Act"],
      correctIndex: 1,
      revealExplanation: "Standardising inconsistent category names is a classic Step 3 (Data Cleaning) task.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does EDA stand for in the data analysis workflow?",
        options: [
          "Automated Data Export",
          "Exploratory Data Analysis",
          "External Database Access",
        ],
        correctIndex: 1,
        explanation: "EDA (Exploratory Data Analysis) is Step 4, where you summarise and explore patterns in cleaned data.",
      },
    ],
    keyTakeaways: [
      "The 6 steps are Ask -> Collect -> Clean -> Explore -> Visualise -> Act.",
      "Cleaning and Exploring happen before building final dashboards.",
      "The workflow ends with an action or decision, not just a chart.",
    ],
  },
  {
    id: "fund-8",
    slug: "business-questions-and-kpis",
    subjectId: "fundamentals",
    title: "Business Questions & KPIs",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "A KPI (Key Performance Indicator) is a specific, measurable number that tells a business whether it is succeeding or falling behind on an important goal.",
    whyItMatters:
      "Dashboards fail when they show 30 random numbers. Great analysts pick 4 to 6 sharp KPIs that directly answer the leadership team's biggest questions.",
    realLifeExample: {
      industry: "Sales & E-Commerce",
      scenario:
        "Instead of just tracking 'Website Visits' (a vanity metric), an online store tracks Conversion Rate, Average Order Value (AOV), and Customer Retention Rate—because those three KPIs directly drive profit.",
    },
    visual: {
      type: "comparison",
      title: "Vanity Metrics vs Actionable KPIs",
      caption: "How to upgrade vague numbers into decision-ready KPIs.",
      items: [
        { label: "Vanity: Total App Downloads", detail: "Looks big, but people might delete the app in 2 minutes." },
        { label: "KPI: 30-Day Active Retention %", detail: "Shows how many users actually stick around and get value.", highlight: true },
        { label: "Vanity: Total Page Views", detail: "High traffic does not mean anyone is buying." },
        { label: "KPI: Checkout Conversion Rate %", detail: "Measures the percentage of visitors who complete a purchase.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Start with the business goal", detail: "Example: 'Grow profitable repeat customers.'" },
      { stepTitle: "Choose a ratio or rate, not just a raw count", detail: "Ratios (like Profit Margin % or Return Rate %) allow fair comparisons across months." },
      { stepTitle: "Attach a target and timeframe", detail: "Example: 'Keep Return Rate below 5% in Q3.'" },
    ],
    practicalExample: {
      title: "5 Essential Business KPIs Every Analyst Should Know",
      language: "concept",
      code: `Gross Profit Margin % = (Revenue - Cost_of_Goods) / Revenue
Customer Acquisition Cost (CAC) = Marketing_Spend / New_Customers
Average Order Value (AOV) = Total_Revenue / Total_Orders
Churn Rate % = Lost_Customers / Starting_Customers
YoY Growth % = (This_Year - Last_Year) / Last_Year`,
      explanation: "Notice that almost every strong KPI is a ratio (division) rather than a single standalone count.",
    },
    commonMistakes: [
      {
        mistake: "Showing a KPI without context (e.g., 'Revenue: \$120k' with no comparison).",
        fix: "Always pair a KPI with a target or previous period (e.g., '\$120k, +8% vs last month').",
      },
    ],
    practiceExercise: {
      prompt:
        "A gym had 500 members at the start of May, and 25 members cancelled during May. Calculate the Monthly Churn Rate %.",
      hint: "Churn Rate = Cancelled Members / Starting Members.",
      solution: "25 / 500 = 0.05 = 5% Monthly Churn Rate.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Pick the Better KPI",
      prompt: "A support team wants to measure customer satisfaction. Which KPI is strongest?",
      options: [
        "Total number of emails received",
        "First-Contact Resolution Rate (% solved in one reply)",
        "Number of support agents on payroll",
      ],
      correctIndex: 1,
      revealExplanation:
        "First-Contact Resolution Rate measures how effectively customers are helped, whereas email count just measures volume.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does KPI stand for?",
        options: [
          "Key Performance Indicator",
          "Known Process Integration",
          "Key Python Index",
        ],
        correctIndex: 0,
        explanation: "KPI stands for Key Performance Indicator—a measurable value showing progress toward a key goal.",
      },
    ],
    keyTakeaways: [
      "KPIs must tie directly to business goals and decisions.",
      "Prefer ratios and rates (%, averages) over raw vanity counts.",
      "Always display KPIs alongside a comparison (target, prior month, or prior year).",
    ],
  },
  {
    id: "fund-9",
    slug: "real-world-examples-of-data-analysis",
    subjectId: "fundamentals",
    title: "Real-World Examples of Data Analysis",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Data analytics is used in almost every industry today—from predicting supermarket stock needs to spotting hospital bottlenecks and optimising marketing budgets.",
    whyItMatters:
      "Seeing real examples across industries helps you choose portfolio projects that match the industry you want to work in.",
    realLifeExample: {
      industry: "Logistics & Supply Chain",
      scenario:
        "A delivery fleet analysed GPS route logs and discovered that left turns across busy intersections caused 28% of idle fuel waste and delays. Adjusting route software to favour right turns saved millions in fuel.",
    },
    visual: {
      type: "comparison",
      title: "Analytics Across 4 Major Industries",
      caption: "How different teams apply the exact same core analytical skills.",
      items: [
        { label: "Retail & E-Commerce", detail: "Basket analysis, stockout alerts, seasonal demand forecasting.", highlight: true },
        { label: "Finance & Banking", detail: "Fraud detection, loan default risk, expense variance." },
        { label: "Human Resources", detail: "Employee turnover prediction, hiring funnel speed, pay equity." },
        { label: "Marketing", detail: "Campaign ROI, customer segmentation (RFM), A/B landing page tests.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Pick a domain you understand", detail: "Sales, e-commerce, HR, or finance are great starting points." },
      { stepTitle: "Identify the core pain point", detail: "Every business cares about growing revenue, cutting waste, or keeping customers." },
      { stepTitle: "Translate it into metrics", detail: "For example, 'cutting waste' in a supermarket means tracking expired inventory %." },
    ],
    practicalExample: {
      title: "RFM Customer Segmentation (Marketing)",
      language: "concept",
      code: `R (Recency)   : Days since last purchase
F (Frequency) : Total number of orders
M (Monetary)  : Total amount spent

Champions = Low Recency + High Frequency + High Monetary`,
      explanation: "RFM is a simple, widely used framework any analyst can build in Excel, SQL, or Power BI.",
    },
    commonMistakes: [
      {
        mistake: "Thinking you need complex AI to deliver value in real companies.",
        fix: "90% of high-impact business wins come from clean data, clear segmentation, and timely dashboards.",
      },
    ],
    practiceExercise: {
      prompt: "If you were hired as a Data Analyst for a movie streaming app, list 3 metrics you would put on the CEO's weekly dashboard.",
      hint: "Think about subscribers, watch time, and cancellations.",
      solution:
        "1. Monthly Active Subscribers, 2. Average Weekly Watch Hours per User, 3. Monthly Churn Rate % (cancellations).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Industry Match",
      prompt: "Tracking 'Cost per Hire' and '90-Day New-Hire Retention' belongs to which analytics domain?",
      options: ["HR (People) Analytics", "Inventory Analytics", "Supply Chain Analytics"],
      correctIndex: 0,
      revealExplanation: "Hiring efficiency and employee retention are core HR Analytics KPIs.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In RFM customer analysis, what does 'M' stand for?",
        options: ["Marketing Spend", "Monetary Value (total spent)", "Monthly Churn"],
        correctIndex: 1,
        explanation: "RFM stands for Recency, Frequency, and Monetary value.",
      },
    ],
    keyTakeaways: [
      "Every industry uses the same core toolkit: SQL, Excel, Statistics, Python, and Power BI.",
      "RFM segmentation is a practical way to group customers in retail and marketing.",
      "High-impact analytics solves concrete business problems like churn, stockouts, or wasted spend.",
    ],
  },
];
