import { InterviewQuestion } from "@/utils/types";

export const FUNDAMENTALS_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "fundamentals/what-is-data-analytics": [
    {
      id: "iq-fund-1-1",
      question: "How would you explain data analytics to a non-technical store manager, and why does it matter?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clarity without jargon, focus on business decisions rather than tools, and a concrete example showing measurable impact.",
      sampleAnswer:
        "Data analytics is simply looking closely at our recorded numbers—like receipts, returns, and website visits—to replace guesswork with facts. For example, an e-commerce store might see rising sales but flat profit; analysing order data can reveal that free shipping on orders under $15 costs more than the margin earned, allowing us to set a smarter minimum threshold.",
      keyPoints: [
        "Connects raw records directly to business decisions and profit or efficiency.",
        "Avoids heavy technical jargon when speaking to operational stakeholders.",
        "Demonstrates value with a specific cause-and-effect outcome.",
      ],
      followUpTip:
        "If asked for a real example from your own work, keep it to three sentences: the problem, the metric you checked, and the decision taken.",
      quickCheck: {
        prompt: "What is the primary purpose of data analytics in a business setting?",
        options: [
          "To collect and store as many tables as possible",
          "To turn raw facts into evidence-based business decisions",
          "To build complex machine learning models for every task",
          "To replace stakeholder meetings with spreadsheets",
        ],
        correctIndex: 1,
        explanation:
          "Data analytics exists to transform raw records into actionable insights that guide better decisions.",
      },
    },
    {
      id: "iq-fund-1-2",
      question:
        "Imagine website traffic jumped 50% after a social campaign, yet total orders stayed flat. How do you investigate this?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Structured analytical thinking, awareness of conversion rate vs. raw volume, and checking data quality before jumping to conclusions.",
      sampleAnswer:
        "First, I would verify tracking wasn't inflated by bots or duplicate page views. Next, I'd compare the conversion rate (orders divided by visits) before and after the campaign and segment by traffic source and landing page. Usually, flat orders with surging traffic means the campaign attracted low-intent visitors or sent users to a broken checkout or out-of-stock page.",
      keyPoints: [
        "Verify tracking accuracy and rule out bot traffic first.",
        "Recognise that flat orders with rising visits equals a drop in conversion rate.",
        "Segment by channel, device, and funnel step to isolate the drop-off.",
      ],
      quickCheck: {
        prompt: "If visits increase by 50% while purchases remain unchanged, what happened to the conversion rate?",
        options: [
          "It increased by 50%",
          "It stayed exactly the same",
          "It decreased because fewer visitors per hundred purchased",
        ],
        correctIndex: 2,
        explanation:
          "Conversion rate = Purchases / Visits. When the denominator grows while the numerator stays constant, the rate drops.",
      },
    },
    {
      id: "iq-fund-1-3",
      question:
        "A manager hands you a 90-column CSV and asks you to 'find something interesting.' What is your first step?",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Discipline to clarify the business objective before opening tools, avoiding aimless charting.",
      sampleAnswer:
        "I would push back politely and ask what decision or pain point prompted the request—such as falling retention, high return rates, or rising shipping costs. Once we agree on one or two priority questions, I inspect the relevant columns, check row counts and units, and run targeted summaries instead of exploring 90 columns blindly.",
      keyPoints: [
        "Start with a specific business question, not a blank chart.",
        "Scope down to columns tied to the decision.",
        "Validate column definitions, units, and row counts early.",
      ],
    },
  ],

  "fundamentals/what-does-a-data-analyst-do": [
    {
      id: "iq-fund-2-1",
      question: "How does a Data Analyst's role differ from a Data Engineer and a Data Scientist?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Accurate boundaries across the three roles and clear understanding of where an analyst adds unique value.",
      sampleAnswer:
        "Data Engineers build and maintain the pipelines and warehouses so data lands reliably. Data Analysts query, clean, and analyse that data to build KPIs, dashboards, and recommendations for stakeholders. Data Scientists go further into predictive modelling, experimentation frameworks, and machine learning algorithms.",
      keyPoints: [
        "Data Engineer: pipelines, ingestion, and reliable storage.",
        "Data Analyst: querying, cleaning, dashboards, and business insights.",
        "Data Scientist: predictive ML models and advanced statistical algorithms.",
      ],
      quickCheck: {
        prompt: "Which team member is primarily responsible for building stakeholder dashboards and answering business questions from existing tables?",
        options: [
          "Data Engineer",
          "Data Analyst",
          "Database Administrator",
          "Network Architect",
        ],
        correctIndex: 1,
        explanation:
          "Data Analysts bridge raw warehouse tables and business decisions through querying, analysis, and reporting.",
      },
    },
    {
      id: "iq-fund-2-2",
      question: "A Marketing Lead asks, 'Did last week's email campaign work?' What questions do you ask before querying?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Stakeholder management, ability to translate vague requests into measurable metrics and baselines.",
      sampleAnswer:
        "I'd ask three things: First, how are we defining success—open rate, click-through rate, or attributed revenue? Second, what baseline are we comparing against—our prior campaign or the same week last year? Third, what attribution window should we use, such as purchases within 7 days of opening?",
      keyPoints: [
        "Clarify the exact success metric (engagement vs. revenue).",
        "Establish a fair comparison baseline or control group.",
        "Align on timeframe and attribution rules before writing SQL.",
      ],
      followUpTip:
        "Mentioning how you summarise findings back in 3 plain-English bullets shows strong communication maturity.",
    },
    {
      id: "iq-fund-2-3",
      question: "Roughly how do you expect to split your time as a Data Analyst between technical work and communication?",
      difficulty: "Beginner",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Realistic expectations—understanding that gathering requirements and presenting insights are major parts of the job.",
      sampleAnswer:
        "While SQL, Excel, and BI modelling take up a large share of my week, roughly 25–30% of the job is communication: clarifying requirements upfront with stakeholders, documenting definitions, and translating findings into clear next steps rather than sending raw spreadsheets.",
      keyPoints: [
        "Balances technical execution (SQL, Excel, Power BI) with stakeholder alignment.",
        "Emphasises concise executive summaries over raw data dumps.",
      ],
      quickCheck: {
        prompt: "What is the best deliverable to send a busy executive after completing an analysis?",
        options: [
          "A raw 50,000-row CSV attachment",
          "A 3-bullet summary with key findings, recommended action, and a supporting visual",
          "Your raw SQL script with no commentary",
        ],
        correctIndex: 1,
        explanation:
          "Executives need concise, decision-ready takeaways backed by visuals rather than raw files or unannotated code.",
      },
    },
  ],

  "fundamentals/types-of-data-analytics": [
    {
      id: "iq-fund-3-1",
      question: "Walk me through the four types of data analytics using a single retail scenario.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clean distinction between Descriptive, Diagnostic, Predictive, and Prescriptive analytics with a cohesive example.",
      sampleAnswer:
        "In a supermarket: Descriptive tells us June sales dropped 10%. Diagnostic digs into segments to reveal rainy weekends lowered foot traffic and cold-drink sales. Predictive forecasts next week's continued rain and lower demand. Prescriptive recommends cutting perishable stock orders by 15% and running a hot-coffee bundle promotion.",
      keyPoints: [
        "Descriptive = What happened; Diagnostic = Why it happened.",
        "Predictive = What is likely to happen; Prescriptive = What action to take.",
        "Each tier builds on accurate descriptive data underneath.",
      ],
      quickCheck: {
        prompt: "Investigating why customer support tickets spiked 35% last Thursday falls under which analytics type?",
        options: [
          "Descriptive Analytics",
          "Diagnostic Analytics",
          "Predictive Analytics",
          "Prescriptive Analytics",
        ],
        correctIndex: 1,
        explanation:
          "Diagnostic analytics drills down into historical data to uncover the root cause of a past change.",
      },
    },
    {
      id: "iq-fund-3-2",
      question:
        "Leadership wants a machine learning churn model immediately, even though Sales and Finance still disagree on basic monthly customer counts. How do you advise them?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Pragmatism and maturity—understanding that Descriptive foundations must be trustworthy before Predictive work.",
      sampleAnswer:
        "I would recommend pausing the predictive model briefly to align on descriptive definitions first. If Sales and Finance cannot agree on who counts as an active or churned customer, any ML model trained on that data will produce unreliable predictions—classic garbage in, garbage out. Locking down clean historical definitions takes a fraction of the time and makes future modelling accurate.",
      keyPoints: [
        "Recognises dependency: Predictive relies on clean Descriptive data.",
        "Reconciles metric definitions across departments before modelling.",
        "Protects leadership from acting on flawed predictions.",
      ],
    },
    {
      id: "iq-fund-3-3",
      question: "Give an example of Prescriptive Analytics you might see in banking or e-commerce.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding that Prescriptive Analytics outputs a specific recommended or automated action, not just a forecast.",
      sampleAnswer:
        "In banking, a fraud system that scores a transaction and automatically blocks the card or triggers an SMS verification is prescriptive—it chooses an action based on risk. In e-commerce, dynamic pricing or recommending a 10% retention discount specifically to high-value customers at high churn risk is also prescriptive.",
      keyPoints: [
        "Goes beyond forecasting a number to recommending or triggering an action.",
        "Combines predicted risk or demand with business rules.",
      ],
      quickCheck: {
        prompt: "Which of the following is an example of Predictive Analytics?",
        options: [
          "Showing total Q1 revenue on a bar chart",
          "Forecasting next quarter's product demand using historical trends",
          "Grouping last year's returns by warehouse",
        ],
        correctIndex: 1,
        explanation:
          "Predictive analytics uses historical patterns to estimate future outcomes.",
      },
    },
  ],

  "fundamentals/data-analyst-responsibilities": [
    {
      id: "iq-fund-4-1",
      question:
        "Your Power BI dashboard shows $502,000 in June revenue, while Finance's official close shows $490,000. How do you resolve the discrepancy?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Systematic reconciliation skills, awareness of business definitions (refunds, tax, test accounts, timestamps), and ownership of data trust.",
      sampleAnswer:
        "I never ignore a discrepancy—losing Finance's trust ruins a dashboard. I'd compare the exact filters and definitions side by side: check whether my query includes cancelled or refunded orders, sales tax, shipping fees, internal test orders, or uses UTC instead of local close dates. Once I isolate the $12,000 gap, I align the logic and document the rule on the report.",
      keyPoints: [
        "Reconciles against the system of record before sharing.",
        "Checks common culprits: refunds, taxes, test accounts, and timezone cutoffs.",
        "Documents metric definitions so numbers stay consistent across teams.",
      ],
      quickCheck: {
        prompt: "Why is it critical to document how a KPI like 'Active Customer' is defined?",
        options: [
          "So Marketing, Sales, and Finance report consistent, comparable numbers",
          "Because SQL queries fail without written comments",
          "To increase dashboard file size",
        ],
        correctIndex: 0,
        explanation:
          "Shared, documented metric definitions prevent conflicting KPIs across departments.",
      },
    },
    {
      id: "iq-fund-4-2",
      question: "What responsibilities does a Data Analyst have regarding customer privacy and governance?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Awareness of PII handling, least-privilege access, anonymisation, and documentation.",
      sampleAnswer:
        "Analysts should avoid pulling or exposing Personally Identifiable Information—like full names, emails, or phone numbers—unless strictly required. In dashboards, shared extracts, and portfolios, we should mask or aggregate IDs, verify refresh timestamps, and document metric rules so anyone auditing the report knows what data was used.",
      keyPoints: [
        "Exclude or mask PII (emails, phone numbers) in reports and exports.",
        "Maintain auditability with documented rules and visible refresh timestamps.",
      ],
      quickCheck: {
        prompt: "You are building a public portfolio dashboard from a customer dataset. What should you do with customer emails and phone numbers?",
        options: [
          "Keep them visible in a detail table for realism",
          "Remove or anonymise/mask them before publishing",
          "Store them in a hidden slicer",
        ],
        correctIndex: 1,
        explanation:
          "Sensitive PII should always be removed or anonymised before sharing dashboards externally.",
      },
    },
  ],

  "fundamentals/data-collection-and-data-sources": [
    {
      id: "iq-fund-5-1",
      question:
        "When combining Google Ads spend CSVs with an internal PostgreSQL orders table, what traps do you watch out for?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Attention to join keys, granularity mismatches, and timezone alignment across different source systems.",
      sampleAnswer:
        "First, I verify the join key and granularity—Ad spend is usually daily per campaign, whereas orders are per transaction, so I aggregate orders to the same Date + Campaign level before joining to avoid duplicating spend. Second, I check time zones, since ad platforms often export in local account time while production databases store UTC. Third, I check refresh schedules so partial 'today' data isn't compared unfairly.",
      keyPoints: [
        "Align granularity before joining (aggregate transactions to daily campaign level).",
        "Standardise time zones (UTC vs. local time) across sources.",
        "Verify refresh cadence and completeness of each export.",
      ],
      quickCheck: {
        prompt: "You join an internal sales database (UTC timestamps) with a marketing CSV (EST dates) on Date without converting time zones. What issue occurs?",
        options: [
          "The CSV automatically converts to JSON",
          "Late-evening sales shift into the next calendar day, distorting daily ROAS",
          "SQL refuses to run the query",
        ],
        correctIndex: 1,
        explanation:
          "Mismatched time zones misalign daily boundaries and distort metrics like daily Return on Ad Spend.",
      },
    },
    {
      id: "iq-fund-5-2",
      question: "Give an example of combining internal and external data sources to improve an operational decision.",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Ability to see beyond internal tables and identify external context that explains variance.",
      sampleAnswer:
        "For a hotel or retail chain, internal sources include the reservation or POS database and loyalty app logs. Combining those with external data—such as local weather forecasts or city conference and holiday calendars—helps explain sudden occupancy spikes and improves staffing or inventory planning.",
      keyPoints: [
        "Internal sources capture company transactions and behaviour.",
        "External sources (weather, holidays, census) explain macro shifts.",
      ],
      quickCheck: {
        prompt: "Which source is most reliable when you need exact payment statuses for 500,000 orders?",
        options: [
          "A manually maintained Excel workbook",
          "The company's transactional SQL database",
          "Screenshots from weekly marketing slides",
        ],
        correctIndex: 1,
        explanation:
          "The transactional SQL database is the system of record for high-volume operational events.",
      },
    },
  ],

  "fundamentals/structured-vs-unstructured-data": [
    {
      id: "iq-fund-6-1",
      question:
        "What is the difference between structured, semi-structured, and unstructured data, and how does an analyst work with each?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear definitions, examples of each format, and practical knowledge of how semi/unstructured data is prepared for BI.",
      sampleAnswer:
        "Structured data sits in fixed rows and typed columns—like SQL tables or clean CSVs—and is ready for SQL and Power BI. Semi-structured data, such as JSON or XML from APIs, uses nested tags and key-value pairs that we flatten in Power Query or Python. Unstructured data includes support text, PDFs, audio, or images, which we first tag, classify, or extract fields from before charting.",
      keyPoints: [
        "Structured: strict schema of rows and typed columns (SQL, Excel).",
        "Semi-structured: nested tags/keys (JSON, XML) that require flattening.",
        "Unstructured: free text, PDFs, audio, images requiring extraction or tagging.",
      ],
      quickCheck: {
        prompt: "An API returns `{\"order_id\": 501, \"customer\": {\"city\": \"Austin\", \"tier\": \"Gold\"}}`. How is this data classified?",
        options: [
          "Structured data",
          "Semi-structured data",
          "Unstructured data",
        ],
        correctIndex: 1,
        explanation:
          "JSON uses nested key-value pairs without a fixed flat table schema, making it semi-structured.",
      },
    },
    {
      id: "iq-fund-6-2",
      question:
        "A team keeps order notes, discount amounts, and follow-up dates inside a single free-text 'Comments' column in Excel. Why is this a problem and how do you fix it?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding of atomic columns (one attribute per column) and practical remediation.",
      sampleAnswer:
        "Mixing numbers, dates, and notes into one unstructured text field prevents reliable filtering, summing, or date grouping. To fix it, I would parse out the structured attributes into dedicated typed columns—Discount_Amount (Decimal), FollowUp_Date (Date), and Order_Notes (Text)—using Power Query or Python, and update the intake form so future entries stay separated.",
      keyPoints: [
        "One piece of information per column enables accurate aggregation and filtering.",
        "Fix both the historical dataset (parsing) and the upstream capture process.",
      ],
    },
  ],

  "fundamentals/data-analysis-workflow": [
    {
      id: "iq-fund-7-1",
      question: "Walk me through your end-to-end data analysis workflow when starting a brand-new project.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "A repeatable, structured lifecycle from business question to action—without skipping cleaning or validation.",
      sampleAnswer:
        "I follow six steps: Ask, Collect, Clean, Explore, Visualise, and Act. First, I align with the stakeholder on the question and success metric. Then I extract the data, check row counts and dates, and clean duplicates, nulls, and types. During Exploratory Data Analysis (EDA), I calculate summary stats and segment comparisons before building visuals and delivering clear recommendations.",
      keyPoints: [
        "Ask -> Collect -> Clean -> Explore (EDA) -> Visualise -> Act.",
        "Cleaning and EDA always happen before final dashboard design.",
        "Ends with an action or measurable decision, not just charts.",
      ],
      quickCheck: {
        prompt: "Merging 'USA' and 'United States' into a single consistent label belongs to which workflow stage?",
        options: [
          "Step 1: Ask",
          "Step 3: Clean",
          "Step 5: Visualise",
          "Step 6: Act",
        ],
        correctIndex: 1,
        explanation:
          "Standardising inconsistent category values is a core Data Cleaning step before exploration and charting.",
      },
    },
    {
      id: "iq-fund-7-2",
      question:
        "You receive a 50,000-row dataset of hospital visits to calculate average wait times. What specific checks do you run during Cleaning and EDA before reporting the average?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Practical domain checks: primary key uniqueness, timestamps, negative durations, outliers, and distribution skew.",
      sampleAnswer:
        "I'd check for duplicate Visit_IDs, missing check-in or check-out timestamps, and negative wait times caused by clock or AM/PM entry errors. Then I'd run MIN, MAX, Mean, and Median wait times to spot extreme outliers—like a forgotten check-out showing 999 hours—so the reported average isn't skewed.",
      keyPoints: [
        "Verify Visit_ID uniqueness and completeness of timestamps.",
        "Catch impossible values (negative durations, extreme outliers).",
        "Compare mean vs. median during EDA to check for skew.",
      ],
      quickCheck: {
        prompt: "What does EDA stand for in the data analysis lifecycle?",
        options: [
          "Enterprise Data Architecture",
          "Exploratory Data Analysis",
          "External Database Access",
        ],
        correctIndex: 1,
        explanation:
          "Exploratory Data Analysis (EDA) is the stage where analysts compute summary stats and uncover patterns in cleaned data.",
      },
    },
    {
      id: "iq-fund-7-3",
      question:
        "Have you ever noticed a data flaw late in an analysis after building charts? How did you handle it?",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Integrity, ownership, and adjusting your process so the mistake doesn't recur.",
      sampleAnswer:
        "In a practice project, I charted monthly revenue before noticing trailing spaces had split a top category into two bars and some test rows were included. I paused sharing, documented a pre-chart checklist—checking distinct category counts, row counts, and date ranges in SQL—fixed the cleaning layer, and verified totals before presenting.",
      keyPoints: [
        "Prioritises accuracy over rushing a visual out.",
        "Installs a repeatable sanity check to prevent future errors.",
      ],
    },
  ],

  "fundamentals/business-questions-and-kpis": [
    {
      id: "iq-fund-8-1",
      question: "What separates an actionable KPI from a vanity metric? Give an example.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding that KPIs tie to business outcomes, usually use ratios/rates, and prompt decisions—unlike raw cumulative counts.",
      sampleAnswer:
        "A vanity metric looks impressive on paper—like total app downloads or total page views—but doesn't tell you if the business is healthy or what action to take. An actionable KPI is usually a ratio or rate tied directly to a goal, like 30-Day Active Retention % or Checkout Conversion Rate %, paired with a target or prior-period comparison.",
      keyPoints: [
        "Vanity metrics measure raw volume without indicating value or health.",
        "Actionable KPIs use ratios/rates (%, AOV, Churn) tied to goals.",
        "Always pair a KPI with context (target, MoM, or YoY comparison).",
      ],
      quickCheck: {
        prompt: "A customer support team wants to measure service effectiveness, not just workload. Which KPI is strongest?",
        options: [
          "Total emails received this month",
          "First-Contact Resolution Rate (% solved in one reply)",
          "Total number of support agents on payroll",
        ],
        correctIndex: 1,
        explanation:
          "First-Contact Resolution Rate directly measures how effectively issues are solved, whereas email volume only shows load.",
      },
    },
    {
      id: "iq-fund-8-2",
      question:
        "An e-commerce founder asks you to design a 4-KPI executive summary for profitability and growth. Which 4 KPIs do you pick and why?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Commercial acumen—balancing acquisition, transaction value, retention, and margin rather than listing 15 metrics.",
      sampleAnswer:
        "I would focus on four complementary KPIs: (1) Gross Profit Margin % to confirm sales are actually profitable after product costs, (2) Average Order Value (AOV) to track basket size, (3) Customer Acquisition Cost (CAC) to monitor marketing efficiency, and (4) Monthly Churn or Repeat Purchase Rate to ensure we keep the customers we pay to acquire.",
      keyPoints: [
        "Covers profitability (Gross Margin %), basket size (AOV), efficiency (CAC), and retention (Churn).",
        "Keeps the executive view focused (4–6 sharp KPIs).",
      ],
      followUpTip:
        "Be ready to state the exact formula for any KPI you propose, such as Gross Margin % = (Revenue - COGS) / Revenue.",
    },
    {
      id: "iq-fund-8-3",
      question:
        "A subscription gym started May with 500 active members, added 40 new members, and saw 25 cancellations during May. How do you calculate Monthly Churn Rate %?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Accuracy with standard denominator conventions (starting customers, not ending or net).",
      sampleAnswer:
        "Monthly Churn Rate % is Cancelled Members divided by Starting Members for that period, so 25 / 500 = 5%. Keeping the 40 new signups separate in Acquisition/Growth avoids hiding churn behind new sales.",
      keyPoints: [
        "Churn Rate = Lost Customers / Starting Customers = 25 / 500 = 5%.",
        "Do not mix new signups into the churn denominator.",
      ],
      quickCheck: {
        prompt: "Which formula correctly calculates Average Order Value (AOV)?",
        options: [
          "Total Revenue / Total Orders",
          "Total Orders / Total Customers",
          "(Revenue - Cost) / Marketing Spend",
        ],
        correctIndex: 0,
        explanation:
          "AOV measures the average dollar value spent each time a customer places an order: Total Revenue / Total Orders.",
      },
    },
  ],

  "fundamentals/real-world-examples-of-data-analysis": [
    {
      id: "iq-fund-9-1",
      question: "How does RFM segmentation work, and how would a retail marketing team use it?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear grasp of Recency, Frequency, and Monetary value and how segments translate into targeted campaigns.",
      sampleAnswer:
        "RFM scores customers on three behaviours: Recency (days since last purchase), Frequency (total orders), and Monetary (total spend). By grouping customers into segments—like Champions (recent, frequent, high spend) versus At-Risk (used to buy often, haven't bought recently)—marketing can send VIP perks to Champions and win-back offers only to At-Risk shoppers instead of discounting everyone.",
      keyPoints: [
        "R = Recency, F = Frequency, M = Monetary value.",
        "Enables targeted retention and loyalty actions without heavy ML.",
      ],
      quickCheck: {
        prompt: "In RFM customer analysis, what does 'R' measure?",
        options: [
          "Return rate percentage",
          "Recency (days since the customer's last purchase)",
          "Revenue margin per item",
        ],
        correctIndex: 1,
        explanation:
          "Recency tracks how recently a customer made a purchase—lower days since last order indicates higher engagement.",
      },
    },
    {
      id: "iq-fund-9-2",
      question:
        "If you joined a video streaming company as a Data Analyst, what 3 core metrics would you track on the CEO's weekly scorecard?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Ability to map an industry's business model (subscriptions + engagement) to concrete KPIs.",
      sampleAnswer:
        "I would track: (1) Monthly Active Subscribers to measure overall reach, (2) Average Weekly Watch Hours per User as an engagement health signal, and (3) Monthly Churn Rate % to catch cancellation spikes early—since watch-time drops usually precede cancellations.",
      keyPoints: [
        "Pairs subscriber scale with engagement depth and retention.",
        "Connects leading indicators (watch hours) to lagging outcomes (churn).",
      ],
      quickCheck: {
        prompt: "Tracking 'Cost per Hire' and '90-Day New-Hire Retention' belongs to which analytics domain?",
        options: [
          "Supply Chain Analytics",
          "HR (People) Analytics",
          "Credit Risk Analytics",
        ],
        correctIndex: 1,
        explanation:
          "Hiring efficiency and employee retention are foundational People / HR Analytics KPIs.",
      },
    },
  ],
};
