import { Lesson } from "@/utils/types";

export const DATA_CLEANING_LESSONS: Lesson[] = [
  {
    id: "dc-1",
    slug: "understanding-raw-datasets",
    subjectId: "data-cleaning",
    title: "Understanding Raw Datasets",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Raw datasets are files straight from a website, cash register, or survey before anyone has tidied them up. Auditing a raw dataset means inspecting its shape, column types, and quirks before doing any math.",
    whyItMatters:
      "If you skip inspecting raw data, hidden problems—like prices stored as text or duplicate rows—will silently corrupt every total and chart you build.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "A store manager exports a CSV of 10,000 sales. Before summing revenue, the analyst spots 2 header rows repeated in the middle of the file and currency symbols ('\$') mixed with text.",
    },
    visual: {
      type: "table-transform",
      title: "Raw Export vs Audited Dataset",
      caption: "Spotting issues in the first 5 rows saves hours later.",
      beforeTable: {
        headers: ["OrderID", "Date", "Amount", "City"],
        rows: [
          ["101", "2026-01-05", "$45.00", "austin"],
          ["101", "2026-01-05", "$45.00", "austin"],
          ["102", "05/01/2026", "N/A", "Austin "],
        ],
      },
      afterTable: {
        headers: ["OrderID", "Date", "Amount", "City"],
        rows: [
          ["101", "2026-01-05", "45.00", "Austin"],
          ["102", "2026-01-05", "null", "Austin"],
        ],
      },
    },
    stepByStep: [
      { stepTitle: "Check row and column counts", detail: "Confirm the file wasn't cut off during export." },
      { stepTitle: "Inspect data types", detail: "Are dates actually dates, and numbers actually numbers?" },
      { stepTitle: "Check uniqueness of IDs", detail: "Does Order_ID repeat when it should be unique?" },
      { stepTitle: "Scan min, max, and null counts", detail: "Look for impossible values like Age = -5 or Year = 1900." },
    ],
    practicalExample: {
      title: "Quick Raw Audit in Python Pandas",
      language: "python",
      code: `df.info()        # Check column types & non-null counts
df.describe()    # Min, max, mean for numeric columns
df.duplicated().sum()  # Count exact duplicate rows`,
      explanation: "Three lines of Pandas give you a complete health report on any CSV file.",
    },
    commonMistakes: [
      { mistake: "Trusting Excel's auto-formatting without checking.", fix: "Always inspect the formula bar—Excel may display '01/05/2026' while storing text." },
    ],
    practiceExercise: {
      prompt: "Look at this row: `| 104 | 2026-13-01 | -25.00 | New York |`. Name two data quality issues.",
      hint: "Check the month number and the sign of the price.",
      solution: "1. Month '13' is an invalid date (probably DD/MM swapped with MM/DD). 2. Negative amount (-25.00) might be a refund or entry error.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Data Audit Challenge",
      prompt: "In a customer table of 1,000 people, `COUNT(Customer_ID)` is 1,000 but `COUNT(DISTINCT Customer_ID)` is 940. What does that prove?",
      options: ["There are 60 duplicate customer IDs", "60 customers have no email", "The file is corrupted"],
      correctIndex: 0,
      revealExplanation: "When total rows exceed distinct IDs, at least 60 rows share duplicate IDs.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What should you do immediately after loading a raw CSV file?",
        options: [
          "Audit row counts, column types, nulls, and duplicates",
          "Publish it directly to leadership",
          "Delete every row with a decimal",
        ],
        correctIndex: 0,
        explanation: "An initial data audit reveals hidden quality issues before analysis begins.",
      },
    ],
    keyTakeaways: [
      "Never assume raw data is clean.",
      "Always check row counts, data types, duplicates, and min/max values first.",
    ],
  },
  {
    id: "dc-2",
    slug: "identifying-missing-values",
    subjectId: "data-cleaning",
    title: "Identifying & Handling Missing Values",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Missing values (blanks, `NULL`, `NaN`, or `'N/A'`) happen when data wasn't recorded. You must decide whether to fill them, keep them as 'Unknown', or remove those rows.",
    whyItMatters:
      "In SQL and Power BI, `NULL` behaves differently from `0`. If 20 blank salaries are replaced with `0`, your company's average salary will look artificially tiny!",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Guest checkouts leave `Customer_Age` blank. Instead of deleting 30% of all sales, the analyst labels blank ages as 'Unknown' when charting age groups, while keeping all revenue rows intact.",
    },
    visual: {
      type: "comparison",
      title: "3 Ways to Handle Missing Values",
      caption: "Choose the strategy based on why the value is missing.",
      items: [
        { label: "Keep as NULL / 'Unknown'", detail: "Best for optional categories like Middle Name or Age Group.", highlight: true },
        { label: "Impute (Fill with Median/Mean/0)", detail: "Use 0 only when blank truly means zero (e.g., Discount = 0)." },
        { label: "Drop Rows", detail: "Only drop if the row is unusable (e.g., missing Order_ID and Amount)." },
      ],
    },
    stepByStep: [
      { stepTitle: "Count missing values per column", detail: "Find out if 1% or 50% of values are blank." },
      { stepTitle: "Ask WHY it is missing", detail: "Is Discount blank because no discount was given (meaning 0), or because the system crashed?" },
      { stepTitle: "Apply the safest rule", detail: "Never replace missing measurements with 0 unless it genuinely means zero." },
    ],
    practicalExample: {
      title: "Handling Nulls in SQL and Python",
      language: "sql",
      code: `-- SQL: Replace NULL category with 'Unknown'
SELECT COALESCE(customer_segment, 'Unknown') AS segment
FROM customers;`,
      explanation: "`COALESCE` returns the first non-null value, turning blanks into a clean category.",
    },
    commonMistakes: [
      { mistake: "Replacing missing prices or ratings with 0.", fix: "Use NULL (ignored by AVG) or impute with the Median, never 0 for ratings/prices." },
    ],
    practiceExercise: {
      prompt: "A survey asks 'How many minutes did you wait?' and 15 people skipped the question. Should you fill those blanks with 0?",
      hint: "Skipping a question does not mean they waited 0 minutes.",
      solution: "No! Filling with 0 would artificially pull down the average wait time. Keep them as NULL/missing when calculating the average.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Null vs Zero Trap",
      prompt: "Table values are: `[10, 20, NULL]`. What does SQL `AVG(val)` return?",
      options: ["10 (treats NULL as 0)", "15 (ignores NULL)", "Error"],
      correctIndex: 1,
      revealExplanation: "SQL `AVG()` ignores NULL values and computes `(10 + 20) / 2 = 15`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "When is it safe to replace a blank cell with 0?",
        options: [
          "When blank genuinely means zero (e.g., Discount Applied when no coupon was used)",
          "Always, in every column",
          "When a customer's age is missing",
        ],
        correctIndex: 0,
        explanation: "Only replace blanks with 0 when the business meaning is truly zero.",
      },
    ],
    keyTakeaways: [
      "NULL means unknown/missing, not zero.",
      "Use COALESCE in SQL, IFNA/IFBLANK in Excel, or fillna() in Pandas thoughtfully.",
    ],
  },
  {
    id: "dc-3",
    slug: "removing-duplicates",
    subjectId: "data-cleaning",
    title: "Removing Duplicates",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Duplicate records happen when the same event is saved twice—like a user double-clicking 'Submit' or two daily exports overlapping. Removing duplicates ensures every sale or customer is counted once.",
    whyItMatters:
      "Duplicate rows silently inflate your revenue, customer counts, and KPIs. A single duplicated \$50,000 invoice can ruin an entire quarterly report.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "Two CSV exports overlapped on March 31st, causing 120 invoices to appear twice. Removing duplicates by `Invoice_ID` corrected total revenue by \$34,000.",
    },
    visual: {
      type: "table-transform",
      title: "Exact vs Key-Based Duplicates",
      caption: "Deduplicate using a unique key like Order_ID.",
      beforeTable: {
        headers: ["Order_ID", "Customer", "Amount"],
        rows: [
          ["ORD-10", "Maya", "$80"],
          ["ORD-10", "Maya", "$80"],
          ["ORD-11", "Liam", "$40"],
        ],
      },
      afterTable: {
        headers: ["Order_ID", "Customer", "Amount"],
        rows: [
          ["ORD-10", "Maya", "$80"],
          ["ORD-11", "Liam", "$40"],
        ],
      },
    },
    stepByStep: [
      { stepTitle: "Define what makes a row unique", detail: "Is it `Order_ID`, or a combination of `Order_ID + Product_ID`?" },
      { stepTitle: "Check before deleting", detail: "Inspect a few duplicate pairs to confirm they are true copies, not two separate items in one order." },
      { stepTitle: "Deduplicate cleanly", detail: "Use Remove Duplicates in Excel/Power Query, `DISTINCT` in SQL, or `drop_duplicates()` in Pandas." },
    ],
    practicalExample: {
      title: "Deduplicating in Pandas & Power Query",
      language: "python",
      code: `# Keep the first occurrence of each order_id
df_clean = df.drop_duplicates(subset=["order_id"], keep="first")`,
      explanation: "Specifying `subset=['order_id']` catches duplicates even if a timestamp differs by 1 second.",
    },
    commonMistakes: [
      { mistake: "Deduplicating on `Customer_Name` alone.", fix: "Two different people can share a name! Always deduplicate on a unique ID or Email." },
    ],
    practiceExercise: {
      prompt: "An order table has 2 rows for `Order_ID = 500`: one for 'Laptop (\$900)' and one for 'Mouse (\$25)'. Should you remove `Order_ID = 500` as a duplicate?",
      hint: "Look at the Product column.",
      solution: "No! Those are two different line items within the same order. The unique key here is `Order_ID + Product_ID`.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Spot the Over-Deduplication",
      prompt: "An analyst clicks 'Remove Duplicates' in Excel using only the `City` column. What happens?",
      options: [
        "Only 1 row per city remains, deleting thousands of valid orders!",
        "Nothing changes",
        "Cities get sorted alphabetically",
      ],
      correctIndex: 0,
      revealExplanation: "Removing duplicates on a non-unique column like City destroys valid transactions.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Before removing duplicates in an order-items table, what should you verify?",
        options: [
          "Which column(s) truly define a unique row (e.g., Order_ID + Product_ID)",
          "Whether the sheet is sorted Z to A",
          "The font colour of the header",
        ],
        correctIndex: 0,
        explanation: "Knowing the grain (what one row represents) prevents accidentally deleting valid line items.",
      },
    ],
    keyTakeaways: [
      "Duplicates inflate totals and distort averages.",
      "Always check the grain of your table before deduplicating.",
    ],
  },
  {
    id: "dc-4",
    slug: "handling-incorrect-data",
    subjectId: "data-cleaning",
    title: "Handling Incorrect Data",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Incorrect data includes impossible numbers (like Age = 250), swapped columns, or test records like 'Test User' left inside live production tables.",
    whyItMatters:
      "A single test order for \$999,999 or a negative quantity can skew KPIs and embarrass you in front of stakeholders.",
    realLifeExample: {
      industry: "SaaS",
      scenario:
        "Internal QA engineers created 45 test accounts with `@company-test.com` emails. Filtering out internal test domains gave the Growth team the true signup count.",
    },
    visual: {
      type: "comparison",
      title: "Common Incorrect Data Patterns",
      caption: "What to look for during data quality checks.",
      items: [
        { label: "Out-of-range values", detail: "Age = -3, Discount = 150%, Quantity = 0 on a sale." },
        { label: "Test / Dummy records", detail: "'John Doe', 'asdf@test.com', \$0.01 QA transactions.", highlight: true },
        { label: "Misaligned columns", detail: "Phone number accidentally shifted into Postal Code." },
      ],
    },
    stepByStep: [
      { stepTitle: "Set domain rules", detail: "Define valid ranges: Price > 0, Discount between 0% and 100%." },
      { stepTitle: "Flag rather than silently delete", detail: "Create a `Is_Valid` flag or log removed rows so your work is auditable." },
    ],
    practicalExample: {
      title: "Filtering Invalid & Test Rows in SQL",
      language: "sql",
      code: `SELECT *
FROM orders
WHERE order_amount > 0
  AND customer_email NOT LIKE '%@test.com';`,
      explanation: "Excluding non-positive amounts and test emails keeps reporting accurate.",
    },
    commonMistakes: [
      { mistake: "Deleting negative amounts without checking if they are legitimate refunds.", fix: "Check a `Status` or `Transaction_Type` column first—negative numbers often represent refunds!" },
    ],
    practiceExercise: {
      prompt: "You see `Quantity = -2` and `Status = 'Returned'` in a sales table. Is that an error?",
      hint: "Look at the Status column.",
      solution: "No, that is a valid product return recorded as a negative quantity.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Error or Valid?",
      prompt: "A retail dataset shows `Discount_Pct = 1.20` (120%). What should you do?",
      options: [
        "Assume customers got paid to take the product",
        "Flag and investigate—discounts cannot normally exceed 100%",
        "Multiply it by 100",
      ],
      correctIndex: 1,
      revealExplanation: "A 120% discount violates business logic and should be flagged for investigation.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should you check for '@test.com' or internal emails in user tables?",
        options: [
          "To exclude QA/developer test accounts from real customer metrics",
          "Because SQL cannot store '@' symbols",
          "To speed up monitor refresh rates",
        ],
        correctIndex: 0,
        explanation: "Internal test records distort conversion rates and user counts.",
      },
    ],
    keyTakeaways: [
      "Check business rules (valid ranges, test accounts) on every dataset.",
      "Always verify whether negative numbers are errors or valid refunds.",
    ],
  },
  {
    id: "dc-5",
    slug: "standardising-text",
    subjectId: "data-cleaning",
    title: "Standardising Text",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Computers treat `'New York'`, `'new york'`, and `'New York '` (with a trailing space) as three completely different cities. Standardising text fixes casing, extra spaces, and spelling variations.",
    whyItMatters:
      "If text is not standardised, your PivotTable or Power BI bar chart will split 'USA', 'U.S.A.', and 'United States' into three separate bars.",
    realLifeExample: {
      industry: "Marketing",
      scenario:
        "Lead forms allowed free-text typing for Country. Standardising 14 spelling variations of 'United Kingdom' consolidated lead counts accurately.",
    },
    visual: {
      type: "table-transform",
      title: "Text Standardisation in Action",
      caption: "Trim spaces, unify casing, and map abbreviations.",
      beforeTable: {
        headers: ["Raw City", "Raw Country"],
        rows: [
          ["  austin ", "usa"],
          ["AUSTIN", "U.S.A."],
          ["Austin", "United States"],
        ],
      },
      afterTable: {
        headers: ["Clean City", "Clean Country"],
        rows: [
          ["Austin", "United States"],
          ["Austin", "United States"],
          ["Austin", "United States"],
        ],
      },
    },
    stepByStep: [
      { stepTitle: "Trim leading/trailing spaces", detail: "Use `TRIM()` in Excel/SQL or `.str.strip()` in Pandas." },
      { stepTitle: "Normalise case", detail: "Apply Proper/Title Case (`PROPER()` in Excel, `INITCAP()` in SQL, `.str.title()` in Pandas)." },
      { stepTitle: "Map synonyms", detail: "Use Replace Values or a mapping dictionary (`'USA' -> 'United States'`)." },
    ],
    practicalExample: {
      title: "Trim + Title Case in Excel, SQL & Pandas",
      language: "excel",
      code: `Excel  : =PROPER(TRIM(A2))
SQL    : SELECT INITCAP(TRIM(city)) FROM customers;
Pandas : df['city'] = df['city'].str.strip().str.title()`,
      explanation: "Combining Trim + Case normalisation fixes 80% of text grouping bugs immediately.",
    },
    commonMistakes: [
      { mistake: "Forgetting hidden trailing spaces when a VLOOKUP or Relationship fails to match.", fix: "Always TRIM text key columns before joining tables." },
    ],
    practiceExercise: {
      prompt: "What will `=PROPER(TRIM(\"  san FRANCISCO  \"))` return in Excel?",
      hint: "TRIM removes outer spaces; PROPER capitalises the first letter of each word.",
      solution: `"San Francisco"`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Why Did the Chart Split?",
      prompt: "Your Power BI bar chart shows two identical-looking bars both labelled 'Electronics'. What is the most likely cause?",
      options: [
        "One of them has a trailing space like 'Electronics '",
        "Power BI ran out of colours",
        "The monitor resolution is too low",
      ],
      correctIndex: 0,
      revealExplanation: "Invisible trailing spaces create separate category groups in BI tools.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which function removes extra spaces from the start and end of text?",
        options: ["TRIM", "SUM", "COUNT"],
        correctIndex: 0,
        explanation: "TRIM strips leading and trailing whitespace.",
      },
    ],
    keyTakeaways: [
      "Always TRIM whitespace and normalise letter casing on category columns.",
      "Map abbreviations ('UK', 'U.K.') to one standard label.",
    ],
  },
  {
    id: "dc-6",
    slug: "formatting-dates",
    subjectId: "data-cleaning",
    title: "Formatting Dates",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Dates are the backbone of trend analysis, yet they arrive in messy formats like `'03/04/2026'` (is that March 4 or April 3?) or `'2026.04.03'`. Proper date formatting turns text into real calendar dates.",
    whyItMatters:
      "If dates are stored as plain text, you cannot sort chronologically, group by Quarter, or use Power BI Time Intelligence (YTD, YoY).",
    realLifeExample: {
      industry: "Logistics",
      scenario:
        "European and US warehouses merged shipping logs. Parsing UK dates (`DD/MM/YYYY`) with US locale settings swapped January 5 (`05/01`) into May 1 (`05/01`). Using Power Query's 'Using Locale' fixed every shipment date.",
    },
    visual: {
      type: "comparison",
      title: "ISO Standard Date Format",
      caption: "Always store and export dates in ISO 8601 (`YYYY-MM-DD`) whenever possible.",
      items: [
        { label: "Ambiguous: 04/05/2026", detail: "Could be April 5 (US) or May 4 (UK/India)." },
        { label: "ISO Standard: 2026-04-05", detail: "Unambiguous everywhere, and sorts alphabetically in order!", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Check the source locale", detail: "Confirm whether the file uses `MM/DD/YYYY` or `DD/MM/YYYY` before converting." },
      { stepTitle: "Convert text to true Date type", detail: "Use Power Query 'Change Type -> Using Locale' or Pandas `pd.to_datetime(col, format=...)`." },
    ],
    practicalExample: {
      title: "Parsing Dates Safely in Pandas",
      language: "python",
      code: `df['order_date'] = pd.to_datetime(df['order_date'], format='%d/%m/%Y', errors='coerce')`,
      explanation: "Specifying `format` prevents day/month swaps, and `errors='coerce'` turns unparseable strings into `NaT` so you can spot them.",
    },
    commonMistakes: [
      { mistake: "Letting Excel guess mixed date formats silently.", fix: "Check month totals—if May suddenly has 2x more rows than other months, day/month may have swapped." },
    ],
    practiceExercise: {
      prompt: "In a file with `25/12/2026` and `01/02/2026`, which format is the file using?",
      hint: "There is no 25th month!",
      solution: "`DD/MM/YYYY` (day first, then month), because 25 can only be a day.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Why Won't Months Sort?",
      prompt: "Your chart sorts months as `'April', 'August', 'December', 'February'`. Why?",
      options: [
        "The Month column is stored as Text, so it sorted alphabetically",
        "Power BI only supports 4 months",
        "The year is missing",
      ],
      correctIndex: 0,
      revealExplanation: "Text months sort A-Z. Use a true Date column or sort Month Name by Month Number (1-12).",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which date format is internationally unambiguous and sorts chronologically even as text?",
        options: ["YYYY-MM-DD (ISO 8601)", "MM/DD/YY", "DD-MM-YY"],
        correctIndex: 0,
        explanation: "YYYY-MM-DD (e.g., 2026-11-30) is the universal ISO standard.",
      },
    ],
    keyTakeaways: [
      "Verify whether source dates are DD/MM or MM/DD before parsing.",
      "Convert date strings to true Date data types for sorting and Time Intelligence.",
    ],
  },
  {
    id: "dc-7",
    slug: "correcting-data-types",
    subjectId: "data-cleaning",
    title: "Correcting Data Types",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Every column in a table has a data type—such as Whole Number, Decimal, Text, Date, or Boolean (True/False). Assigning the right type tells your software what math it is allowed to do.",
    whyItMatters:
      "If a Price column is stored as Text (because of a `\$` sign), `SUM()` will fail or return 0. Conversely, if a Postal Code (`02139`) is stored as a Number, the leading zero disappears (`2139`).",
    realLifeExample: {
      industry: "Banking",
      scenario:
        "Account numbers and ZIP codes were imported as Whole Numbers in Excel, stripping leading zeros and breaking customer lookups. Converting IDs and ZIP codes to Text fixed the join.",
    },
    visual: {
      type: "comparison",
      title: "Choosing the Right Data Type",
      caption: "IDs and codes belong as Text; quantities and money belong as Numbers.",
      items: [
        { label: "Text (String)", detail: "Names, Categories, ZIP Codes, Order IDs, Phone Numbers." },
        { label: "Whole / Decimal Number", detail: "Quantity, Price, Revenue, Weight, Age.", highlight: true },
        { label: "Date / DateTime", detail: "Order_Date, Created_At." },
        { label: "Boolean", detail: "Is_Returned (True/False), Is_Active." },
      ],
    },
    stepByStep: [
      { stepTitle: "Strip non-numeric symbols first", detail: "Remove `$`, `,`, or `USD` before converting a column to Decimal." },
      { stepTitle: "Keep IDs as Text", detail: "You never sum or average an Order_ID or ZIP code, so store them as Text." },
    ],
    practicalExample: {
      title: "Cleaning Currency Text to Decimal in Python",
      language: "python",
      code: `df['price'] = df['price'].str.replace('$', '', regex=False).str.replace(',', '').astype(float)`,
      explanation: "Removing `$` and `,` first allows safe conversion to a numeric `float`.",
    },
    commonMistakes: [
      { mistake: "Converting ID columns with leading zeros (like `00451`) to Whole Number.", fix: "Always set IDs, SKUs, and ZIP codes to Text." },
    ],
    practiceExercise: {
      prompt: "Which data type should you assign to `Employee_ID` (`00192`) and `Hourly_Wage` (`24.50`)?",
      hint: "One has a leading zero you never do math on; the other is money.",
      solution: "`Employee_ID` -> Text; `Hourly_Wage` -> Decimal Number.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "What Happens to 02139?",
      prompt: "If you import Boston's ZIP code `02139` as a Whole Number, what value gets stored?",
      options: ["02139", "2139", "Error"],
      correctIndex: 1,
      revealExplanation: "Numeric types drop leading zeros, turning `02139` into `2139`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should Postal Codes and Phone Numbers be stored as Text?",
        options: [
          "To preserve leading zeros and prevent accidental math",
          "Because Text uses less memory than integers",
          "Because Power BI cannot display numbers in tables",
        ],
        correctIndex: 0,
        explanation: "Text preserves leading zeros and formatting like dashes.",
      },
    ],
    keyTakeaways: [
      "Strip currency symbols before converting prices to numbers.",
      "Store IDs, SKUs, and ZIP codes as Text.",
    ],
  },
  {
    id: "dc-8",
    slug: "identifying-outliers",
    subjectId: "data-cleaning",
    title: "Identifying Outliers",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "An outlier is a data point that sits far away from the rest of the values—like a \$15,000 coffee order when almost every other order is between \$4 and \$12.",
    whyItMatters:
      "Outliers can either be data-entry errors that ruin your average, or your most important discoveries (like a VIP wholesale client or fraud).",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Average delivery time jumped from 2 days to 9 days in a weekly report. Checking outliers revealed 3 lost packages that took 180 days to close—skewing the entire mean.",
    },
    visual: {
      type: "chart-bars",
      title: "Spotting an Extreme Outlier",
      caption: "Order #5 skews the mean from \$21 to \$216.",
      bars: [
        { label: "Order #1", value: 18, color: "#10B981" },
        { label: "Order #2", value: 24, color: "#10B981" },
        { label: "Order #3", value: 19, color: "#10B981" },
        { label: "Order #4", value: 23, color: "#10B981" },
        { label: "Order #5 (Outlier)", value: 996, color: "#EF4444" },
      ],
    },
    stepByStep: [
      { stepTitle: "Sort Min and Max", detail: "The fastest outlier check is sorting a column smallest-to-largest and largest-to-smallest." },
      { stepTitle: "Use IQR or Z-Score", detail: "Values below `Q1 - 1.5*IQR` or above `Q3 + 1.5*IQR` are statistical outliers." },
      { stepTitle: "Investigate before removing", detail: "If it's a real B2B bulk order, keep it in a separate segment; if it's a typo (`99999`), fix or exclude it." },
    ],
    practicalExample: {
      title: "IQR Outlier Detection in Python",
      language: "python",
      code: `Q1 = df['amount'].quantile(0.25)
Q3 = df['amount'].quantile(0.75)
IQR = Q3 - Q1
outliers = df[(df['amount'] < Q1 - 1.5*IQR) | (df['amount'] > Q3 + 1.5*IQR)]`,
      explanation: "The IQR rule automatically flags extreme values without being distorted by the outliers themselves.",
    },
    commonMistakes: [
      { mistake: "Blindly deleting every outlier.", fix: "Never delete real VIP sales or fraud events—segment them instead." },
    ],
    practiceExercise: {
      prompt: "Orders are: `[10, 12, 11, 13, 14, 500]`. Which summary metric better represents a typical order: Mean or Median?",
      hint: "Calculate both!",
      solution: "Median (~12.5) represents a typical order far better than Mean (93.3), which is pulled up by 500.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Outlier Decision",
      prompt: "You find an employee age of `999` in an HR table. What should you do?",
      options: [
        "Keep it so the average age looks higher",
        "Treat it as a placeholder/error and convert to NULL",
        "Divide it by 10",
      ],
      correctIndex: 1,
      revealExplanation: "999 is a classic legacy system placeholder for 'unknown'—convert it to NULL.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Should you automatically delete every outlier you find?",
        options: [
          "No—first investigate whether it is an error or a real extreme event",
          "Yes, always delete the top 5% of rows",
          "Only on Mondays",
        ],
        correctIndex: 0,
        explanation: "Outliers can be valuable signals (like fraud or wholesale buyers) or data-entry mistakes.",
      },
    ],
    keyTakeaways: [
      "Check min/max and use IQR to spot outliers.",
      "Investigate root causes before removing extreme values.",
    ],
  },
  {
    id: "dc-9",
    slug: "data-validation",
    subjectId: "data-cleaning",
    title: "Data Validation",
    level: "Intermediate",
    estimatedMinutes: 6,
    simpleIntro:
      "Data validation means setting automated rules that check whether your data is complete, accurate, and consistent before it reaches a dashboard.",
    whyItMatters:
      "Validation turns you from a reactive fixer into a proactive analyst who catches broken pipelines before stakeholders see wrong numbers.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "A monthly pipeline checks 3 rules before publishing: (1) Zero null Order_IDs, (2) Total debits equal total credits, (3) Latest date equals yesterday.",
    },
    visual: {
      type: "flow",
      title: "Automated Validation Gate",
      caption: "Data must pass quality checks before updating dashboards.",
      items: [
        { label: "Cleaned Table", detail: "Output from Power Query / SQL / Python" },
        { label: "Validation Checks", detail: "Nulls = 0? Uniqueness OK? Range valid?", highlight: true },
        { label: "Pass -> Publish", detail: "Refresh Power BI dashboard" },
      ],
    },
    stepByStep: [
      { stepTitle: "Schema check", detail: "Confirm all expected columns exist with the right types." },
      { stepTitle: "Completeness & uniqueness", detail: "Verify primary keys are non-null and unique." },
      { stepTitle: "Business rule check", detail: "Verify `Ship_Date >= Order_Date` and `Net_Revenue <= Gross_Revenue`." },
    ],
    practicalExample: {
      title: "Simple Assertion Checks in Python",
      language: "python",
      code: `assert df['order_id'].is_unique, "Duplicate order IDs found!"
assert (df['ship_date'] >= df['order_date']).all(), "Ship date before order date!"`,
      explanation: "Assertions immediately stop a script and alert you if a data rule breaks.",
    },
    commonMistakes: [
      { mistake: "Validating only once when building the report, never on future refreshes.", fix: "Bake validation checks into your SQL views or Power Query steps." },
    ],
    practiceExercise: {
      prompt: "Write one business validation rule for a hotel booking table with `CheckIn_Date`, `CheckOut_Date`, and `Room_Price`.",
      hint: "Compare check-out vs check-in, and check price.",
      solution: "`CheckOut_Date > CheckIn_Date` and `Room_Price > 0`.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Spot the Failed Validation",
      prompt: "A row has `Gross_Sales = $100`, `Discount = $20`, and `Net_Sales = $120`. Which rule failed?",
      options: [
        "Net Sales cannot exceed Gross Sales when a discount was applied",
        "Discount must be negative",
        "Gross Sales is too small",
      ],
      correctIndex: 0,
      revealExplanation: "Net Sales should be `100 - 20 = 80`, not `120`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is the purpose of data validation?",
        options: [
          "To verify data meets quality and business rules before reporting",
          "To make charts look more colourful",
          "To compress CSV file sizes",
        ],
        correctIndex: 0,
        explanation: "Validation prevents broken or illogical data from reaching decision-makers.",
      },
    ],
    keyTakeaways: [
      "Validate schema, uniqueness, nulls, and business logic rules.",
      "Automated checks protect your credibility.",
    ],
  },
  {
    id: "dc-10",
    slug: "preparing-datasets-for-reporting",
    subjectId: "data-cleaning",
    title: "Preparing Datasets for Reporting",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Preparing a dataset for reporting means shaping your cleaned data into tidy, well-named tables—with one row per record and clear column names—so Power BI or Excel can analyse it effortlessly.",
    whyItMatters:
      "Wide, human-styled spreadsheets (with merged cells, subtotals, and months across columns) break BI tools. Tidy, unpivoted tables make reporting 10x easier.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Finance sent a sheet with columns `Jan, Feb, Mar, ... Dec`. Unpivoting those 12 columns into two columns (`Month`, `Revenue`) allowed Power BI to plot a single clean 12-month trend line.",
    },
    visual: {
      type: "table-transform",
      title: "Wide Report vs Tidy Analytics Table",
      caption: "Unpivoting month columns prepares data for Power BI.",
      beforeTable: {
        headers: ["Region", "Jan", "Feb"],
        rows: [
          ["North", "1200", "1400"],
          ["South", "900", "1100"],
        ],
      },
      afterTable: {
        headers: ["Region", "Month", "Revenue"],
        rows: [
          ["North", "Jan", "1200"],
          ["North", "Feb", "1400"],
          ["South", "Jan", "900"],
          ["South", "Feb", "1100"],
        ],
      },
    },
    stepByStep: [
      { stepTitle: "Remove merged cells and subtotal rows", detail: "BI tools calculate totals dynamically—subtotal rows in raw data cause double-counting!" },
      { stepTitle: "Unpivot wide date/category columns", detail: "Turn `Jan, Feb, Mar` columns into `Month` and `Value` rows." },
      { stepTitle: "Rename columns clearly", detail: "Use clean names like `Order_Date` and `Net_Revenue`." },
    ],
    practicalExample: {
      title: "Unpivoting in Pandas (`melt`)",
      language: "python",
      code: `df_tidy = df.melt(id_vars=["Region"], var_name="Month", value_name="Revenue")`,
      explanation: "One line of `melt()` (or 'Unpivot Columns' in Power Query) converts wide tables into tidy reporting tables.",
    },
    commonMistakes: [
      { mistake: "Leaving 'Grand Total' rows at the bottom of an imported Excel sheet.", fix: "Always filter out subtotal and Grand Total rows before loading into Power BI." },
    ],
    practiceExercise: {
      prompt: "Why does leaving a 'Total' row inside your sales table double your revenue in Power BI?",
      hint: "Power BI sums every row in the column.",
      solution: "Power BI sums all detail rows PLUS the 'Total' row, counting everything twice!",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Tidy Data Check",
      prompt: "You have columns `Product, Q1_Sales, Q2_Sales, Q3_Sales, Q4_Sales`. What Power Query action prepares this best for a quarterly line chart?",
      options: ["Unpivot Columns (Q1–Q4)", "Merge Columns", "Transpose Only"],
      correctIndex: 0,
      revealExplanation: "Unpivoting turns Q1–Q4 into a single `Quarter` column and `Sales` column.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In a tidy dataset prepared for Power BI, what should each row represent?",
        options: [
          "One single observation/record (no embedded subtotal rows)",
          "A mix of individual sales and monthly Grand Totals",
          "Merged header cells",
        ],
        correctIndex: 0,
        explanation: "Every row should be at the same level of detail without subtotal rows.",
      },
    ],
    keyTakeaways: [
      "Remove merged cells and embedded subtotal/Grand Total rows.",
      "Unpivot wide month/quarter columns into tidy Attribute + Value columns.",
    ],
  },
];
