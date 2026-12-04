import { InterviewQuestion } from "@/utils/types";

export const DATA_CLEANING_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "data-cleaning/understanding-raw-datasets": [
    {
      id: "iq-dc-1-1",
      question: "You just received a brand-new 100,000-row CSV export. What are the first checks you run before any analysis?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "A disciplined auditing routine: checking completeness, schema/types, key uniqueness, and impossible value ranges.",
      sampleAnswer:
        "First, I check row and column counts to ensure the export wasn't truncated and inspect for repeated headers inside the file. Second, I verify data types—making sure prices aren't text with '$' signs and dates are true dates. Third, I compare COUNT(id) vs. COUNT(DISTINCT id) to spot duplicates, and check min, max, and null counts for impossible values like negative ages.",
      keyPoints: [
        "Verify row counts, column count, and check for embedded repeated headers.",
        "Inspect data types (numbers vs. currency text, dates vs. strings).",
        "Check ID uniqueness and scan min, max, and null counts.",
      ],
      quickCheck: {
        prompt: "In a 1,000-row customer export, `COUNT(Customer_ID)` is 1,000 while `COUNT(DISTINCT Customer_ID)` is 940. What does this confirm?",
        options: [
          "60 customers are missing an email address",
          "There are 60 duplicate Customer_ID rows in the table",
          "60 rows have negative balances",
          "The CSV delimiter is incorrect",
        ],
        correctIndex: 1,
        explanation:
          "When total non-null IDs exceed distinct IDs, at least 60 rows share duplicate IDs.",
      },
    },
    {
      id: "iq-dc-1-2",
      question: "How do you audit a raw dataset quickly in Python Pandas?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Fluency with core Pandas inspection methods (`info()`, `describe()`, `isna().sum()`, `duplicated().sum()`).",
      sampleAnswer:
        "I start with `df.shape` and `df.head()`, then run `df.info()` to check column data types and non-null counts. Next, `df.describe(include='all')` highlights min/max anomalies and top categories, and `df.duplicated().sum()` plus `df.isna().sum()` quantify exact duplicate rows and missingness per column.",
      keyPoints: [
        "`df.info()` reveals mismatched dtypes (e.g., `object` for numbers/dates) and nulls.",
        "`df.describe()` catches out-of-range minimums and maximums.",
        "`df.duplicated().sum()` flags exact duplicate rows immediately.",
      ],
    },
    {
      id: "iq-dc-1-3",
      question:
        "Why is trusting Excel's visual display on a raw CSV dangerous during an initial audit?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Awareness of silent Excel auto-formatting issues (date swapping, leading-zero stripping, scientific notation).",
      sampleAnswer:
        "Excel auto-formats raw CSVs on open: it can strip leading zeros off ZIP codes or IDs, convert long numeric IDs into scientific notation, and silently parse ambiguous dates like `01/05/2026` inconsistently across rows. I always inspect the raw text or import via Power Query / Python so I control types explicitly.",
      keyPoints: [
        "Excel strips leading zeros and may misparse mixed date formats silently.",
        "Use Power Query or explicit schema imports instead of double-clicking CSVs.",
      ],
      quickCheck: {
        prompt: "You spot a row `| 104 | 2026-13-01 | -25.00 |`. What is the immediate red flag in the date column?",
        options: [
          "2026 is a leap year",
          "Month '13' is invalid—day and month were likely swapped",
          "Hyphens are invalid in ISO dates",
        ],
        correctIndex: 1,
        explanation:
          "There is no 13th month; `2026-13-01` indicates `YYYY-DD-MM` was mixed with `YYYY-MM-DD`.",
      },
    },
  ],

  "data-cleaning/identifying-missing-values": [
    {
      id: "iq-dc-2-1",
      question: "When is it appropriate to replace a missing value with 0, and when would that be a serious mistake?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding that `NULL` means unknown/absent, not zero, and how filling with 0 distorts averages.",
      sampleAnswer:
        "You should only replace blanks with 0 when business logic guarantees blank means zero—for example, `Discount_Applied` when no promo code was used. Replacing missing customer ages, survey wait times, or product ratings with 0 is a major mistake because it artificially pulls down averages and distorts distributions; those should remain `NULL` or be labelled `'Unknown'` for grouping.",
      keyPoints: [
        "Only fill with 0 when absence genuinely equals zero (e.g., unused discount).",
        "Keep unknown measurements as NULL so `AVG()` isn't dragged toward zero.",
        "Label missing categorical attributes as `'Unknown'` when charting.",
      ],
      quickCheck: {
        prompt: "A column contains `[10, 20, NULL]`. What does standard SQL `AVG(val)` return?",
        options: [
          "10 (treats NULL as 0)",
          "15 (ignores NULL and divides by 2)",
          "NULL",
          "An error",
        ],
        correctIndex: 1,
        explanation:
          "SQL aggregate functions like `AVG()` ignore `NULL` values, computing `(10 + 20) / 2 = 15`.",
      },
    },
    {
      id: "iq-dc-2-2",
      question:
        "30% of your e-commerce orders have `NULL` in `Customer_Age` because guest checkout doesn't ask for age. How do you handle those rows?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Refusing to blindly drop rows that hold valid revenue; separating revenue reporting from demographic analysis.",
      sampleAnswer:
        "I would never drop those rows because they represent 30% of real revenue! Instead, I keep all orders for financial KPIs, and for age-group visuals I use `COALESCE` or Power Query to map `NULL` to `'Unknown / Guest'`. If I must calculate average customer age, I exclude nulls and note the 70% coverage in a footnote.",
      keyPoints: [
        "Do not delete valid transaction rows just because an optional attribute is null.",
        "Label missing dimensions as `'Unknown'` so totals still reconcile.",
        "State sample coverage when analysing partially populated attributes.",
      ],
    },
    {
      id: "iq-dc-2-3",
      question: "How do you decide between median imputation, mean imputation, and keeping NULLs for numeric columns?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Awareness of outlier sensitivity (median vs. mean) and when imputation introduces bias.",
      sampleAnswer:
        "For reporting and BI, keeping `NULL` is usually safest because BI aggregations skip nulls naturally. If a downstream calculation or model requires a filled number, I prefer the median over the mean whenever the column is skewed or has outliers—like income or delivery time—and I check whether missingness itself is concentrated in one segment first.",
      keyPoints: [
        "Prefer keeping NULLs in BI unless a calculation requires complete values.",
        "Use Median over Mean when data is skewed or contains outliers.",
      ],
      quickCheck: {
        prompt: "Which SQL function cleanly replaces a NULL category value with `'Unknown'`?",
        options: [
          "COALESCE(segment, 'Unknown')",
          "DISTINCT(segment, 'Unknown')",
          "TRIM(segment, 'Unknown')",
        ],
        correctIndex: 0,
        explanation:
          "`COALESCE` returns the first non-null expression, converting `NULL` categories into `'Unknown'`.",
      },
    },
  ],

  "data-cleaning/removing-duplicates": [
    {
      id: "iq-dc-3-1",
      question:
        "An `order_items` table has two rows with `Order_ID = 500`: one for a Laptop ($900) and one for a Mouse ($25). Should you deduplicate on `Order_ID`?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding table grain—distinguishing true duplicate records from valid multi-line transactions.",
      sampleAnswer:
        "No—deduplicating on `Order_ID` alone would delete the Mouse and undercount revenue by $25. That table's grain is one row per order line item, so the true unique key is the composite of `Order_ID + Product_ID` (or `Order_Line_ID`). I always verify the grain before dropping duplicates.",
      keyPoints: [
        "Identify the table grain before choosing deduplication keys.",
        "Line-item tables require composite keys like `Order_ID + Product_ID`.",
        "Dropping on a non-unique column silently destroys valid revenue.",
      ],
      quickCheck: {
        prompt: "An analyst runs Excel 'Remove Duplicates' selecting ONLY the `City` column on a 10,000-row orders table. What happens?",
        options: [
          "Only duplicate orders within each city are removed",
          "Only one order per city survives, deleting thousands of valid sales",
          "Cities are standardised to Title Case",
        ],
        correctIndex: 1,
        explanation:
          "Deduplicating on a non-unique attribute like `City` keeps only the first row per city and wipes out valid orders.",
      },
    },
    {
      id: "iq-dc-3-2",
      question:
        "Two daily CSV exports overlapped, leaving 120 invoices appearing twice—sometimes with timestamps differing by 1 second. How do you deduplicate cleanly?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding exact vs. key-based deduplication in SQL (`ROW_NUMBER`) or Pandas (`drop_duplicates(subset=...)`).",
      sampleAnswer:
        "Because timestamps differ slightly, an exact full-row `DISTINCT` won't catch them. Instead, I deduplicate on the business key `Invoice_ID`. In Pandas I use `df.drop_duplicates(subset=['invoice_id'], keep='first')` after sorting by latest updated timestamp; in SQL I use `ROW_NUMBER() OVER (PARTITION BY invoice_id ORDER BY updated_at DESC)` and filter `WHERE rn = 1`.",
      keyPoints: [
        "Full-row deduplication misses near-duplicates with differing timestamps.",
        "Deduplicate on the unique business ID (`subset=['invoice_id']` or `ROW_NUMBER()`).",
        "Sort deterministically before keeping the first or latest record.",
      ],
      followUpTip:
        "Mentioning `ROW_NUMBER() OVER (PARTITION BY ...)` is a huge plus in SQL-heavy Data Analyst interviews.",
    },
    {
      id: "iq-dc-3-3",
      question: "Why should you never deduplicate a customer table using `Customer_Name` alone?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Recognition that names are non-unique and require stronger identifiers.",
      sampleAnswer:
        "Different customers frequently share identical names like 'John Smith' or 'Priya Patel'. Deduplicating on name alone merges unrelated people and their order histories. Always use a unique `Customer_ID` or normalised `Email` address instead.",
      keyPoints: [
        "Full names are not unique identifiers.",
        "Use `Customer_ID` or normalised email when deduplicating people.",
      ],
    },
  ],

  "data-cleaning/handling-incorrect-data": [
    {
      id: "iq-dc-4-1",
      question:
        "While cleaning a sales table, you see rows with `Quantity = -2` and `Order_Amount = -$140`. Do you delete them immediately?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Checking context (`Status` or `Transaction_Type`) before deleting negative numbers that might be legitimate returns.",
      sampleAnswer:
        "No—I never delete negative quantities blindly. First, I check columns like `Status` or `Transaction_Type`. In many POS and e-commerce systems, legitimate returns and refunds are stored as negative quantities and negative revenue. Deleting them would overstate net sales. Only if a negative number appears on a `'Completed Sale'` with no refund flag do I treat it as an entry error.",
      keyPoints: [
        "Negative values in sales tables often represent valid returns or refunds.",
        "Cross-check against `Status` or `Transaction_Type` before excluding.",
      ],
      quickCheck: {
        prompt: "You find `Quantity = -2` alongside `Status = 'Returned'` in a retail transactions table. How should you treat this row?",
        options: [
          "Delete it immediately as a data entry bug",
          "Multiply by -1 so all sales look positive",
          "Keep it as a valid return record so net sales stay accurate",
        ],
        correctIndex: 2,
        explanation:
          "Product returns are commonly recorded as negative quantities; deleting them inflates net revenue.",
      },
    },
    {
      id: "iq-dc-4-2",
      question: "How do you detect and handle internal QA/test accounts and out-of-range values in production tables?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Domain validation rules, pattern filtering (`NOT LIKE '%@test.com'`), and flagging rather than silent deletion.",
      sampleAnswer:
        "I define explicit domain rules—such as `Discount_Pct` between 0 and 1, `Price > 0`, and excluding known internal domains like `@company-test.com` or `John Doe` dummy orders. Rather than deleting silently in the source, I add an `is_valid` flag or filter them cleanly in the reporting view and log how many rows were excluded.",
      keyPoints: [
        "Filter internal test domains (`NOT LIKE '%@test.com'`) and impossible ranges.",
        "Flag and log excluded rows so your cleaning pipeline remains auditable.",
      ],
    },
  ],

  "data-cleaning/standardising-text": [
    {
      id: "iq-dc-5-1",
      question:
        "Your Power BI bar chart shows two separate bars both labelled `'Electronics'`, and a `VLOOKUP` or SQL join fails to match `'Austin'` with `'Austin'`. What is the likely culprit and fix?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Immediate diagnosis of leading/trailing whitespace and inconsistent casing.",
      sampleAnswer:
        "The most common cause is invisible leading or trailing spaces—such as `'Electronics '` vs `'Electronics'`—or non-printing characters. BI tools and exact joins treat those as distinct strings. The fix is to trim whitespace and normalise case upstream: `=PROPER(TRIM(A2))` in Excel, `INITCAP(TRIM(col))` in SQL, or `.str.strip().str.title()` in Pandas.",
      keyPoints: [
        "Invisible trailing/leading spaces split categories and break joins.",
        "Always apply TRIM + case normalisation to text keys and dimensions.",
      ],
      quickCheck: {
        prompt: "What does `=PROPER(TRIM(\"  san FRANCISCO  \"))` return in Excel?",
        options: [
          "\"  San Francisco  \"",
          "\"San Francisco\"",
          "\"SAN FRANCISCO\"",
        ],
        correctIndex: 1,
        explanation:
          "`TRIM` strips outer spaces and `PROPER` capitalises the first letter of each word.",
      },
    },
    {
      id: "iq-dc-5-2",
      question:
        "A marketing lead form let users type their country freely, resulting in `'USA'`, `'U.S.A.'`, `'us'`, and `'United States'`. How do you clean this reliably?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Combining normalisation (trim + case) with an explicit mapping table or dictionary rather than ad-hoc manual edits.",
      sampleAnswer:
        "First, I strip whitespace and convert everything to lowercase or uppercase so `'us'` and `'US'` collapse together. Then I apply a mapping table or dictionary—e.g., mapping `'usa'`, `'u.s.a.'`, and `'us'` to `'United States'`—in Power Query (`Replace Values` or merge with a lookup table) or Pandas `.replace()`. That way, new exports clean reproducibly.",
      keyPoints: [
        "Trim and standardise case first to reduce unique variants.",
        "Use a reproducible mapping table or dictionary for synonyms and abbreviations.",
      ],
    },
  ],

  "data-cleaning/formatting-dates": [
    {
      id: "iq-dc-6-1",
      question:
        "You merged US and UK shipping CSVs and suddenly May has twice as many orders as every other month, while December has none above day 12. What happened?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Diagnosing `DD/MM/YYYY` vs. `MM/DD/YYYY` locale swaps and knowing how to fix them safely.",
      sampleAnswer:
        "The UK file (`DD/MM/YYYY`) was parsed using US locale settings (`MM/DD/YYYY`), swapping day and month for the first 12 days of each month—turning January 5 (`05/01`) into May 1 (`05/01`)—and failing or turning into text after day 12. I fix this by parsing each source separately with its explicit locale or format string (like Power Query 'Using Locale' or Pandas `format='%d/%m/%Y'`) before merging into ISO `YYYY-MM-DD`.",
      keyPoints: [
        "Recognises DD/MM vs. MM/DD swap from abnormal monthly spikes.",
        "Parses each file with explicit source locale/format before combining.",
        "Standardises output to ISO 8601 (`YYYY-MM-DD`).",
      ],
      quickCheck: {
        prompt: "A dataset contains both `25/12/2026` and `01/02/2026`. Which date format is the file using?",
        options: [
          "MM/DD/YYYY",
          "DD/MM/YYYY",
          "YYYY/DD/MM",
        ],
        correctIndex: 1,
        explanation:
          "Because there is no 25th month, `25` must be the day, proving the format is `DD/MM/YYYY`.",
      },
    },
    {
      id: "iq-dc-6-2",
      question: "Why does Power BI or Excel sometimes sort months as `'April'`, `'August'`, `'December'`, `'February'`?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowing the difference between text sorting and chronological Date sorting, plus the Sort By Column pattern.",
      sampleAnswer:
        "That happens when Month Name is stored as plain text without a numeric sort key, so it sorts A-to-Z. You fix it by keeping a true Date column on the axis or creating a `Month_Number` (1–12) column in your Date table and setting Power BI's 'Sort by Column' on `Month_Name` to use `Month_Number`.",
      keyPoints: [
        "Text month names sort alphabetically instead of chronologically.",
        "Use a true Date type or sort `Month_Name` by `Month_Number` (1–12).",
      ],
      quickCheck: {
        prompt: "Which date format is internationally unambiguous and sorts chronologically even as plain text?",
        options: [
          "MM/DD/YY",
          "DD-MM-YYYY",
          "YYYY-MM-DD (ISO 8601)",
        ],
        correctIndex: 2,
        explanation:
          "ISO 8601 (`YYYY-MM-DD`) avoids day/month confusion and sorts chronologically in alphabetical order.",
      },
    },
    {
      id: "iq-dc-6-3",
      question: "In Pandas, what does `pd.to_datetime(df['order_date'], format='%d/%m/%Y', errors='coerce')` do and why use `errors='coerce'`?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Practical Pandas fluency—converting malformed strings to `NaT` so bad rows can be isolated without crashing pipelines.",
      sampleAnswer:
        "It parses strings matching `DD/MM/YYYY` into true `datetime64` timestamps, preventing day/month guesswork. Setting `errors='coerce'` converts any invalid or corrupted date strings (like `'N/A'` or `'2026-13-01'`) into `NaT` instead of throwing an exception, letting me filter `df['order_date'].isna()` right afterward to inspect every broken row.",
      keyPoints: [
        "Explicit `format=` prevents locale misinterpretation.",
        "`errors='coerce'` turns bad strings into `NaT` so you can audit them cleanly.",
      ],
    },
  ],

  "data-cleaning/correcting-data-types": [
    {
      id: "iq-dc-7-1",
      question:
        "Why should columns like `Postal_Code` (`02139`) or `Employee_ID` (`00192`) be stored as Text instead of Whole Numbers?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding that numeric types strip leading zeros and that identifiers are never summed or averaged.",
      sampleAnswer:
        "If you store `02139` as a Whole Number, software drops the leading zero and turns it into `2139`, which breaks joins and displays invalid ZIP codes. Since we never perform arithmetic on ZIP codes, SKUs, phone numbers, or IDs, storing them as Text preserves leading zeros and formatting.",
      keyPoints: [
        "Numeric types strip leading zeros (`02139` becomes `2139`).",
        "Identifiers and codes are categorical labels, not quantities for math.",
      ],
      quickCheck: {
        prompt: "What happens if you import Boston's ZIP code `02139` as an integer / Whole Number?",
        options: [
          "It stays `02139`",
          "The leading zero is dropped and it becomes `2139`",
          "It automatically converts to a Boolean",
        ],
        correctIndex: 1,
        explanation:
          "Integer types do not preserve leading zeros, turning `02139` into `2139`.",
      },
    },
    {
      id: "iq-dc-7-2",
      question: "A `Price` column imported as Text because values look like `'$1,249.50'`. How do you convert it safely?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Removing currency symbols and thousands separators before casting to Decimal/Float.",
      sampleAnswer:
        "Casting `'$1,249.50'` directly to a number throws an error because of `$` and `,`. I strip non-numeric symbols first—using Replace Values in Power Query or `df['price'].str.replace('$', '', regex=False).str.replace(',', '').astype(float)` in Pandas—and handle any `'N/A'` strings before casting to Decimal.",
      keyPoints: [
        "Strip currency symbols (`$`) and thousands separators (`,`) before casting.",
        "Convert placeholders like `'N/A'` to NULL so numeric conversion succeeds.",
      ],
    },
  ],

  "data-cleaning/identifying-outliers": [
    {
      id: "iq-dc-8-1",
      question: "You spot a $15,000 order in a dataset where 99% of orders are $5–$25. Should you delete it?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Investigating root cause before deleting—distinguishing data entry errors from valuable real events like B2B bulk orders.",
      sampleAnswer:
        "Never delete an outlier automatically without investigating first. If that $15,000 row is a typo (someone entered cents without a decimal) or a test record, I fix or exclude it. But if it's a real corporate catering order, deleting it erases real revenue—instead, I'd segment B2B vs. retail orders or report Median alongside Mean.",
      keyPoints: [
        "Investigate whether the outlier is an error, fraud, or a real VIP/wholesale event.",
        "Segment real extreme orders rather than deleting legitimate business revenue.",
      ],
      quickCheck: {
        prompt: "Order amounts are `[10, 12, 11, 13, 14, 500]`. Which metric better represents a typical order?",
        options: [
          "Mean (~93.3)",
          "Median (~12.5)",
          "Maximum (500)",
        ],
        correctIndex: 1,
        explanation:
          "The Median (12.5) resists extreme outliers, whereas the Mean (93.3) is heavily skewed upward by 500.",
      },
    },
    {
      id: "iq-dc-8-2",
      question: "How does the IQR method detect outliers mathematically, and why is it preferred over a simple mean-based rule?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Exact IQR formula (`Q1 - 1.5*IQR`, `Q3 + 1.5*IQR`) and understanding why quartiles resist skew.",
      sampleAnswer:
        "The Interquartile Range is `IQR = Q3 - Q1`, covering the middle 50% of values. Any point below `Q1 - 1.5 * IQR` or above `Q3 + 1.5 * IQR` is flagged as an outlier. Unlike mean and standard deviation, quartiles aren't dragged around by the extreme outliers themselves, making IQR much more robust on skewed business data like order amounts or wait times.",
      keyPoints: [
        "Lower fence = `Q1 - 1.5 * IQR`; Upper fence = `Q3 + 1.5 * IQR`.",
        "Quartiles resist distortion from extreme values unlike mean and standard deviation.",
      ],
    },
    {
      id: "iq-dc-8-3",
      question: "In an HR dataset, you see three employees with `Age = 999`. How do you interpret and clean this?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Recognising legacy sentinel/placeholder codes (`999`, `-1`, `1900-01-01`) and converting them to `NULL`.",
      sampleAnswer:
        "`999` is a classic legacy system placeholder meaning 'unknown' or 'not provided', not an actual age. Leaving it in inflates average employee age, so I convert `999` (and any impossible values like negative ages) to `NULL` and document the rule.",
      keyPoints: [
        "Values like `999` or `1900-01-01` are often system placeholders for missing data.",
        "Convert sentinel values to `NULL` rather than leaving them in numeric averages.",
      ],
      quickCheck: {
        prompt: "What is the best cleaning action when you find `Age = 999` in an employee table?",
        options: [
          "Leave it as 999 so row count doesn't change",
          "Convert 999 to NULL because it is an invalid placeholder",
          "Divide 999 by 10",
        ],
        correctIndex: 1,
        explanation:
          "Replacing impossible placeholder codes with `NULL` keeps the row intact without corrupting age calculations.",
      },
    },
  ],

  "data-cleaning/data-validation": [
    {
      id: "iq-dc-9-1",
      question: "What types of automated validation checks should run before a dataset refreshes a live executive dashboard?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Three layers of validation: schema/types, key completeness & uniqueness, and cross-column business logic.",
      sampleAnswer:
        "I validate three layers: (1) Schema checks—confirming expected columns exist with the right types and latest date equals yesterday; (2) Key checks—ensuring primary keys like `Order_ID` are non-null and unique; and (3) Business rule checks—such as `Ship_Date >= Order_Date`, `Net_Sales <= Gross_Sales`, and total revenue matching source totals.",
      keyPoints: [
        "Schema & freshness: expected columns, data types, and current date coverage.",
        "Key integrity: zero nulls and 100% uniqueness on primary keys.",
        "Business logic: `Ship_Date >= Order_Date`, `Net_Sales <= Gross_Sales`.",
      ],
      quickCheck: {
        prompt: "A validation check finds `Gross_Sales = $100`, `Discount = $20`, and `Net_Sales = $120`. Which rule failed?",
        options: [
          "Discount cannot be positive",
          "Net Sales cannot exceed Gross Sales after a discount is applied",
          "Gross Sales must be larger than $1,000",
        ],
        correctIndex: 1,
        explanation:
          "With a $20 discount on $100 gross sales, Net Sales should be $80, not $120.",
      },
    },
    {
      id: "iq-dc-9-2",
      question: "Why is running validation only once during initial dashboard creation not enough?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding that upstream schemas, exports, and edge cases drift over time on scheduled refreshes.",
      sampleAnswer:
        "Data changes every day—upstream teams rename columns, an API drops a day's batch, or a new promo introduces unexpected negative values. Baking assertions or validation gates into your SQL views, Power Query steps, or Python pipeline catches broken data automatically before stakeholders see wrong numbers.",
      keyPoints: [
        "Upstream sources change over time; one-time checks decay quickly.",
        "Automated checks in scripts or queries protect dashboard credibility continuously.",
      ],
    },
  ],

  "data-cleaning/preparing-datasets-for-reporting": [
    {
      id: "iq-dc-10-1",
      question:
        "Finance sends an Excel sheet with columns `Region, Jan, Feb, Mar, ... Dec` and a `'Grand Total'` row at the bottom. What two transformations are needed before loading into Power BI?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Removing embedded subtotal/total rows (to avoid double counting) and unpivoting wide month columns into tidy rows.",
      sampleAnswer:
        "First, I filter out the `'Grand Total'` and any subtotal rows—otherwise Power BI sums both the detail rows and the total row, doubling revenue. Second, I unpivot the 12 month columns (`Unpivot Columns` in Power Query or `melt()` in Pandas) into two columns: `Month` and `Revenue`, so Power BI can build dynamic trend charts and DAX measures cleanly.",
      keyPoints: [
        "Remove embedded subtotal and Grand Total rows to prevent double-counting.",
        "Unpivot wide time/category columns (`Jan`–`Dec`) into tidy `Month` + `Revenue` columns.",
      ],
      quickCheck: {
        prompt: "Why does leaving a 'Grand Total' row inside a raw Excel sales table ruin Power BI totals?",
        options: [
          "Power BI cannot read bold text",
          "Power BI sums all detail rows PLUS the Grand Total row, doubling the result",
          "It converts numbers into percentages",
        ],
        correctIndex: 1,
        explanation:
          "BI tools aggregate every row in the column, so an embedded total row gets counted on top of the individual rows.",
      },
    },
    {
      id: "iq-dc-10-2",
      question: "What defines a 'tidy' dataset ready for BI reporting?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear grasp of tidy data principles: one variable per column, one observation per row, consistent grain, no merged cells.",
      sampleAnswer:
        "A tidy reporting table has one observation per row at a consistent grain, one attribute per column with clear names like `Order_Date` and `Net_Revenue`, and zero merged cells, decorative blank rows, or embedded subtotals. That structure works seamlessly across PivotTables, SQL, and Power BI star schemas.",
      keyPoints: [
        "Each column is one typed variable; each row is one record at a single grain.",
        "No merged cells, blank spacer rows, or human-formatted subtotals.",
      ],
      quickCheck: {
        prompt: "You have `Product, Q1_Sales, Q2_Sales, Q3_Sales, Q4_Sales`. Which Power Query step prepares this for a quarterly line chart?",
        options: [
          "Unpivot Columns (Q1_Sales through Q4_Sales)",
          "Merge Columns",
          "Fill Down",
        ],
        correctIndex: 0,
        explanation:
          "Unpivoting collapses the four wide columns into `Quarter` and `Sales`, ideal for BI trend visuals.",
      },
    },
  ],
};
