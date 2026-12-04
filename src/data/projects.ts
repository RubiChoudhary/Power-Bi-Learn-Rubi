import { PortfolioProject } from "@/utils/types";

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    slug: "sales-performance-dashboard",
    title: "Sales Performance Dashboard",
    domain: "B2B & Retail Sales",
    level: "Beginner",
    duration: "3–4 hours",
    tools: ["Excel / Power Query", "Power BI", "DAX"],
    businessProblem:
      "Regional sales directors receive 12 separate monthly spreadsheets and cannot see which regions, reps, or product lines are driving profit versus discounting too heavily.",
    objective:
      "Build an executive Power BI Sales Performance Dashboard tracking Revenue, Gross Profit, Margin %, and YoY Growth across regions and product categories.",
    datasetStructure: [
      {
        tableName: "Fact_Sales",
        columns: [
          { name: "Order_ID", type: "Text", description: "Unique order identifier" },
          { name: "Order_Date", type: "Date", description: "Date of transaction" },
          { name: "Region", type: "Text", description: "North, South, East, West" },
          { name: "Category", type: "Text", description: "Electronics, Furniture, Office" },
          { name: "Units", type: "Integer", description: "Quantity sold" },
          { name: "Revenue", type: "Decimal", description: "Net sales amount ($)" },
          { name: "Cost", type: "Decimal", description: "Product cost ($)" },
        ],
      },
    ],
    sampleCsvFilename: "sales_performance_sample.csv",
    sampleCsvContent: `Order_ID,Order_Date,Region,Category,Units,Revenue,Cost
ORD-1001,2026-01-05,West,Electronics,4,1200,780
ORD-1002,2026-01-08,East,Furniture,2,850,560
ORD-1003,2026-01-12,North,Office,10,320,180
ORD-1004,2026-02-02,South,Electronics,3,960,610
ORD-1005,2026-02-14,West,Furniture,5,2100,1450
ORD-1006,2026-03-01,East,Electronics,6,1800,1100
ORD-1007,2026-03-18,North,Furniture,2,740,510
ORD-1008,2026-04-04,West,Office,15,450,240`,
    cleaningSteps: [
      "Promote first row as headers and verify `Order_Date` as Date type.",
      "Trim and standardise `Region` and `Category` casing.",
      "Remove any duplicate `Order_ID` rows and verify `Revenue > 0`.",
      "Create a continuous `Dim_Date` table and connect to `Order_Date`.",
    ],
    analysisProcess: [
      "Compute Total Revenue, Total Cost, Gross Profit, and Profit Margin % in DAX.",
      "Build YoY and MoM comparison measures using Time Intelligence.",
      "Identify top-performing regions and low-margin categories.",
    ],
    kpis: [
      { name: "Total Revenue", formula: "SUM(Fact_Sales[Revenue])", meaning: "Top-line sales generated" },
      { name: "Gross Profit", formula: "SUM(Fact_Sales[Revenue]) - SUM(Fact_Sales[Cost])", meaning: "Profit before overhead" },
      { name: "Gross Margin %", formula: "DIVIDE([Gross Profit], [Total Revenue])", meaning: "Profitability per dollar sold" },
    ],
    dashboardRequirements: [
      "Top row of 4 KPI cards (Revenue, Profit, Margin %, Orders).",
      "Monthly Revenue Trend line chart.",
      "Region & Category breakdown horizontal bar chart.",
      "Year and Region Slicers with a Reset Filters button.",
    ],
    expectedInsights: [
      "West region drives the highest revenue, while Office Supplies carries the highest Gross Margin %.",
      "Q1–Q2 momentum shows Electronics accelerating fastest.",
    ],
    presentationTips: [
      "Lead with the top-line YoY headline before walking through regional breakdowns.",
      "Recommend shifting promo focus toward high-margin bundles.",
    ],
  },
  {
    slug: "ecommerce-analysis",
    title: "E-Commerce Funnel & Product Analysis",
    domain: "E-Commerce",
    level: "Beginner",
    duration: "4 hours",
    tools: ["SQL", "Excel", "Power BI"],
    businessProblem:
      "An online store has growing traffic and orders, but rising return rates and shipping costs are eroding net profit.",
    objective:
      "Analyse checkout conversion, Average Order Value (AOV), category return rates, and shipping cost impact.",
    datasetStructure: [
      {
        tableName: "Orders",
        columns: [
          { name: "Order_ID", type: "Text", description: "Order key" },
          { name: "Order_Date", type: "Date", description: "Order timestamp" },
          { name: "Category", type: "Text", description: "Apparel, Footwear, Home" },
          { name: "Order_Value", type: "Decimal", description: "Checkout total ($)" },
          { name: "Shipping_Cost", type: "Decimal", description: "Courier cost ($)" },
          { name: "Is_Returned", type: "Text", description: "Yes / No" },
        ],
      },
    ],
    sampleCsvFilename: "ecommerce_orders_sample.csv",
    sampleCsvContent: `Order_ID,Order_Date,Category,Order_Value,Shipping_Cost,Is_Returned
EC-201,2026-01-10,Apparel,45,6,Yes
EC-202,2026-01-11,Footwear,110,8,No
EC-203,2026-01-14,Home,85,7,No
EC-204,2026-02-03,Apparel,18,6,Yes
EC-205,2026-02-09,Footwear,130,8,No
EC-206,2026-02-19,Home,64,7,No`,
    cleaningSteps: [
      "Standardise `Is_Returned` to Boolean/clean Yes-No.",
      "Filter out test orders and ensure `Order_Value > 0`.",
    ],
    analysisProcess: [
      "Calculate Return Rate % by Category using SQL `CASE` or DAX `CALCULATE`.",
      "Compare Shipping Cost as a % of Order Value for orders under \$25 vs \$25+.",
    ],
    kpis: [
      { name: "Average Order Value (AOV)", formula: "DIVIDE([Total Revenue], [Total Orders])", meaning: "Average spend per checkout" },
      { name: "Return Rate %", formula: "DIVIDE([Returned Orders], [Total Orders])", meaning: "Share of orders sent back" },
    ],
    dashboardRequirements: [
      "Category Return Rate bar chart highlighting categories > 15%.",
      "Order Value Band vs Shipping % comparison.",
    ],
    expectedInsights: [
      "Small orders under \$25 lose up to 33% of value to shipping.",
      "Apparel has a significantly higher return rate than Home goods.",
    ],
    presentationTips: [
      "Propose a \$25 minimum for free shipping and size-guide improvements on Apparel pages.",
    ],
  },
  {
    slug: "customer-behaviour-analysis",
    title: "Customer Behaviour & RFM Segmentation",
    domain: "Customer Analytics",
    level: "Intermediate",
    duration: "5 hours",
    tools: ["SQL", "Python (Pandas)", "Power BI"],
    businessProblem:
      "Marketing sends the exact same discount email to all 20,000 customers—wasting margin on loyal buyers while failing to re-activate slipping customers.",
    objective:
      "Segment customers using RFM (Recency, Frequency, Monetary) scoring to tailor retention and VIP campaigns.",
    datasetStructure: [
      {
        tableName: "Customer_Orders",
        columns: [
          { name: "Customer_ID", type: "Text", description: "Unique customer ID" },
          { name: "Order_Date", type: "Date", description: "Purchase date" },
          { name: "Amount", type: "Decimal", description: "Order spend ($)" },
        ],
      },
    ],
    sampleCsvFilename: "customer_behaviour_sample.csv",
    sampleCsvContent: `Customer_ID,Order_Date,Amount
C-01,2026-01-05,120
C-01,2026-02-10,145
C-01,2026-03-15,210
C-02,2025-08-12,45
C-03,2026-03-20,310
C-04,2025-11-01,80`,
    cleaningSteps: [
      "Remove guest rows with missing `Customer_ID`.",
      "Aggregate per customer: `Days_Since_Last`, `Total_Orders`, `Total_Spend`.",
    ],
    analysisProcess: [
      "Score R, F, M into quartiles (1–4) in Python or SQL.",
      "Group into `Champions`, `Loyal`, `At Risk`, and `Hibernating` segments.",
    ],
    kpis: [
      { name: "Repeat Purchase Rate %", formula: "Repeat Customers / Total Customers", meaning: "Loyalty health" },
      { name: "Customer Lifetime Value (LTV)", formula: "AVG(Customer Total Spend)", meaning: "Revenue per customer" },
    ],
    dashboardRequirements: [
      "Segment count & revenue contribution treemap/bar chart.",
      "At-Risk VIP customer drill-through list.",
    ],
    expectedInsights: [
      "Top 20% 'Champions' generate over 55% of total revenue.",
      "A clear group of high-spend customers hasn't ordered in 90+ days ('At Risk').",
    ],
    presentationTips: [
      "Recommend exclusive early-access perks for Champions (no discounts needed) and targeted win-back coupons for At-Risk buyers.",
    ],
  },
  {
    slug: "hr-analytics-dashboard",
    title: "HR Analytics & Employee Attrition Dashboard",
    domain: "Human Resources",
    level: "Intermediate",
    duration: "4 hours",
    tools: ["Excel", "Power BI", "DAX"],
    businessProblem:
      "Employee turnover has climbed to 19%, increasing recruiting costs and slowing project delivery—leadership needs to know which departments and tenure bands are most affected.",
    objective:
      "Build an HR People Analytics dashboard tracking Headcount, Attrition Rate %, Tenure, and Department turnover drivers.",
    datasetStructure: [
      {
        tableName: "Employees",
        columns: [
          { name: "Employee_ID", type: "Text", description: "Unique staff ID" },
          { name: "Department", type: "Text", description: "Sales, Engineering, Support, HR" },
          { name: "Tenure_Years", type: "Decimal", description: "Years at company" },
          { name: "Monthly_Income", type: "Decimal", description: "Salary ($)" },
          { name: "Overtime", type: "Text", description: "Yes / No" },
          { name: "Attrition", type: "Text", description: "Yes / No" },
        ],
      },
    ],
    sampleCsvFilename: "hr_attrition_sample.csv",
    sampleCsvContent: `Employee_ID,Department,Tenure_Years,Monthly_Income,Overtime,Attrition
E-101,Sales,1.2,4200,Yes,Yes
E-102,Engineering,4.5,7800,No,No
E-103,Support,0.8,3600,Yes,Yes
E-104,Sales,3.1,5100,No,No
E-105,Engineering,2.4,7200,No,No`,
    cleaningSteps: [
      "Anonymise names before building public portfolio visuals.",
      "Create `Tenure_Band` (`<1 yr`, `1-3 yrs`, `3+ yrs`) in Power Query.",
    ],
    analysisProcess: [
      "Calculate Attrition Rate % overall and by Department, Overtime, and Tenure Band.",
    ],
    kpis: [
      { name: "Total Headcount", formula: "COUNTROWS(Employees)", meaning: "Total workforce" },
      { name: "Attrition Rate %", formula: "DIVIDE([Attrition Count], [Total Headcount])", meaning: "% of staff who left" },
    ],
    dashboardRequirements: [
      "KPI Cards: Headcount, Leavers, Attrition %, Avg Tenure.",
      "Overtime vs Attrition comparison bar chart.",
    ],
    expectedInsights: [
      "Employees working frequent Overtime have nearly 2.5x higher attrition.",
      "First-year Support and Sales staff account for the highest turnover.",
    ],
    presentationTips: [
      "Recommend workload balancing and 90-day onboarding check-ins in Support and Sales.",
    ],
  },
  {
    slug: "financial-performance-analysis",
    title: "Financial Performance & Budget Variance Analysis",
    domain: "Finance (FP&A)",
    level: "Intermediate",
    duration: "4–5 hours",
    tools: ["Excel", "Power BI", "DAX"],
    businessProblem:
      "Department heads track Actual expenses in one workbook and Budget targets in another, making it slow to spot overspending before quarter-end.",
    objective:
      "Unify `Fact_Actuals` and `Fact_Budget` via shared `Dim_Date` and `Dim_Account` tables to track Budget Variance ($) and Variance %.",
    datasetStructure: [
      {
        tableName: "Fact_Financials",
        columns: [
          { name: "Month", type: "Date", description: "First of month" },
          { name: "Department", type: "Text", description: "Marketing, IT, Ops" },
          { name: "Account_Type", type: "Text", description: "Revenue / Expense" },
          { name: "Actual", type: "Decimal", description: "Actual ($)" },
          { name: "Budget", type: "Decimal", description: "Planned ($)" },
        ],
      },
    ],
    sampleCsvFilename: "financial_variance_sample.csv",
    sampleCsvContent: `Month,Department,Account_Type,Actual,Budget
2026-01-01,Marketing,Expense,48000,45000
2026-01-01,IT,Expense,61000,65000
2026-02-01,Marketing,Expense,52000,45000
2026-02-01,Ops,Expense,74000,72000`,
    cleaningSteps: [
      "Unpivot monthly budget columns if sourced from a wide Excel sheet.",
      "Ensure `Actual` and `Budget` share conformed `Dim_Date` and `Dim_Department` tables.",
    ],
    analysisProcess: [
      "Build `Variance = [Actual] - [Budget]` and `Variance % = DIVIDE([Variance], [Budget])`.",
      "Apply conditional colour formatting (Red when Expense > Budget).",
    ],
    kpis: [
      { name: "Actual vs Budget ($)", formula: "[Total Actual] - [Total Budget]", meaning: "Dollar variance" },
      { name: "Variance %", formula: "DIVIDE([Variance $], [Total Budget])", meaning: "% over/under plan" },
    ],
    dashboardRequirements: [
      "Departmental Actual vs Budget clustered bar chart.",
      "Monthly Variance Matrix with Red/Green conditional icons.",
    ],
    expectedInsights: [
      "Marketing exceeded Q1 expense budget by +11%, while IT stayed 6% under budget.",
    ],
    presentationTips: [
      "Distinguish clearly between favourable variance (Revenue > Budget) and unfavourable variance (Expense > Budget).",
    ],
  },
  {
    slug: "marketing-campaign-analysis",
    title: "Marketing Campaign ROI & Channel Attribution",
    domain: "Digital Marketing",
    level: "Intermediate",
    duration: "4 hours",
    tools: ["SQL", "Python / Excel", "Power BI"],
    businessProblem:
      "The marketing team spends \$50K/month across Google Ads, Meta, Email, and Influencers without knowing which channel delivers the lowest Customer Acquisition Cost (CAC) and highest ROAS.",
    objective:
      "Evaluate Impressions, CTR, Conversion Rate, CAC, and Return on Ad Spend (ROAS) across all channels.",
    datasetStructure: [
      {
        tableName: "Campaigns",
        columns: [
          { name: "Campaign_Name", type: "Text", description: "Campaign title" },
          { name: "Channel", type: "Text", description: "Google, Meta, Email, Influencer" },
          { name: "Spend", type: "Decimal", description: "Ad spend ($)" },
          { name: "Clicks", type: "Integer", description: "Link clicks" },
          { name: "Conversions", type: "Integer", description: "Purchases" },
          { name: "Revenue", type: "Decimal", description: "Attributed revenue ($)" },
        ],
      },
    ],
    sampleCsvFilename: "marketing_campaigns_sample.csv",
    sampleCsvContent: `Campaign_Name,Channel,Spend,Clicks,Conversions,Revenue
Spring_Search,Google,12000,4800,240,42000
Retarget_Social,Meta,8500,6200,140,21000
VIP_Newsletter,Email,1200,3100,190,28500
Creator_Drop,Influencer,9000,2900,75,11250`,
    cleaningSteps: [
      "Standardise Channel names and verify `Spend >= 0`.",
    ],
    analysisProcess: [
      "Calculate `ROAS = DIVIDE(SUM(Revenue), SUM(Spend))` and `CAC = DIVIDE(SUM(Spend), SUM(Conversions))`.",
    ],
    kpis: [
      { name: "ROAS", formula: "DIVIDE([Total Revenue], [Total Spend])", meaning: "Revenue earned per $1 spent" },
      { name: "CAC", formula: "DIVIDE([Total Spend], [Total Conversions])", meaning: "Cost per new purchase" },
    ],
    dashboardRequirements: [
      "Channel ROAS vs Spend scatter/bar comparison.",
      "Funnel breakdown from Clicks to Conversions.",
    ],
    expectedInsights: [
      "Email achieves 23.8x ROAS at minimal cost; Influencer campaigns have high CAC.",
    ],
    presentationTips: [
      "Recommend reallocating 20% of low-ROAS spend into high-converting Search & Email retention.",
    ],
  },
  {
    slug: "inventory-analysis",
    title: "Inventory & Stockout Risk Analysis",
    domain: "Supply Chain & Retail",
    level: "Advanced",
    duration: "5 hours",
    tools: ["SQL", "Power BI", "DAX"],
    businessProblem:
      "Warehouses simultaneously suffer from stockouts on top-selling items and dead cash tied up in slow-moving overstock.",
    objective:
      "Calculate Days of Inventory on Hand (DOH), classify SKUs with ABC Analysis, and flag Reorder Alerts.",
    datasetStructure: [
      {
        tableName: "Inventory",
        columns: [
          { name: "SKU", type: "Text", description: "Product code" },
          { name: "Warehouse", type: "Text", description: "Location" },
          { name: "Stock_On_Hand", type: "Integer", description: "Current units" },
          { name: "Avg_Daily_Sales", type: "Decimal", description: "Units sold/day" },
          { name: "Lead_Time_Days", type: "Integer", description: "Supplier restock days" },
        ],
      },
    ],
    sampleCsvFilename: "inventory_sample.csv",
    sampleCsvContent: `SKU,Warehouse,Stock_On_Hand,Avg_Daily_Sales,Lead_Time_Days
SKU-10,Dallas,120,15,10
SKU-11,Dallas,450,2,14
SKU-12,Chicago,40,12,7
SKU-13,Chicago,900,1,10`,
    cleaningSteps: [
      "Handle zero `Avg_Daily_Sales` safely with `DIVIDE`.",
    ],
    analysisProcess: [
      "Compute `Days_of_Supply = DIVIDE(Stock_On_Hand, Avg_Daily_Sales)`.",
      "Flag `Reorder Alert` whenever `Days_of_Supply <= Lead_Time_Days`.",
    ],
    kpis: [
      { name: "Days of Supply", formula: "DIVIDE([Stock On Hand], [Avg Daily Sales])", meaning: "Days until stock runs out" },
      { name: "Stockout Risk SKUs", formula: "COUNTROWS(FILTER(Inventory, [Days of Supply] <= [Lead Time]))", meaning: "Urgent reorders" },
    ],
    dashboardRequirements: [
      "Urgent Reorder Alert table sorted by lowest Days of Supply.",
      "Overstock Capital Tied-Up summary.",
    ],
    expectedInsights: [
      "SKU-12 has only 3.3 days of supply against a 7-day lead time—stockout imminent!",
    ],
    presentationTips: [
      "Highlight immediate PO triggers for risky SKUs and markdown bundles for 200+ day overstock.",
    ],
  },
  {
    slug: "supermarket-sales-analysis",
    title: "Supermarket Sales & Peak-Hour Analysis",
    domain: "Retail Operations",
    level: "Beginner",
    duration: "3–4 hours",
    tools: ["Excel", "Power BI"],
    businessProblem:
      "A 3-branch supermarket chain wants to optimise cashier staffing by understanding peak shopping hours, top product lines, and payment preferences.",
    objective:
      "Analyse branch sales, hourly traffic heatmaps, payment methods, and customer ratings.",
    datasetStructure: [
      {
        tableName: "Supermarket_Sales",
        columns: [
          { name: "Invoice_ID", type: "Text", description: "Receipt ID" },
          { name: "Branch", type: "Text", description: "Branch A, B, C" },
          { name: "Product_Line", type: "Text", description: "Food, Electronics, Fashion" },
          { name: "Date", type: "Date", description: "Sale date" },
          { name: "Hour", type: "Integer", description: "Hour of day (9–21)" },
          { name: "Total", type: "Decimal", description: "Receipt total ($)" },
          { name: "Payment", type: "Text", description: "Cash, Card, E-wallet" },
        ],
      },
    ],
    sampleCsvFilename: "supermarket_sales_sample.csv",
    sampleCsvContent: `Invoice_ID,Branch,Product_Line,Date,Hour,Total,Payment
INV-01,A,Food,2026-03-01,18,84.50,Card
INV-02,B,Electronics,2026-03-01,19,320.00,E-wallet
INV-03,A,Fashion,2026-03-02,13,62.00,Cash
INV-04,C,Food,2026-03-02,18,110.25,Card`,
    cleaningSteps: [
      "Extract `Hour` from timestamp and `Day_Name` from `Date` in Power Query.",
    ],
    analysisProcess: [
      "Build a Day-of-Week × Hour Matrix to spot peak checkout hours.",
      "Compare Branch revenue and average basket size.",
    ],
    kpis: [
      { name: "Total Revenue", formula: "SUM(Supermarket_Sales[Total])", meaning: "Store sales" },
      { name: "Avg Basket Size", formula: "AVERAGE(Supermarket_Sales[Total])", meaning: "Spend per receipt" },
    ],
    dashboardRequirements: [
      "Hourly Sales Matrix (Heatmap) showing peak hours.",
      "Payment Method Donut chart & Branch comparison bars.",
    ],
    expectedInsights: [
      "5 PM–7 PM evenings account for 38% of daily transactions.",
      "Card and E-wallet represent over 75% of total revenue.",
    ],
    presentationTips: [
      "Recommend shifting cashier breaks out of 5–7 PM and adding an express E-wallet lane.",
    ],
  },
];

export function getProjectBySlug(slug: string): PortfolioProject | undefined {
  return PORTFOLIO_PROJECTS.find((p) => p.slug === slug);
}
