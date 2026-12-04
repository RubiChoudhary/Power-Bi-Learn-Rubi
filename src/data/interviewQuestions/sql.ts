import { InterviewQuestion } from "@/utils/types";

export const SQL_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "sql/database-fundamentals": [
    {
      id: "iq-sql-1-1",
      question:
        "Why do companies store business data in a relational database instead of one giant Excel workbook, and when would you still reach for Excel?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding of scale, data integrity, concurrency, and choosing the right tool for the job rather than treating SQL and Excel as rivals.",
      sampleAnswer:
        "A relational database handles tens of millions of rows reliably, enforces data types and constraints, allows dozens of analysts and apps to read/write simultaneously without file locks, and avoids duplicating customer or product details across every transaction row.\n\nIn practice, I use SQL to extract, join, and aggregate large datasets on the server:\n\nSELECT customer_segment, COUNT(*) AS orders, SUM(total_amount) AS revenue\nFROM orders\nWHERE order_date >= '2026-01-01'\nGROUP BY customer_segment;\n\nThen I bring that clean, summarised output into Excel (or Power BI) when stakeholders want quick ad-hoc sensitivity modelling or formatted tables.",
      keyPoints: [
        "Databases scale to millions of rows with multi-user concurrency and strict schema enforcement.",
        "Normalization across linked tables prevents duplicate data and update anomalies.",
        "Best practice: filter and aggregate in SQL first, then use Excel for lightweight modelling or formatting.",
      ],
      followUpTip:
        "Mention an example from your own work where Excel crashed or slowed down and moving the heavy lifting to SQL solved it.",
      quickCheck: {
        prompt: "What is the main advantage of splitting `customers` and `orders` into two related tables?",
        options: [
          "It avoids repeating customer attributes on every order and keeps updates consistent in one place",
          "It forces every query to return fewer than 1,000 rows",
          "It automatically turns the database into a Power BI dashboard",
        ],
        correctIndex: 0,
        explanation:
          "Storing customer attributes once in `customers` eliminates redundancy and ensures updating an email or address only happens in a single row.",
      },
    },
    {
      id: "iq-sql-1-2",
      question:
        "What does it mean that SQL is a 'declarative' language, and why does that matter for a Data Analyst?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear grasp of 'what vs how' in SQL—knowing that the database query planner chooses the execution path.",
      sampleAnswer:
        "Declarative means you specify WHAT result you want—which tables, filters, and aggregations—rather than writing step-by-step loops telling the computer HOW to scan disk blocks or sort memory. The database engine's query optimiser picks the fastest execution plan (such as choosing an index scan over a full table scan).\n\nFor a Data Analyst, this lets us focus on business logic and data accuracy while relying on the database engine (PostgreSQL, BigQuery, Snowflake, or SQL Server) to execute the query efficiently.",
      keyPoints: [
        "You declare the desired output (SELECT, FROM, WHERE, GROUP BY), not the procedural loop.",
        "The database optimiser determines join order, index usage, and memory execution.",
        "Core ANSI SQL concepts transfer cleanly across dialects like PostgreSQL, MySQL, SQL Server, and BigQuery.",
      ],
      quickCheck: {
        prompt: "Which statement accurately describes SQL dialects (PostgreSQL, MySQL, SQL Server, BigQuery)?",
        options: [
          "Around 90% of core querying logic (SELECT, JOIN, GROUP BY, CTEs, Window Functions) works consistently across them",
          "Each dialect uses completely unrelated keywords and requires relearning from scratch",
          "SQL Server only supports spreadsheets while PostgreSQL only supports JSON",
        ],
        correctIndex: 0,
        explanation:
          "Standard SQL syntax is shared across major engines; dialect differences are mostly minor function names like `LIMIT` vs `TOP` or date helpers.",
      },
    },
    {
      id: "iq-sql-1-3",
      question:
        "Walk me through how you would orient yourself when given access to an unfamiliar company database for the first time.",
      difficulty: "Beginner",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Structured discovery habits: checking documentation/schemas, inspecting sample rows safely with LIMIT, and verifying row counts before building metrics.",
      sampleAnswer:
        "First, I review any available data dictionary or ER diagram to see how core entities like `customers`, `orders`, and `products` connect. Next, I query `information_schema.tables` (or the database's schema browser) to list table names and column types.\n\nBefore running heavy aggregations, I preview a few rows safely:\n\nSELECT * FROM orders LIMIT 10;\n\nFinally, I check date ranges (`MIN(order_date)`, `MAX(order_date)`), total row counts, and null rates on key columns so I know whether the table is complete and what each row represents.",
      keyPoints: [
        "Always preview unfamiliar tables with `LIMIT` (or `TOP`) to avoid scanning millions of rows.",
        "Inspect schema metadata, date boundaries, and key columns early.",
        "Validate assumptions with a teammate or data owner before reporting KPIs.",
      ],
    },
  ],

  "sql/tables-rows-and-columns": [
    {
      id: "iq-sql-2-1",
      question:
        "What is meant by the 'grain' of a table, and what can go wrong if an analyst ignores it?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Awareness of row-level granularity and the classic double-counting bug when summing header-level columns in a line-item table.",
      sampleAnswer:
        "The grain defines exactly what one single row represents in a table. For example, in `orders`, one row equals one customer checkout; in `order_items`, one row equals one product inside that checkout.\n\nIf an `order_total` column is accidentally repeated on `order_items` and an order has 3 products, running `SUM(order_total)` on `order_items` triples that order's revenue. Checking the grain first ensures we sum `item_price * quantity` at the line-item level or aggregate `orders` separately.",
      keyPoints: [
        "Grain = what one row represents (e.g., 1 order vs 1 order line item vs 1 daily snapshot).",
        "Ignoring grain leads to inflated sums and duplicate counts after joins.",
        "Verify grain by checking if a candidate ID column has `COUNT(*) = COUNT(DISTINCT id)`.",
      ],
      followUpTip:
        "Give a concrete test you run: comparing `COUNT(*)` against `COUNT(DISTINCT order_id)`.",
      quickCheck: {
        prompt: "You run `SELECT COUNT(*), COUNT(DISTINCT order_id) FROM order_items;` and get `12,400` and `4,100`. What does this tell you?",
        options: [
          "Each order has multiple rows in `order_items` (grain is order line-item, not order)",
          "There are 8,300 NULL rows in the table",
          "`order_id` is the Primary Key of `order_items`",
        ],
        correctIndex: 0,
        explanation:
          "Because total rows (12,400) exceed unique `order_id`s (4,100), one order spans roughly 3 line-item rows on average.",
      },
    },
    {
      id: "iq-sql-2-2",
      question:
        "Why do relational database columns enforce strict data types like `INT`, `DECIMAL`, `VARCHAR`, and `DATE`, and how do wrong types hurt analysis?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Practical understanding of schema types: sorting bugs with dates stored as text, arithmetic failures on string prices, and float vs decimal precision.",
      sampleAnswer:
        "Strict column types ensure consistent storage, valid math, and predictable sorting. If a date like `'2026-10-05'` or `'05/10/2026'` is stored as `VARCHAR` instead of `DATE`, sorting chronologically breaks (`'09/01/2026'` sorts after `'05/12/2026'`) and date math like `DATE_TRUNC` or `DATEDIFF` fails.\n\nSimilarly, storing money as `VARCHAR` (`'$25.00'`) prevents `SUM()` until you clean and `CAST` it, while using `DECIMAL(10,2)` instead of `FLOAT` avoids rounding inaccuracies in financial totals.",
      keyPoints: [
        "Numeric (`INT`, `DECIMAL`), text (`VARCHAR`), and temporal (`DATE`, `TIMESTAMP`) types govern valid operations.",
        "Text-formatted dates and numbers break sorting and aggregations until cast cleanly.",
        "Use `DECIMAL` rather than `FLOAT` for financial currency precision.",
      ],
      quickCheck: {
        prompt: "If `order_date` is stored as `VARCHAR` in `'MM/DD/YYYY'` format, what happens when you run `ORDER BY order_date`?",
        options: [
          "It sorts alphabetically by month/day string rather than chronologically by year",
          "SQL automatically converts it to a `DATE` before sorting",
          "The query returns zero rows",
        ],
        correctIndex: 0,
        explanation:
          "String columns sort lexicographically—`'02/01/2026'` would sort before `'12/31/2024'`.",
      },
    },
  ],

  "sql/primary-keys-and-foreign-keys": [
    {
      id: "iq-sql-3-1",
      question:
        "Explain the difference between a Primary Key and a Foreign Key, and why analysts should always join on keys rather than names.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Exact rules for PKs (unique, non-null) and FKs (nullable/repeating references) plus awareness of name collisions and many-to-many join blowups.",
      sampleAnswer:
        "A Primary Key uniquely identifies every single row in its table and can never be `NULL` or duplicated—for example, `customers.customer_id`. A Foreign Key is a column in another table—like `orders.customer_id`—that references that Primary Key to establish a one-to-many relationship.\n\nWe always join on ID keys rather than names:\n\nSELECT o.order_id, c.customer_name, o.total_amount\nFROM orders o\nJOIN customers c ON o.customer_id = c.customer_id;\n\nJoining on `customer_name` is risky because two different people can share the same name (causing row duplication), or a customer might change their last name or email later while their ID stays permanent.",
      keyPoints: [
        "Primary Key: 100% unique and `NOT NULL`, identifying one row.",
        "Foreign Key: links a child row back to a parent Primary Key and can repeat across rows.",
        "Immutable IDs prevent false matches and row multiplication that happen when joining on names.",
      ],
      quickCheck: {
        prompt: "Which constraint is true for a Primary Key column?",
        options: [
          "Every value must be unique and cannot be NULL",
          "Values can be NULL as long as non-NULL values are unique",
          "Values must repeat at least once in the same table",
        ],
        correctIndex: 0,
        explanation:
          "By definition, a Primary Key uniquely identifies every row, so neither duplicates nor NULLs are permitted.",
      },
    },
    {
      id: "iq-sql-3-2",
      question:
        "Suppose you join `orders` to `customers` on `customer_id`, and your row count unexpectedly jumps from 10,000 orders to 10,450 rows. What likely happened and how do you diagnose it?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Practical debugging mindset: spotting a broken/non-unique Primary Key or multi-row dimension table causing fan-out.",
      sampleAnswer:
        "If joining a fact table (`orders`) to a lookup table (`customers`) increases the row count, the join key in `customers` is not unique—meaning some `customer_id`s appear more than once (perhaps due to multiple address records or duplicate imports).\n\nTo diagnose it immediately, I check for duplicates in the lookup table:\n\nSELECT customer_id, COUNT(*) AS cnt\nFROM customers\nGROUP BY customer_id\nHAVING COUNT(*) > 1;\n\nOnce confirmed, I either deduplicate `customers` in a CTE (e.g., taking the latest active record with `ROW_NUMBER()`) or fix the upstream ETL issue before summing revenue.",
      keyPoints: [
        "A 1-to-1 or many-to-1 lookup join should never multiply fact-table rows.",
        "Check uniqueness on the join column using `GROUP BY ... HAVING COUNT(*) > 1`.",
        "Deduplicate the dimension table cleanly in a CTE rather than masking the bug with `SELECT DISTINCT`.",
      ],
      followUpTip:
        "Interviewers love hearing that you proactively check row counts before and after every join.",
      quickCheck: {
        prompt: "Which query finds duplicate `product_id` keys in a `products` table?",
        options: [
          "SELECT product_id, COUNT(*) FROM products GROUP BY product_id HAVING COUNT(*) > 1;",
          "SELECT DISTINCT product_id FROM products WHERE COUNT(*) > 1;",
          "SELECT product_id FROM products WHERE product_id IS NULL;",
        ],
        correctIndex: 0,
        explanation:
          "Grouping by the key and filtering `HAVING COUNT(*) > 1` surfaces every duplicated key value.",
      },
    },
    {
      id: "iq-sql-3-3",
      question:
        "What is a composite Primary Key, and when would you encounter one in analytics datasets?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding that uniqueness sometimes requires two or more columns combined (junction/bridge tables).",
      sampleAnswer:
        "A composite Primary Key uses two or more columns together to uniquely identify a row when no single column is unique on its own.\n\nA classic example is an `order_items` or `enrollments` table where neither `order_id` nor `product_id` alone is unique, but the combination `(order_id, product_id)` uniquely identifies each line item. When joining to a table with a composite key, you must include all key columns in your `ON` clause to prevent partial-key row multiplication.",
      keyPoints: [
        "Composite keys combine multiple columns (e.g., `(order_id, product_id)`) to enforce uniqueness.",
        "Common in junction tables modelling many-to-many relationships.",
        "Always join on every column of a composite key to avoid Cartesian fan-out.",
      ],
    },
  ],

  "sql/select-and-from": [
    {
      id: "iq-sql-4-1",
      question:
        "What is the difference between SQL's written clause order and its logical execution order for `SELECT` and `FROM`—and why does that trip analysts up?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowing that SQL evaluates `FROM` before `SELECT`, which explains why column aliases created in `SELECT` generally cannot be referenced in `WHERE`.",
      sampleAnswer:
        "Even though we write `SELECT` first and `FROM` second, the database engine evaluates `FROM` first to locate the table, then applies `WHERE` row filters, and only later evaluates `SELECT` expressions and `AS` aliases.\n\nBecause `SELECT` runs after `WHERE`, writing this fails in standard SQL:\n\nSELECT price * quantity AS line_total\nFROM order_items\nWHERE line_total > 100; -- Error: alias not yet defined\n\nInstead, you repeat the expression in `WHERE` or wrap the alias in a CTE/subquery first.",
      keyPoints: [
        "Written order: `SELECT` -> `FROM` -> `WHERE`; logical order: `FROM` -> `WHERE` -> `SELECT`.",
        "Column aliases defined with `AS` are available in `ORDER BY` (which runs after `SELECT`), not in `WHERE`.",
        "Selecting explicit columns instead of `SELECT *` keeps queries faster and prevents downstream dashboard breakage if columns change.",
      ],
      quickCheck: {
        prompt: "In standard PostgreSQL/SQL Server, where CAN you safely reference an alias defined in `SELECT price * 0.9 AS sale_price`?",
        options: [
          "In the `ORDER BY` clause",
          "In the `WHERE` clause",
          "In the `FROM` clause",
        ],
        correctIndex: 0,
        explanation:
          "`ORDER BY` executes after `SELECT`, so column aliases from `SELECT` are visible in `ORDER BY`.",
      },
    },
    {
      id: "iq-sql-4-2",
      question:
        "Why is avoiding `SELECT *` in production queries and scheduled BI extracts considered a best practice?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Awareness of performance (I/O, network), schema fragility, and PII governance.",
      sampleAnswer:
        "While `SELECT * FROM table LIMIT 10` is great for quick exploration, using `SELECT *` in production reports hurts performance because the database has to read and transfer every column—even wide text blobs you never chart.\n\nIt also creates fragile pipelines: if an engineer adds or reorders columns in the source table, `SELECT *` can break downstream CSV exports or expose sensitive PII columns like `email` or `ssn` unintentionally. Listing explicit columns makes queries self-documenting and faster:\n\nSELECT order_id, order_date, region, total_amount\nFROM orders;",
      keyPoints: [
        "Reduces disk I/O, memory usage, and network transfer—especially in columnar warehouses like BigQuery or Snowflake.",
        "Protects dashboards from schema drift when upstream columns are added or renamed.",
        "Prevents accidentally pulling sensitive PII columns into shared extracts.",
      ],
    },
  ],

  "sql/where-and-order-by": [
    {
      id: "iq-sql-5-1",
      question:
        "How does `ORDER BY` handle `NULL` values by default, and how do you sort by multiple columns in SQL?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowledge of multi-column sorting (`ORDER BY col1 ASC, col2 DESC`) and awareness that `NULL` ordering varies by engine (`NULLS LAST` / `NULLS FIRST`).",
      sampleAnswer:
        "You can sort by multiple columns separated by commas, each with its own direction (`ASC` or `DESC`). For example, sorting orders by region alphabetically, then highest amount first within each region:\n\nSELECT order_id, region, total_amount\nFROM orders\nWHERE status = 'Completed'\nORDER BY region ASC, total_amount DESC;\n\nFor `NULL`s, PostgreSQL puts `NULL`s last in `ASC` and first in `DESC`, whereas MySQL and SQL Server treat `NULL` as the lowest value. When ranking KPIs, I explicitly write `NULLS LAST` (in Postgres/Snowflake) or `COALESCE` so missing values don't float to the top of a `DESC` leaderboard.",
      keyPoints: [
        "Specify independent directions per column: `ORDER BY col1 ASC, col2 DESC`.",
        "`NULL` sort placement differs across SQL dialects—use `NULLS LAST` where supported.",
        "`WHERE` filters rows before sorting, shrinking the dataset `ORDER BY` has to sort.",
      ],
      quickCheck: {
        prompt: "What does `ORDER BY department ASC, salary DESC` produce?",
        options: [
          "Departments sorted A-Z, and within each department salaries sorted highest to lowest",
          "Salaries sorted highest to lowest overall, ignoring department",
          "A syntax error because ASC and DESC cannot be mixed",
        ],
        correctIndex: 0,
        explanation:
          "SQL sorts by the first column first (`department ASC`), then breaks ties using `salary DESC`.",
      },
    },
    {
      id: "iq-sql-5-2",
      question:
        "Compare `BETWEEN`, `>=` / `<`, and `LIKE` when filtering dates and text in `WHERE`. When can `BETWEEN` cause subtle bugs on timestamps?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Classic analyst gotcha: `BETWEEN '2026-01-01' AND '2026-01-31'` misses afternoon timestamps on Jan 31 when the column is a `TIMESTAMP`/`DATETIME`.",
      sampleAnswer:
        "`BETWEEN` is inclusive on both ends. On pure `DATE` columns that works fine, but on `TIMESTAMP` or `DATETIME` columns, `'2026-01-31'` defaults to `'2026-01-31 00:00:00'`. That silently excludes every order placed on January 31 after midnight!\n\nTo make date-range filters 100% accurate for both `DATE` and `TIMESTAMP` columns, I use a half-open interval:\n\nSELECT order_id, created_at, amount\nFROM orders\nWHERE created_at >= '2026-01-01'\n  AND created_at < '2026-02-01';\n\nFor text patterns, I use `LIKE` (e.g., `WHERE email LIKE '%@gmail.com'`), remembering that `ILIKE` in Postgres handles case-insensitive matching.",
      keyPoints: [
        "`BETWEEN` is inclusive and treats `'YYYY-MM-DD'` as midnight `00:00:00` on timestamp columns.",
        "Half-open intervals (`>= start AND < next_day`) never drop end-of-day timestamps.",
        "`LIKE` uses `%` (zero or more chars) and `_` (single char) for pattern matching.",
      ],
      followUpTip:
        "Highlighting the timestamp midnight trap with `BETWEEN` immediately signals real production SQL experience.",
      quickCheck: {
        prompt: "A `created_at` column is a `TIMESTAMP`. Which filter safely captures ALL events on March 15, 2026?",
        options: [
          "WHERE created_at >= '2026-03-15' AND created_at < '2026-03-16'",
          "WHERE created_at BETWEEN '2026-03-15' AND '2026-03-15'",
          "WHERE created_at = '2026-03-15'",
        ],
        correctIndex: 0,
        explanation:
          "Using `>= '2026-03-15' AND < '2026-03-16'` includes every timestamp from `00:00:00` up to `23:59:59.999`.",
      },
    },
    {
      id: "iq-sql-5-3",
      question:
        "Why does `WHERE city = \"Austin\"` fail in PostgreSQL, and what is the rule for quotes in SQL?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Distinguishing string literals (`'...'`) from delimited identifiers (`\"...\"`).",
      sampleAnswer:
        "In standard ANSI SQL and PostgreSQL, single quotes (`'Austin'`) denote string literal values, whereas double quotes (`\"Austin\"`) denote column or table identifiers (such as a column with spaces like `\"Order Date\"`). So `WHERE city = \"Austin\"` makes Postgres look for a column named `Austin` and throw an error.\n\nAlways wrap text values in single quotes:\n\nSELECT customer_id, city\nFROM customers\nWHERE city = 'Austin';",
      keyPoints: [
        "Single quotes `'...'` are for text/date string values.",
        "Double quotes `\"...\"` (or backticks in MySQL/BigQuery) are for identifier names.",
        "Escape a literal single quote inside text by doubling it: `'O''Reilly'`.",
      ],
    },
  ],

  "sql/and-or-and-not": [
    {
      id: "iq-sql-6-1",
      question:
        "Why can mixing `AND` and `OR` in a `WHERE` clause without parentheses return wrong rows, and how do you write it safely?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowledge of SQL operator precedence (`NOT` > `AND` > `OR`) and clean use of parentheses or `IN`.",
      sampleAnswer:
        "In SQL, `AND` has higher precedence than `OR`, meaning `AND` is evaluated first. If you write:\n\nWHERE region = 'East' OR region = 'West' AND status = 'Completed'\n\nSQL reads it as `region = 'East' OR (region = 'West' AND status = 'Completed')`, which accidentally lets cancelled East orders slip through!\n\nTo fix it, wrap the `OR` condition in parentheses—or even cleaner, use `IN`:\n\nSELECT order_id, region, status\nFROM orders\nWHERE region IN ('East', 'West')\n  AND status = 'Completed';",
      keyPoints: [
        "`AND` binds tighter than `OR`, just like multiplication binds tighter than addition.",
        "Always wrap `OR` branches in parentheses when combined with `AND`.",
        "Prefer `IN (...)` over chained `OR` checks on the same column for readability.",
      ],
      quickCheck: {
        prompt: "Which rows pass `WHERE country = 'US' OR country = 'CA' AND spend > 100`?",
        options: [
          "ALL US rows (even spend <= 100) plus CA rows with spend > 100",
          "Only US and CA rows that both have spend > 100",
          "Only CA rows with spend > 100",
        ],
        correctIndex: 0,
        explanation:
          "Because `AND` runs before `OR`, `spend > 100` only binds to `country = 'CA'`, leaving `country = 'US'` unfiltered by spend.",
      },
    },
    {
      id: "iq-sql-6-2",
      question:
        "Why does `WHERE status <> 'Cancelled'` silently drop rows where `status` is `NULL`, and how do you prevent losing those rows?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding of SQL's three-valued logic (TRUE, FALSE, UNKNOWN) with `NULL`.",
      sampleAnswer:
        "SQL uses three-valued logic: comparing any value to `NULL` with `=`, `<>`, or `!=` yields `UNKNOWN`, never `TRUE`. Because `WHERE` only keeps rows that evaluate to `TRUE`, rows with `status IS NULL` get filtered out when you write `WHERE status <> 'Cancelled'`.\n\nIf unlabelled (`NULL`) orders are valid pending orders you want to keep, explicitly include them or use `COALESCE`:\n\nSELECT order_id, status\nFROM orders\nWHERE status <> 'Cancelled' OR status IS NULL;\n-- Or in Postgres: WHERE status IS DISTINCT FROM 'Cancelled'",
      keyPoints: [
        "`NULL` means unknown; `NULL <> 'Cancelled'` evaluates to `UNKNOWN`, not `TRUE`.",
        "Use `IS NULL` / `IS NOT NULL` (or `COALESCE(status, 'Pending') <> 'Cancelled'`) to handle missing values safely.",
        "Check null counts on status/flag columns before writing exclusion filters (`!=`, `NOT IN`).",
      ],
      followUpTip:
        "Also mention the `NOT IN (subquery)` trap: if the subquery returns even one `NULL`, `NOT IN` returns 0 rows!",
      quickCheck: {
        prompt: "A `users` table has 100 rows: 20 have `plan = 'Free'`, 50 have `plan = 'Pro'`, and 30 have `plan IS NULL`. How many rows does `WHERE plan != 'Free'` return?",
        options: ["50", "80", "30"],
        correctIndex: 0,
        explanation:
          "Only the 50 `'Pro'` rows evaluate `plan != 'Free'` as TRUE; the 30 `NULL` rows evaluate to UNKNOWN and are excluded.",
      },
    },
    {
      id: "iq-sql-6-3",
      question:
        "Why is `NOT IN (SELECT ...)` dangerous when the inner query might contain `NULL`s, and what should you use instead?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Awareness of the classic `NOT IN` + `NULL` trap and knowing `NOT EXISTS` or `LEFT JOIN ... WHERE key IS NULL` as safe alternatives.",
      sampleAnswer:
        "`x NOT IN (1, 2, NULL)` is logically equivalent to `x <> 1 AND x <> 2 AND x <> NULL`. Because `x <> NULL` is `UNKNOWN`, the whole `AND` expression can never be `TRUE`, so `NOT IN` returns zero rows!\n\nTo safely find records that don't exist in another table, I either filter `IS NOT NULL` inside the subquery or prefer `NOT EXISTS` / `LEFT JOIN`:\n\nSELECT c.customer_id\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM orders o\n  WHERE o.customer_id = c.customer_id\n);",
      keyPoints: [
        "A single `NULL` inside a `NOT IN` list causes the entire filter to return 0 rows.",
        "`NOT EXISTS` handles `NULL`s safely and often optimises better on large tables.",
        "`LEFT JOIN ... WHERE right_table.id IS NULL` is another reliable anti-join pattern.",
      ],
    },
  ],

  "sql/distinct": [
    {
      id: "iq-sql-7-1",
      question:
        "How does `SELECT DISTINCT col1, col2` behave across multiple columns, and how does `COUNT(DISTINCT col)` handle `NULL`s?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clarifying that `DISTINCT` applies to the full row combination (not just the first column) and `COUNT(DISTINCT)` ignores `NULL`.",
      sampleAnswer:
        "`DISTINCT` is not a function on one column—it deduplicates unique combinations of all selected columns in the `SELECT` list. So `SELECT DISTINCT region, category` returns every unique `(region, category)` pair.\n\nFor `COUNT(DISTINCT col)`, SQL counts every unique non-`NULL` value and ignores `NULL`s:\n\nSELECT\n  COUNT(DISTINCT customer_id) AS unique_buyers,\n  COUNT(DISTINCT coupon_code) AS unique_coupons_used\nFROM orders;\n\nIf `coupon_code` has `'SAVE10'`, `'SAVE20'`, and `NULL`, `COUNT(DISTINCT coupon_code)` returns `2`.",
      keyPoints: [
        "`SELECT DISTINCT a, b` returns unique `(a, b)` pairs.",
        "`COUNT(DISTINCT col)` counts unique non-NULL values.",
        "Always check casing/whitespace issues (`'USA'` vs `'usa'`) before trusting `DISTINCT` counts.",
      ],
      quickCheck: {
        prompt: "A `sessions` table has `country` values: `['US', 'CA', 'US', NULL, NULL]`. What does `SELECT COUNT(DISTINCT country) FROM sessions;` return?",
        options: ["2", "3", "5"],
        correctIndex: 0,
        explanation:
          "`COUNT(DISTINCT col)` skips `NULL`s and counts only unique non-null values (`'US'` and `'CA'`), returning `2`.",
      },
    },
    {
      id: "iq-sql-7-2",
      question:
        "Why do senior analysts warn against using `SELECT DISTINCT` to fix duplicate rows after a `JOIN`?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding that `DISTINCT` hides structural join bugs, breaks `SUM()` metrics, and adds expensive sorting overhead.",
      sampleAnswer:
        "Slapping `SELECT DISTINCT` onto a query with a broken join only hides the symptom when every column happens to be identical—it does nothing to fix inflated `SUM(revenue)` or `COUNT(*)` calculations, and it forces the database to run an expensive sort/hash pass over the entire result set.\n\nInstead, I inspect the join keys to find out why rows multiplied (such as joining `orders` to `order_items` or an un-deduplicated lookup table) and fix the grain before joining—for example, aggregating `order_items` in a CTE first.",
      keyPoints: [
        "`DISTINCT` masks bad joins without fixing inflated `SUM` or `AVG` totals.",
        "Deduplicating large outputs adds unnecessary CPU and memory cost.",
        "Always diagnose the true cause of duplicates (missing join condition or mismatched table grain).",
      ],
      quickCheck: {
        prompt: "You join `orders` (100 rows) to `shipments` (some orders have 2 partial shipments) and notice duplicate `order_id`s. What is the right fix before calculating total order revenue?",
        options: [
          "Aggregate or deduplicate `shipments` per `order_id` in a CTE before joining to `orders`",
          "Add `SELECT DISTINCT` to the outer query and keep `SUM(order_total)`",
          "Switch from `INNER JOIN` to `CROSS JOIN`",
        ],
        correctIndex: 0,
        explanation:
          "Pre-aggregating `shipments` to one row per `order_id` preserves the `orders` grain so `SUM(order_total)` isn't double-counted.",
      },
    },
  ],

  "sql/limit": [
    {
      id: "iq-sql-8-1",
      question:
        "Why is `LIMIT` unreliable for 'Top N' business questions unless paired with `ORDER BY`, and what happens if there is a tie at the Nth position?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding non-deterministic row order without `ORDER BY`, tie-handling limitation of `LIMIT`, and dialect differences (`TOP`, `FETCH FIRST`).",
      sampleAnswer:
        "SQL tables have no guaranteed physical order. Calling `LIMIT 5` without `ORDER BY` returns an arbitrary 5 rows that can change on the next run. To get the Top 5 products by revenue, you must sort first:\n\nSELECT product_name, revenue\nFROM products\nORDER BY revenue DESC, product_name ASC\nLIMIT 5;\n\nNotice I added a tie-breaker (`product_name ASC`). If products #5 and #6 are tied in revenue, plain `LIMIT 5` arbitrarily drops one of them. If stakeholders want all tied winners included, I use `DENSE_RANK() <= 5` (or `FETCH FIRST 5 ROWS WITH TIES` in SQL Server/Postgres 13+) instead of `LIMIT`.",
      keyPoints: [
        "`LIMIT` without `ORDER BY` is only for quick table previews, never rankings.",
        "Add a deterministic tie-breaker in `ORDER BY`, or use `RANK()`/`DENSE_RANK()` when ties must all appear.",
        "Syntax varies slightly: PostgreSQL/MySQL/BigQuery use `LIMIT N`; SQL Server uses `SELECT TOP N`.",
      ],
      quickCheck: {
        prompt: "You want the Top 3 highest-paid employees, and two employees tie for 3rd place. What happens if you use `ORDER BY salary DESC LIMIT 3`?",
        options: [
          "Only 3 rows are returned, arbitrarily dropping one of the tied 3rd-place employees",
          "SQL automatically expands the output to 4 rows",
          "SQL throws a tie-conflict error",
        ],
        correctIndex: 0,
        explanation:
          "`LIMIT 3` strictly caps the output at 3 rows; use a window ranking function like `DENSE_RANK() <= 3` to retain ties.",
      },
    },
    {
      id: "iq-sql-8-2",
      question:
        "How do `LIMIT` and `OFFSET` work together for pagination, and why can `OFFSET` become slow on huge tables?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Practical knowledge of `LIMIT` + `OFFSET` syntax and awareness that large offsets still scan and discard skipped rows.",
      sampleAnswer:
        "`LIMIT 20 OFFSET 40` skips the first 40 sorted rows and returns rows 41–60 (page 3 of 20 items). It is handy for small slices or getting the 2nd-highest value quickly (`ORDER BY salary DESC LIMIT 1 OFFSET 1`).\n\nHowever, on very large tables, a deep `OFFSET 1000000` still forces the database to compute and discard the first million rows. For heavy pagination or large exports, keyset filtering (`WHERE id > last_seen_id ORDER BY id LIMIT 20`) or window functions are much faster.",
      keyPoints: [
        "`OFFSET N` skips the first N rows after `ORDER BY` before applying `LIMIT`.",
        "Deep `OFFSET`s still scan and discard skipped rows, hurting performance.",
        "For 'Nth highest' with ties, `DENSE_RANK()` is safer than `LIMIT 1 OFFSET N-1`.",
      ],
    },
  ],

  "sql/aggregate-functions": [
    {
      id: "iq-sql-9-1",
      question:
        "Explain the exact difference between `COUNT(*)`, `COUNT(column)`, and `COUNT(1)`. Also, how do `SUM` and `AVG` treat `NULL`s?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Precision on NULL behaviour in SQL aggregations—especially the difference between `AVG(col)` and `SUM(col)/COUNT(*)`.",
      sampleAnswer:
        "`COUNT(*)` (and `COUNT(1)`) counts every row in the group—even rows where every column is `NULL`—and modern engines optimise both identically. `COUNT(column)` only counts rows where that specific column is NOT `NULL`.\n\n`SUM`, `AVG`, `MIN`, and `MAX` all ignore `NULL`s automatically. That creates an important distinction for `AVG`:\n\n-- Suppose bonus values are: 100, 200, NULL, NULL\nSELECT\n  AVG(bonus) AS avg_among_recipients,            -- (100+200)/2 = 150\n  SUM(bonus) * 1.0 / COUNT(*) AS avg_across_all  -- (100+200)/4 = 75\nFROM employees;\n\nChoosing between `AVG(bonus)` and `AVG(COALESCE(bonus, 0))` depends on whether `NULL` means 'zero bonus' or 'not applicable'.",
      keyPoints: [
        "`COUNT(*)` counts all rows; `COUNT(col)` skips `NULL`s in `col`.",
        "`AVG(col)` divides by non-NULL count, not total rows—use `COALESCE(col, 0)` if missing should count as zero.",
        "Multiply by `1.0` (or `CAST` to `DECIMAL`) to prevent integer division truncation in Postgres/SQL Server.",
      ],
      followUpTip:
        "Mention the integer division gotcha (`5 / 2 = 2` in Postgres/SQL Server) as a bonus signal of care.",
      quickCheck: {
        prompt: "An `orders` table has 4 rows with `discount` values: `[10, 20, NULL, NULL]`. What does `SELECT AVG(discount) FROM orders;` return?",
        options: ["15", "7.5", "NULL"],
        correctIndex: 0,
        explanation:
          "`AVG` ignores `NULL`s, so it computes `(10 + 20) / 2 = 15`. To treat NULLs as 0, use `AVG(COALESCE(discount, 0))`.",
      },
    },
    {
      id: "iq-sql-9-2",
      question:
        "How would you compute a conditional rate—like Conversion Rate or Return Rate—in a single `SELECT` pass without writing multiple queries?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Comfort with conditional aggregation (`SUM(CASE WHEN ... THEN 1 ELSE 0 END)` or `COUNT(CASE WHEN ... END)`), safe division with `NULLIF`, and avoiding integer division.",
      sampleAnswer:
        "You can combine `CASE WHEN` inside `SUM()` or `COUNT()` to count subsets in one scan, and use `NULLIF` + `100.0` for safe floating-point division:\n\nSELECT\n  COUNT(*) AS total_orders,\n  SUM(CASE WHEN status = 'Returned' THEN 1 ELSE 0 END) AS returned_orders,\n  ROUND(\n    100.0 * SUM(CASE WHEN status = 'Returned' THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0),\n    2\n  ) AS return_rate_pct\nFROM orders;\n\nUsing `NULLIF(COUNT(*), 0)` ensures the query returns `NULL` instead of crashing with a division-by-zero error if a filter matches zero rows.",
      keyPoints: [
        "Conditional aggregation (`SUM(CASE WHEN ... THEN 1 ELSE 0 END)`) computes multiple filtered metrics in one table scan.",
        "Always guard denominators with `NULLIF(denom, 0)`.",
        "Multiply numerator by `100.0` (float) before dividing to avoid integer division returning `0`.",
      ],
      quickCheck: {
        prompt: "Why do analysts wrap denominators in `NULLIF(COUNT(*), 0)`?",
        options: [
          "To return `NULL` safely instead of crashing with a division-by-zero error when the denominator is 0",
          "To convert `NULL` values into zeros before summing",
          "To round the percentage to 0 decimal places",
        ],
        correctIndex: 0,
        explanation:
          "`NULLIF(x, 0)` returns `NULL` if `x = 0`, and dividing by `NULL` evaluates cleanly to `NULL` rather than throwing an error.",
      },
    },
    {
      id: "iq-sql-9-3",
      question:
        "Why does `SELECT customer_id, SUM(amount) FROM orders;` throw an error unless you add `GROUP BY customer_id`?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding cardinality mismatch between row-level columns and collapsed aggregate values.",
      sampleAnswer:
        "`SUM(amount)` collapses the entire `orders` table into a single summary number (1 row), whereas `customer_id` has thousands of individual values (many rows). SQL cannot display 10,000 different `customer_id`s inside a single 1-row sum.\n\nTo make the grain match, every non-aggregated column in `SELECT` must appear in `GROUP BY` so SQL produces one `SUM(amount)` per `customer_id`:\n\nSELECT customer_id, SUM(amount) AS total_spend\nFROM orders\nGROUP BY customer_id;",
      keyPoints: [
        "Aggregates collapse many rows into one value per group.",
        "Every non-aggregated column in `SELECT` must be included in `GROUP BY`.",
        "If you want row-level detail alongside group totals, use a Window Function (`OVER`) instead.",
      ],
    },
  ],

  "sql/group-by-and-having": [
    {
      id: "iq-sql-10-1",
      question:
        "What is the exact difference between `WHERE` and `HAVING`, and when would you use both in the same query?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear grasp of query execution order (`WHERE` filters raw rows before `GROUP BY`; `HAVING` filters aggregated groups after `GROUP BY`) and performance impact.",
      sampleAnswer:
        "`WHERE` filters individual rows BEFORE `GROUP BY` runs, whereas `HAVING` filters grouped buckets AFTER `GROUP BY` and aggregate functions (`SUM`, `COUNT`, `AVG`) have been computed.\n\nWhenever a condition applies to raw row attributes (like `order_year = 2026` or `status = 'Completed'`), put it in `WHERE` so the database aggregates fewer rows. Put aggregate thresholds in `HAVING`:\n\nSELECT\n  customer_id,\n  COUNT(*) AS completed_orders,\n  SUM(amount) AS total_spend\nFROM orders\nWHERE status = 'Completed'\n  AND order_date >= '2026-01-01'\nGROUP BY customer_id\nHAVING COUNT(*) >= 3 AND SUM(amount) >= 500;",
      keyPoints: [
        "`WHERE` runs before `GROUP BY` on row-level columns; `HAVING` runs after `GROUP BY` on aggregate results.",
        "Never put row-level filters (like `status = 'Completed'`) in `HAVING` if they can run earlier in `WHERE`.",
        "Aggregate functions like `SUM(amount) > 500` are invalid inside `WHERE`.",
      ],
      quickCheck: {
        prompt: "You want to find product categories with over $50,000 in 2026 completed sales. Where should `order_year = 2026` and `SUM(sales) > 50000` go?",
        options: [
          "`order_year = 2026` in `WHERE`, and `SUM(sales) > 50000` in `HAVING`",
          "Both in `HAVING`",
          "Both in `WHERE`",
        ],
        correctIndex: 0,
        explanation:
          "Filter individual 2026 rows early in `WHERE`, then filter category totals after grouping using `HAVING`.",
      },
    },
    {
      id: "iq-sql-10-2",
      question:
        "How does `GROUP BY` handle `NULL` values in the grouping column, and how would you find duplicate email addresses in a `users` table?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowing `GROUP BY` groups all `NULL`s together into one bucket, plus classic `GROUP BY ... HAVING COUNT(*) > 1` duplicate detection.",
      sampleAnswer:
        "`GROUP BY` treats all `NULL` values in the grouping column as equal, placing them into a single `NULL` group. That is useful to watch out for—if 500 orders are missing `region`, `GROUP BY region` creates one `NULL` row summing all 500.\n\nTo find duplicate emails (excluding missing emails so `NULL`s don't appear as 'duplicates'), I combine `WHERE email IS NOT NULL` with `GROUP BY` and `HAVING`:\n\nSELECT LOWER(TRIM(email)) AS normalized_email, COUNT(*) AS occurrences\nFROM users\nWHERE email IS NOT NULL\nGROUP BY LOWER(TRIM(email))\nHAVING COUNT(*) > 1;",
      keyPoints: [
        "`GROUP BY` groups all `NULL`s into one shared bucket.",
        "`GROUP BY col HAVING COUNT(*) > 1` is the standard SQL pattern for finding duplicates.",
        "Filter `IS NOT NULL` and normalize casing/spaces when checking text duplicates.",
      ],
      quickCheck: {
        prompt: "If a `customers` table has 10 rows where `country` is `NULL`, what does `SELECT country, COUNT(*) FROM customers GROUP BY country;` produce for those rows?",
        options: [
          "One group row with `country = NULL` and `COUNT(*) = 10`",
          "10 separate `NULL` rows",
          "It silently drops all `NULL` rows before grouping",
        ],
        correctIndex: 0,
        explanation:
          "`GROUP BY` consolidates all `NULL`s in the grouping column into a single `NULL` bucket.",
      },
    },
    {
      id: "iq-sql-10-3",
      question:
        "What is `GROUP BY 1, 2` shorthand, and when is it better to write explicit column names instead?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Familiarity with positional `GROUP BY` in Postgres/BigQuery/Snowflake and awareness of maintainability/dialect limits (like SQL Server).",
      sampleAnswer:
        "`GROUP BY 1, 2` groups by the 1st and 2nd expressions in the `SELECT` list—very convenient when grouping by a long `CASE` statement or `DATE_TRUNC('month', order_date)` in PostgreSQL, Snowflake, or BigQuery.\n\nHowever, positional `GROUP BY` is not supported in SQL Server (T-SQL), and if someone inserts a new column at the start of `SELECT` later, `GROUP BY 1` will silently group by the wrong column or error out. For production queries or shared codebases, repeating explicit column names (or wrapping the `CASE`/`DATE_TRUNC` in a CTE first) is safer.",
      keyPoints: [
        "`GROUP BY 1` refers to the first column in `SELECT` (supported in Postgres/BigQuery/Snowflake, not SQL Server).",
        "Explicit names or CTEs prevent bugs if someone reorders `SELECT` columns later.",
      ],
    },
  ],

  "sql/case-statements": [
    {
      id: "iq-sql-11-1",
      question:
        "In what order does a SQL `CASE` statement evaluate `WHEN` branches, and what happens if you omit the `ELSE` clause?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowing short-circuit top-to-bottom evaluation (most specific/highest thresholds first) and that omitting `ELSE` returns `NULL`.",
      sampleAnswer:
        "`CASE` evaluates `WHEN` conditions strictly from top to bottom and stops at the FIRST condition that evaluates to `TRUE`. Because of that short-circuiting, numeric thresholds must go from highest to lowest (or lowest to highest consistently) without overlapping:\n\nSELECT\n  order_id,\n  CASE\n    WHEN amount >= 500 THEN 'Large'\n    WHEN amount >= 100 THEN 'Medium'\n    ELSE 'Small'\n  END AS order_tier\nFROM orders;\n\nIf you put `amount >= 100` first, a `$600` order matches `>= 100` and gets mislabelled `'Medium'`. Also, if you omit `ELSE` and no `WHEN` branch matches, SQL returns `NULL`.",
      keyPoints: [
        "`CASE` short-circuits at the first `TRUE` `WHEN` branch.",
        "Always order range thresholds carefully (e.g., largest to smallest for `>=`).",
        "Omitting `ELSE` defaults unmatched rows to `NULL`.",
      ],
      quickCheck: {
        prompt: "If `score = 92`, what does `CASE WHEN score >= 70 THEN 'C' WHEN score >= 90 THEN 'A' ELSE 'F' END` return?",
        options: ["'C'", "'A'", "'F'"],
        correctIndex: 0,
        explanation:
          "Because `score >= 70` is checked first and is true for `92`, `CASE` stops immediately and returns `'C'`.",
      },
    },
    {
      id: "iq-sql-11-2",
      question:
        "How can you pivot or compare multiple segments side-by-side (e.g., Mobile vs Desktop revenue per month) in one SQL query using `CASE`?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Mastery of conditional aggregation (`SUM(CASE WHEN ... END)`)—a staple Data Analyst interview pattern.",
      sampleAnswer:
        "Instead of writing two separate queries or self-joining, we place `CASE WHEN` inside `SUM()` grouped by month:\n\nSELECT\n  DATE_TRUNC('month', order_date) AS order_month,\n  SUM(CASE WHEN channel = 'Mobile' THEN amount ELSE 0 END) AS mobile_revenue,\n  SUM(CASE WHEN channel = 'Desktop' THEN amount ELSE 0 END) AS desktop_revenue,\n  SUM(amount) AS total_revenue\nFROM orders\nWHERE status = 'Completed'\nGROUP BY 1\nORDER BY 1;\n\nThis creates a clean wide summary table in a single scan of `orders`.",
      keyPoints: [
        "`SUM(CASE WHEN cond THEN val ELSE 0 END)` creates pivoted columns in one pass.",
        "Works identically across PostgreSQL, SQL Server, MySQL, BigQuery, and Snowflake.",
        "Great for comparing cohorts, channels, or year-over-year periods side by side.",
      ],
      followUpTip:
        "Note that `COUNT(CASE WHEN cond THEN 1 END)` (without `ELSE 0`) works for counting because `COUNT` ignores `NULL`s—never use `ELSE 0` inside `COUNT`!",
      quickCheck: {
        prompt: "Why is `COUNT(CASE WHEN status = 'Paid' THEN 1 ELSE 0 END)` a bug?",
        options: [
          "Because `COUNT` counts both `1` and `0` (only `NULL` is ignored), returning total rows instead of Paid rows",
          "Because `CASE` cannot return integers inside `COUNT`",
          "Because `ELSE 0` causes a syntax error",
        ],
        correctIndex: 0,
        explanation:
          "`0` is a non-null value, so `COUNT` counts it! Use `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` or `COUNT(CASE WHEN ... THEN 1 END)` (no `ELSE`).",
      },
    },
    {
      id: "iq-sql-11-3",
      question:
        "A `CASE` statement fails with a type mismatch error when one branch returns `'Unknown'` and another returns `revenue`. Why, and how do you fix it?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding that all `THEN` / `ELSE` branches of a `CASE` expression must return compatible data types.",
      sampleAnswer:
        "A SQL `CASE` expression produces a single column, and every column in SQL can only have one data type. Returning text (`'Unknown'`) in one branch and a number (`revenue`) in another creates a type conflict.\n\nDepending on whether the output should stay numeric or be formatted for display, I either keep it numeric using `NULL` (or `0`) for missing cases, or `CAST(revenue AS VARCHAR)` in all branches if it's purely a display label.",
      keyPoints: [
        "All `THEN` and `ELSE` branches of `CASE` must resolve to the same or compatible data type.",
        "Keep numeric KPIs numeric by returning `NULL` or `0` instead of `'N/A'` strings.",
      ],
    },
  ],

  "sql/joins-inner-left-right-full": [
    {
      id: "iq-sql-12-1",
      question:
        "Explain the difference between `INNER JOIN` and `LEFT JOIN`, and show how you would use `LEFT JOIN` to find customers who have never placed an order.",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Clear distinction between matching-only vs preserving left-table rows, plus the classic anti-join pattern (`LEFT JOIN ... WHERE right.id IS NULL`).",
      sampleAnswer:
        "`INNER JOIN` returns only rows where the join key exists in BOTH tables. `LEFT JOIN` keeps EVERY row from the left table and attaches matching columns from the right table—filling the right-table columns with `NULL` whenever there is no match.\n\nTo find customers with zero orders:\n\nSELECT c.customer_id, c.customer_name, c.signup_date\nFROM customers c\nLEFT JOIN orders o\n  ON c.customer_id = o.customer_id\nWHERE o.order_id IS NULL;\n\nBecause every non-matching customer gets `NULL` for `o.order_id`, filtering `WHERE o.order_id IS NULL` isolates customers who have never ordered.",
      keyPoints: [
        "`INNER JOIN` drops unmatched rows from both sides; `LEFT JOIN` preserves all left-table rows.",
        "`LEFT JOIN` + `WHERE right_key IS NULL` is a reliable anti-join for finding 'missing' or inactive entities.",
        "In practice, `LEFT JOIN` and `INNER JOIN` cover ~95% of analyst queries (`RIGHT JOIN` can always be rewritten as a clearer `LEFT JOIN`).",
      ],
      quickCheck: {
        prompt: "Table `products` has 5 rows (IDs 1–5). Table `sales` only has rows for IDs 2 and 4 (3 sales rows total: two for ID 2, one for ID 4). How many rows does `products LEFT JOIN sales` return?",
        options: ["6 rows", "5 rows", "3 rows"],
        correctIndex: 0,
        explanation:
          "ID 2 matches twice (2 rows), ID 4 matches once (1 row), and IDs 1, 3, 5 each appear once with NULLs (3 rows): `2 + 1 + 3 = 6` rows.",
      },
    },
    {
      id: "iq-sql-12-2",
      question:
        "What happens when you put a filter on the right table inside `WHERE` after a `LEFT JOIN`? Show the bug and the fix.",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "One of the most frequently tested SQL interview traps: turning a `LEFT JOIN` into an `INNER JOIN` accidentally via the `WHERE` clause.",
      sampleAnswer:
        "Suppose you want ALL customers and their count of 2026 orders (including customers with 0 orders in 2026). If you write:\n\n-- BUG: turns LEFT JOIN into INNER JOIN!\nSELECT c.customer_id, COUNT(o.order_id) AS orders_2026\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id\nWHERE o.order_date >= '2026-01-01'\nGROUP BY c.customer_id;\n\nCustomers with no orders have `o.order_date IS NULL`, and `NULL >= '2026-01-01'` is UNKNOWN—so `WHERE` deletes those customers! The fix is moving the right-table filter into the `ON` clause (or pre-filtering `orders` in a CTE):\n\nSELECT c.customer_id, COUNT(o.order_id) AS orders_2026\nFROM customers c\nLEFT JOIN orders o\n  ON c.customer_id = o.customer_id\n AND o.order_date >= '2026-01-01'\nGROUP BY c.customer_id;",
      keyPoints: [
        "Filtering a right-table column in `WHERE` (except `IS NULL`) eliminates unmatched `NULL` rows, silently converting `LEFT JOIN` to `INNER JOIN`.",
        "Place right-table conditions inside `ON` (or filter the right table in a CTE first) to preserve all left-table rows.",
        "Also use `COUNT(o.order_id)` rather than `COUNT(*)` so unmatched customers show `0` instead of `1`!",
      ],
      followUpTip:
        "Adding that `COUNT(o.order_id)` vs `COUNT(*)` detail after a `LEFT JOIN` impresses interviewers immediately.",
      quickCheck: {
        prompt: "After `FROM customers c LEFT JOIN orders o ON c.id = o.customer_id`, why does `COUNT(o.order_id)` differ from `COUNT(*)` for a customer with 0 orders?",
        options: [
          "`COUNT(o.order_id)` returns `0` (ignores NULL), while `COUNT(*)` returns `1` (counts the preserved customer row)",
          "They both return `0`",
          "`COUNT(o.order_id)` throws an error on NULLs",
        ],
        correctIndex: 0,
        explanation:
          "A customer with 0 orders still produces 1 row in `LEFT JOIN` with `o.order_id = NULL`. `COUNT(*)` counts that row as `1`, whereas `COUNT(o.order_id)` returns `0`.",
      },
    },
    {
      id: "iq-sql-12-3",
      question:
        "When would you use `FULL OUTER JOIN` or a `SELF JOIN` in real Data Analyst work?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Real-world intuition: `FULL OUTER JOIN` for reconciling two datasets/budgets vs actuals; `SELF JOIN` for org hierarchies or comparing rows in the same table.",
      sampleAnswer:
        "I use `FULL OUTER JOIN` for data reconciliation—for example, comparing `planned_budget` by department against `actual_spend` by department, where some departments might have budget with no spend yet and others had unbudgeted spend. Combining `COALESCE(b.dept, a.dept)` ensures neither side is lost.\n\nA `SELF JOIN` joins a table to itself, commonly to map employees to their managers (`employees e LEFT JOIN employees m ON e.manager_id = m.employee_id`) or pair items bought in the same order.",
      keyPoints: [
        "`FULL OUTER JOIN` preserves unmatched rows from both tables—ideal for financial/system reconciliation.",
        "`SELF JOIN` requires distinct table aliases (e.g., `e` and `m`) to link rows within the same table.",
        "For sequential comparisons like previous/next order, window functions (`LAG`/`LEAD`) are usually cleaner than a self-join.",
      ],
    },
  ],

  "sql/subqueries": [
    {
      id: "iq-sql-13-1",
      question:
        "How would you find all products whose price is above the overall average product price using a subquery—and when does `=` fail with a subquery?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Writing a clean scalar subquery and knowing the difference between scalar (`=`, `>`), list (`IN`), and derived-table subqueries.",
      sampleAnswer:
        "Since `WHERE` cannot directly evaluate `AVG(price)`, we compute the average in a scalar subquery inside parentheses:\n\nSELECT product_id, product_name, price\nFROM products\nWHERE price > (SELECT AVG(price) FROM products)\nORDER BY price DESC;\n\nUsing `=` or `>` works ONLY when the subquery is guaranteed to return at most 1 row and 1 column (a scalar). If the inner query returns multiple rows (like a list of VIP customer IDs), `=` throws a cardinality error and you must use `IN`, `ANY`, or `EXISTS` instead.",
      keyPoints: [
        "Scalar subqueries return 1 value and pair with `=`, `>`, `<`.",
        "Multi-row subqueries require `IN`, `NOT IN` (watch for NULLs!), `EXISTS`, or joining as a derived table.",
        "Test the inner subquery standalone first to confirm its output shape.",
      ],
      quickCheck: {
        prompt: "You run `SELECT * FROM orders WHERE customer_id = (SELECT customer_id FROM customers WHERE country = 'Canada');` and it errors out. Why?",
        options: [
          "The subquery returns multiple Canadian `customer_id`s, so you must use `IN` instead of `=`",
          "Subqueries are not allowed inside `WHERE`",
          "You forgot `GROUP BY customer_id`",
        ],
        correctIndex: 0,
        explanation:
          "`=` expects a single scalar value; when a subquery returns multiple rows, use `IN` (or `EXISTS` / `JOIN`).",
      },
    },
    {
      id: "iq-sql-13-2",
      question:
        "What is a correlated subquery, how does it differ from a regular subquery, and when might you replace it with a Window Function or CTE?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding row-by-row dependency in correlated subqueries vs set-based efficiency of CTEs/window functions.",
      sampleAnswer:
        "A regular (non-correlated) subquery runs once independently and passes its result to the outer query. A correlated subquery references a column from the outer query—so conceptually it evaluates per outer row. For example, finding products priced above their own category's average:\n\nSELECT p.product_name, p.category, p.price\nFROM products p\nWHERE p.price > (\n  SELECT AVG(p2.price)\n  FROM products p2\n  WHERE p2.category = p.category\n);\n\nWhile readable on small tables, correlated subqueries can be slower on large datasets (unless used inside `EXISTS`). In analytics, I usually prefer a CTE with a Window Function (`AVG(price) OVER (PARTITION BY category)`) because it reads the table in one pass and lets you display `category_avg` in the output too.",
      keyPoints: [
        "Correlated subqueries reference outer-query columns (`p2.category = p.category`).",
        "Non-correlated subqueries execute independently and can run standalone.",
        "CTEs + Window Functions (`AVG(...) OVER (PARTITION BY ...)`) are often cleaner and faster for per-group comparisons.",
      ],
      quickCheck: {
        prompt: "What happens if you highlight and run ONLY the inner subquery `(SELECT AVG(p2.price) FROM products p2 WHERE p2.category = p.category)` by itself?",
        options: [
          "It fails because `p.category` comes from the outer query and isn't defined standalone",
          "It returns the overall table average",
          "It deletes rows where category is NULL",
        ],
        correctIndex: 0,
        explanation:
          "Because a correlated subquery depends on an alias from the outer query (`p`), it cannot execute independently.",
      },
    },
    {
      id: "iq-sql-13-3",
      question:
        "Compare `IN (subquery)` vs `EXISTS (subquery)` when checking if customers have placed at least one high-value order.",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Awareness of short-circuiting with `EXISTS`, `NULL` safety, and avoiding duplicate rows compared to an unaggregated `JOIN`.",
      sampleAnswer:
        "Both return customers who have at least one matching order without duplicating customers who placed 10 orders:\n\nSELECT c.customer_id, c.customer_name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1\n  FROM orders o\n  WHERE o.customer_id = c.customer_id\n    AND o.amount >= 500\n);\n\n`EXISTS` is often preferred on large tables because it stops scanning as soon as it finds the first matching row (short-circuiting), and its negated form `NOT EXISTS` is immune to the `NULL` trap that breaks `NOT IN`.",
      keyPoints: [
        "`EXISTS` returns TRUE as soon as one matching row is found (short-circuits).",
        "Unlike a plain `JOIN`, `EXISTS` and `IN` never duplicate parent rows when multiple child matches exist.",
        "`NOT EXISTS` is safer than `NOT IN` whenever `NULL`s may be present.",
      ],
    },
  ],

  "sql/ctes": [
    {
      id: "iq-sql-14-1",
      question:
        "What is a CTE (Common Table Expression), and why do analytics teams strongly prefer CTEs over deeply nested subqueries?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear explanation of `WITH ... AS (...)`, top-to-bottom readability, modularity, and reusability within a query.",
      sampleAnswer:
        "A CTE (`WITH cte_name AS (...)`) defines a temporary named result set that exists only for the duration of that single query. Instead of reading nested subqueries inside-out, CTEs let you structure multi-step logic sequentially from top to bottom like a pipeline.\n\nFor example, calculating average customer lifetime spend:\n\nWITH customer_totals AS (\n  SELECT customer_id, SUM(amount) AS total_spend\n  FROM orders\n  WHERE status = 'Completed'\n  GROUP BY customer_id\n)\nSELECT\n  COUNT(*) AS active_customers,\n  ROUND(AVG(total_spend), 2) AS avg_ltv\nFROM customer_totals;\n\nCTEs also let you reference `customer_totals` multiple times in the final query without repeating the code, and make debugging easy by running `SELECT * FROM customer_totals LIMIT 10`.",
      keyPoints: [
        "CTEs improve readability by breaking complex queries into named top-to-bottom steps.",
        "A CTE can be referenced multiple times in the main query or subsequent CTEs.",
        "Chain multiple CTEs with commas (`WITH step1 AS (...), step2 AS (...)`)—only use `WITH` once.",
      ],
      quickCheck: {
        prompt: "You want to define two CTEs (`cleaned` and `monthly`) in one query. Which syntax is valid?",
        options: [
          "WITH cleaned AS (...), monthly AS (...) SELECT * FROM monthly;",
          "WITH cleaned AS (...) WITH monthly AS (...) SELECT * FROM monthly;",
          "CTE cleaned AS (...), monthly AS (...) SELECT * FROM monthly;",
        ],
        correctIndex: 0,
        explanation:
          "Use `WITH` only once at the top, and separate each subsequent CTE definition with a comma.",
      },
    },
    {
      id: "iq-sql-14-2",
      question:
        "What is the difference between a CTE, a View, and a Temporary Table—and when would you choose each?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding persistence, scope, and performance trade-offs across the three constructs.",
      sampleAnswer:
        "A CTE lives only inside a single query execution and disappears immediately after. It's ideal for organising a report query cleanly, though if referenced multiple times some engines re-evaluate it.\n\nA View (`CREATE VIEW`) saves a query definition permanently in the database so BI tools or teammates can `SELECT * FROM view_name` without duplicating logic, though it still runs the underlying query when queried (unless it's a Materialized View).\n\nA Temporary Table (`CREATE TEMP TABLE`) physically materialises intermediate results in memory/disk for your current session—very helpful when an expensive intermediate step is reused across multiple downstream queries or needs an index.",
      keyPoints: [
        "CTE: single-query scope, great for readability and step-by-step logic.",
        "View: saved SQL definition reusable across queries and dashboards.",
        "Temp Table: physically stored for the session, ideal for reusing heavy intermediate results.",
      ],
      quickCheck: {
        prompt: "Which object persists in the database across sessions so teammates and Power BI can query it by name?",
        options: ["A View", "A CTE", "A scalar subquery"],
        correctIndex: 0,
        explanation:
          "CTEs and subqueries exist only for a single query run; Views are saved in the database catalog.",
      },
    },
    {
      id: "iq-sql-14-3",
      question:
        "Write a multi-CTE query to find customers whose total spend in 2026 is more than double the average customer spend in 2026.",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Clean chaining of CTEs, avoiding `SELECT` errors, and expressing clear business logic.",
      sampleAnswer:
        "I split this into two clean steps: first total spend per customer, then compute the benchmark average across those customer totals:\n\nWITH customer_spend AS (\n  SELECT customer_id, SUM(amount) AS total_spend\n  FROM orders\n  WHERE order_date >= '2026-01-01'\n    AND order_date < '2027-01-01'\n    AND status = 'Completed'\n  GROUP BY customer_id\n),\nbenchmark AS (\n  SELECT AVG(total_spend) AS avg_spend\n  FROM customer_spend\n)\nSELECT c.customer_id, c.total_spend, ROUND(b.avg_spend, 2) AS avg_spend\nFROM customer_spend c\nCROSS JOIN benchmark b\nWHERE c.total_spend > 2 * b.avg_spend\nORDER BY c.total_spend DESC;",
      keyPoints: [
        "Pre-filter dates and completed status inside the first CTE.",
        "Compute the benchmark average from `customer_spend` (per customer), not raw `orders` (per order).",
        "A `CROSS JOIN` cleanly attaches a 1-row benchmark table to every customer row.",
      ],
    },
  ],

  "sql/window-functions": [
    {
      id: "iq-sql-15-1",
      question:
        "How do Window Functions differ from `GROUP BY`, and why can't you filter a Window Function directly in `WHERE`?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Core mental model: `GROUP BY` collapses rows while `OVER(...)` preserves row grain; plus logical execution order (`WHERE` runs before window functions).",
      sampleAnswer:
        "`GROUP BY` collapses multiple rows into one summary row per group. A Window Function (`OVER (...)`) computes an aggregate, rank, or running calculation across a related set of rows WHILE keeping every individual row intact.\n\nFor example, showing each store's share of its region's revenue:\n\nSELECT\n  store_name,\n  region,\n  sales,\n  SUM(sales) OVER (PARTITION BY region) AS region_total,\n  ROUND(100.0 * sales / NULLIF(SUM(sales) OVER (PARTITION BY region), 0), 1) AS pct_of_region\nFROM store_sales;\n\nYou cannot put a window function in `WHERE` (or `HAVING`) because SQL evaluates `WHERE` and `GROUP BY` BEFORE computing window functions in the `SELECT` step. To filter on a window result, wrap it in a CTE first and filter in the outer `WHERE`.",
      keyPoints: [
        "`OVER (PARTITION BY ...)` groups calculations without collapsing individual rows.",
        "Window functions execute after `WHERE`, `GROUP BY`, and `HAVING`.",
        "Wrap window queries in a CTE (or subquery) whenever you need to filter on their output.",
      ],
      quickCheck: {
        prompt: "Why does `SELECT store_name, SUM(sales) OVER (PARTITION BY region) AS reg_sales FROM store_sales WHERE SUM(sales) OVER (PARTITION BY region) > 10000;` fail?",
        options: [
          "Window functions run after `WHERE`, so they must be computed in a CTE/subquery before filtering",
          "`SUM` cannot be used with `OVER`",
          "`PARTITION BY` requires `GROUP BY` first",
        ],
        correctIndex: 0,
        explanation:
          "Because `WHERE` executes before window functions are evaluated, you must wrap the window calculation in a CTE and filter in the outer query.",
      },
    },
    {
      id: "iq-sql-15-2",
      question:
        "How do you write a SQL query to calculate a cumulative (running) total of daily revenue AND a 7-day rolling average?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowledge of `ORDER BY` inside `OVER(...)` and window frames (`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`).",
      sampleAnswer:
        "Adding `ORDER BY` inside `OVER()` turns `SUM()` into a running total, and adding a `ROWS BETWEEN` frame creates an exact 7-day rolling window (assuming one row per day):\n\nSELECT\n  order_date,\n  daily_revenue,\n  SUM(daily_revenue) OVER (\n    ORDER BY order_date\n    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n  ) AS running_total,\n  ROUND(AVG(daily_revenue) OVER (\n    ORDER BY order_date\n    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW\n  ), 2) AS rolling_7d_avg\nFROM daily_sales\nORDER BY order_date;",
      keyPoints: [
        "`ORDER BY` inside `OVER()` creates cumulative calculations.",
        "`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` averages the current row and prior 6 rows.",
        "Pre-aggregate to 1 row per day first so duplicate dates don't skew a `ROWS`-based rolling window.",
      ],
      followUpTip:
        "Mentioning the subtle difference between `ROWS` (physical rows) and the default `RANGE` (which sums tied dates together) is a standout senior-level detail.",
      quickCheck: {
        prompt: "What happens if you omit `ORDER BY` inside `SUM(revenue) OVER ()`?",
        options: [
          "Every row displays the grand total across the entire result set instead of a running total",
          "It throws a syntax error",
          "It resets the sum on every row",
        ],
        correctIndex: 0,
        explanation:
          "An empty `OVER ()` treats the entire query result as one window, returning the grand total on every row.",
      },
    },
    {
      id: "iq-sql-15-3",
      question:
        "Can you use `GROUP BY` and a Window Function in the exact same `SELECT` block? Give an analytics example.",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding that `GROUP BY` runs first, and window functions can then operate directly on the grouped summary rows.",
      sampleAnswer:
        "Yes! Since window functions evaluate AFTER `GROUP BY`, you can aggregate sales by category and simultaneously compute each category's percentage of overall revenue without a CTE:\n\nSELECT\n  category,\n  SUM(amount) AS category_revenue,\n  ROUND(100.0 * SUM(amount) / NULLIF(SUM(SUM(amount)) OVER (), 0), 1) AS pct_of_total\nFROM orders\nGROUP BY category\nORDER BY category_revenue DESC;\n\nHere, the inner `SUM(amount)` runs during `GROUP BY`, and the outer `SUM(...) OVER ()` sums those category totals across all categories.",
      keyPoints: [
        "`GROUP BY` executes before window functions, so `SUM(SUM(col)) OVER ()` is completely valid.",
        "Eliminates extra CTE boilerplate for '% of total' summary tables.",
      ],
    },
  ],

  "sql/row-number-rank-dense-rank": [
    {
      id: "iq-sql-16-1",
      question:
        "Compare `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` when two values tie, and give a real use case for each.",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Exact tie-handling behaviour (1,2,3 vs 1,1,3 vs 1,1,2) and matching each function to the right business problem.",
      sampleAnswer:
        "For descending sales `[500, 500, 400]`:\n- `ROW_NUMBER()` assigns unique sequential integers `1, 2, 3` (breaking ties arbitrarily unless you add a tie-breaker in `ORDER BY`). Use it when you need exactly 1 row per entity, such as deduplicating or grabbing each customer's latest order.\n- `RANK()` gives ties the same rank and skips the next number: `1, 1, 3`. Use it for sports-style rankings where position reflects how many competitors beat you.\n- `DENSE_RANK()` gives ties the same rank with NO gaps: `1, 1, 2`. Use it for 'Top 3 salary tiers' or 'Top 3 products per category' when tied products shouldn't skip rank 2.",
      keyPoints: [
        "`ROW_NUMBER`: 1, 2, 3 (always unique; ideal for deduplication and latest-record selection).",
        "`RANK`: 1, 1, 3 (ties share rank, leaves gaps).",
        "`DENSE_RANK`: 1, 1, 2 (ties share rank, no gaps; ideal for Top-N tiers).",
      ],
      quickCheck: {
        prompt: "For scores `[100, 90, 90, 80]` sorted descending, what rank does `80` receive under `RANK()` vs `DENSE_RANK()`?",
        options: [
          "`RANK()` gives `4`; `DENSE_RANK()` gives `3`",
          "`RANK()` gives `3`; `DENSE_RANK()` gives `3`",
          "`RANK()` gives `3`; `DENSE_RANK()` gives `4`",
        ],
        correctIndex: 0,
        explanation:
          "Under `RANK()`: 1, 2, 2, 4 (skips 3). Under `DENSE_RANK()`: 1, 2, 2, 3 (no gap).",
      },
    },
    {
      id: "iq-sql-16-2",
      question:
        "Write a SQL query to retrieve the single most recent completed order for every customer.",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Clean CTE + `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)` pattern with deterministic tie-breaking.",
      sampleAnswer:
        "This is a classic Top-1-per-group problem. Using `ROW_NUMBER()` inside a CTE with a deterministic tie-breaker (`order_id DESC` in case two orders share the exact same timestamp) guarantees exactly one row per customer:\n\nWITH ranked_orders AS (\n  SELECT\n    customer_id,\n    order_id,\n    order_date,\n    amount,\n    ROW_NUMBER() OVER (\n      PARTITION BY customer_id\n      ORDER BY order_date DESC, order_id DESC\n    ) AS rn\n  FROM orders\n  WHERE status = 'Completed'\n)\nSELECT customer_id, order_id, order_date, amount\nFROM ranked_orders\nWHERE rn = 1;",
      keyPoints: [
        "Filter `status = 'Completed'` inside the CTE before ranking.",
        "Always add a secondary tie-breaker (like `order_id DESC`) so `ROW_NUMBER()` is deterministic.",
        "Filter `WHERE rn = 1` in the outer query.",
      ],
      followUpTip:
        "Also mention that in Postgres/Snowflake/BigQuery you can briefly note `QUALIFY` exists as shorthand, though the CTE pattern works everywhere.",
      quickCheck: {
        prompt: "In the query above, why is adding `, order_id DESC` after `order_date DESC` inside `ORDER BY` good practice?",
        options: [
          "It guarantees a consistent winner if a customer placed two orders on the exact same date/timestamp",
          "It is required by SQL syntax whenever `PARTITION BY` is used",
          "It sorts the final output table by `order_id`",
        ],
        correctIndex: 0,
        explanation:
          "Without a unique tie-breaker, two orders with identical `order_date` could swap rank `1` between query runs.",
      },
    },
    {
      id: "iq-sql-16-3",
      question:
        "How would you safely remove duplicate rows from a staging table in SQL when there are exact duplicate `event_id`s?",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Using `ROW_NUMBER()` partitioned by the business key to keep one canonical record instead of relying blindly on `DISTINCT`.",
      sampleAnswer:
        "When duplicate events arrive with slightly different `ingested_at` timestamps, `SELECT DISTINCT` won't collapse them. Instead, I use `ROW_NUMBER()` partitioned by `event_id` and ordered by `ingested_at DESC` (to keep the latest ingestion):\n\nWITH deduped AS (\n  SELECT\n    *,\n    ROW_NUMBER() OVER (\n      PARTITION BY event_id\n      ORDER BY ingested_at DESC\n    ) AS rn\n  FROM raw_events\n)\nSELECT event_id, user_id, event_type, ingested_at\nFROM deduped\nWHERE rn = 1;",
      keyPoints: [
        "`PARTITION BY` the duplicate key + `ROW_NUMBER()` keeps exactly one row per key even when non-key timestamps differ.",
        "Explicitly choose which record wins (`ORDER BY ingested_at DESC` or `ASC`).",
      ],
    },
  ],

  "sql/lag-and-lead": [
    {
      id: "iq-sql-17-1",
      question:
        "Write a SQL query to calculate Month-over-Month (MoM) revenue growth % from a `monthly_sales` table, handling missing prior months and zero division safely.",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Using `LAG()` with `ORDER BY`, `NULLIF` for zero-division safety, and noting the gap-month edge case.",
      sampleAnswer:
        "We use `LAG(revenue, 1) OVER (ORDER BY month_date)` to pull the prior month's revenue onto the current row, then divide cleanly with `NULLIF`:\n\nSELECT\n  month_date,\n  revenue,\n  LAG(revenue) OVER (ORDER BY month_date) AS prev_month_revenue,\n  ROUND(\n    100.0 * (revenue - LAG(revenue) OVER (ORDER BY month_date))\n    / NULLIF(LAG(revenue) OVER (ORDER BY month_date), 0),\n    2\n  ) AS mom_growth_pct\nFROM monthly_sales\nORDER BY month_date;\n\nOne crucial check: if a month had zero sales and was completely missing from `monthly_sales`, `LAG()` would compare March directly to January! In production, I left-join a complete calendar month spine first so every consecutive month has a row.",
      keyPoints: [
        "`LAG(col, offset, default)` accesses prior rows without a self-join.",
        "Always guard the denominator with `NULLIF(..., 0)`.",
        "Beware missing periods: `LAG()` looks at the previous *row*, not necessarily the previous calendar month.",
      ],
      followUpTip:
        "Bringing up missing calendar rows (`LAG` looks at the previous row, not necessarily `month - 1`) shows true real-world analytics maturity.",
      quickCheck: {
        prompt: "What does `LAG(revenue, 1, 0) OVER (ORDER BY month_date)` return for the very first row in the table?",
        options: ["0", "NULL", "The second row's revenue"],
        correctIndex: 0,
        explanation:
          "The optional 3rd argument (`0`) replaces the default `NULL` when no prior row exists.",
      },
    },
    {
      id: "iq-sql-17-2",
      question:
        "How would you find the average number of days between repeat orders for each customer?",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Using `PARTITION BY customer_id` inside `LAG()` (so customers don't bleed into each other) and excluding first orders where `prev_order_date` is NULL.",
      sampleAnswer:
        "First, I use `LAG()` partitioned by `customer_id` and ordered chronologically to attach each order's previous order date, then compute the day difference and average per customer:\n\nWITH order_gaps AS (\n  SELECT\n    customer_id,\n    order_date,\n    LAG(order_date) OVER (\n      PARTITION BY customer_id\n      ORDER BY order_date\n    ) AS prev_order_date\n  FROM orders\n  WHERE status = 'Completed'\n)\nSELECT\n  customer_id,\n  ROUND(AVG(order_date - prev_order_date), 1) AS avg_days_between_orders\nFROM order_gaps\nWHERE prev_order_date IS NOT NULL\nGROUP BY customer_id;",
      keyPoints: [
        "`PARTITION BY customer_id` keeps each customer's timeline isolated.",
        "First orders have `prev_order_date IS NULL`; `AVG` ignores NULLs, and filtering `IS NOT NULL` excludes one-time buyers.",
        "Note dialect differences for date subtraction (`order_date - prev_date` in Postgres vs `DATEDIFF` in SQL Server/MySQL).",
      ],
      quickCheck: {
        prompt: "What bug occurs if you write `LAG(order_date) OVER (ORDER BY order_date)` without `PARTITION BY customer_id`?",
        options: [
          "Customer B's first order gets compared against Customer A's previous order",
          "SQL throws a missing PARTITION error",
          "`LAG` always returns `NULL`",
        ],
        correctIndex: 0,
        explanation:
          "Without `PARTITION BY customer_id`, the window spans the whole table across different customers.",
      },
    },
    {
      id: "iq-sql-17-3",
      question:
        "When would an analyst use `LEAD()` instead of `LAG()`?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear examples of forward-looking analysis such as session durations, subscription expiry windows, or next-action funnels.",
      sampleAnswer:
        "`LEAD()` peeks forward at the next row in a partition. It is ideal for building validity intervals (`valid_from` to `valid_to`) from event logs or calculating time-to-next-step—for example, computing how many minutes elapsed between a user's `page_view` and their next click (`LEAD(event_time) OVER (PARTITION BY session_id ORDER BY event_time)`), or checking whether a customer cancelled right after a price change.",
      keyPoints: [
        "`LEAD(col)` accesses the next row; `LAG(col)` accesses the previous row.",
        "Great for session duration, funnel step times, and slowly changing dimension end-dates.",
      ],
    },
  ],

  "sql/query-optimisation": [
    {
      id: "iq-sql-18-1",
      question:
        "A dashboard query filtering `WHERE YEAR(order_date) = 2026` takes 45 seconds on a 100M-row table. Why is it slow, and how would you rewrite it?",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding sargability (keeping indexed/partitioned columns unwrapped) and reading query execution plans.",
      sampleAnswer:
        "Wrapping an indexed or partitioned column inside a function like `YEAR(order_date) = 2026` makes the condition non-sargable—the database cannot look up `'2026'` in the index directly, so it has to compute `YEAR()` on all 100 million rows via a full table scan.\n\nRewriting it as an open-ended range keeps `order_date` bare so the engine uses the index or partition pruning:\n\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE order_date >= '2026-01-01'\n  AND order_date < '2027-01-01';\n\nI also verify the improvement with `EXPLAIN` (or `EXPLAIN ANALYZE`) to confirm the plan switched from a sequential/full scan to an index scan or partition prune.",
      keyPoints: [
        "Never wrap indexed/partitioned filter columns in functions (`YEAR()`, `LOWER()`, `CAST()`) inside `WHERE`.",
        "Use direct range predicates (`>=` and `<`) so indexes and warehouse partitions work.",
        "Use `EXPLAIN` / `EXPLAIN ANALYZE` to verify scans, joins, and bottlenecks.",
      ],
      quickCheck: {
        prompt: "Which `WHERE` predicate allows a database index on `created_at` to be used effectively?",
        options: [
          "WHERE created_at >= '2026-05-01' AND created_at < '2026-06-01'",
          "WHERE DATE_TRUNC('month', created_at) = '2026-05-01'",
          "WHERE EXTRACT(MONTH FROM created_at) = 5",
        ],
        correctIndex: 0,
        explanation:
          "Keeping `created_at` unwrapped on the left side lets the query engine perform an index range scan or partition prune.",
      },
    },
    {
      id: "iq-sql-18-2",
      question:
        "List 4 practical habits you use to speed up slow analytical SQL queries in warehouses like BigQuery, Snowflake, or PostgreSQL.",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Concrete optimisation toolkit: column pruning, early filtering/pre-aggregation, avoiding wasteful `DISTINCT`/`ORDER BY` in CTEs, and `UNION ALL` vs `UNION`.",
      sampleAnswer:
        "1. Select only needed columns: avoid `SELECT *`, especially in columnar warehouses (BigQuery/Snowflake) where cost and I/O scale with columns scanned.\n2. Filter and aggregate early: apply `WHERE` date/status filters inside initial CTEs and aggregate large fact tables before joining to dimensions.\n3. Use `UNION ALL` instead of `UNION` whenever branches are already disjoint (like 2025 vs 2026 archives), because `UNION` forces an expensive global deduplication sort.\n4. Avoid `LIKE '%term%'` leading wildcards and remove unnecessary `ORDER BY` inside intermediate CTEs.",
      keyPoints: [
        "Prune columns (no `SELECT *`) and filter early on partition/date keys.",
        "Prefer `UNION ALL` over `UNION` when duplicates aren't possible or desired.",
        "Pre-aggregate child tables before joining to cut memory usage.",
      ],
      quickCheck: {
        prompt: "Why is `UNION ALL` faster than `UNION` when stacking two non-overlapping tables?",
        options: [
          "`UNION ALL` appends rows directly, whereas `UNION` sorts/hashes everything to remove duplicates",
          "`UNION ALL` skips column type checking",
          "`UNION ALL` automatically caches the result forever",
        ],
        correctIndex: 0,
        explanation:
          "`UNION` performs a costly `DISTINCT` pass across the combined result; `UNION ALL` avoids that overhead.",
      },
    },
    {
      id: "iq-sql-18-3",
      question:
        "Why can running `ORDER BY` inside an intermediate CTE or View slow down a query unnecessarily?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding that intermediate sorting wastes CPU/memory and isn't guaranteed to survive downstream joins or aggregations.",
      sampleAnswer:
        "Sorting is one of the most expensive operations in SQL. Putting `ORDER BY` inside an intermediate CTE (without `LIMIT`) forces the engine to sort millions of rows, only for a subsequent `JOIN` or `GROUP BY` to reshuffle the rows anyway. Unless you need `ORDER BY` with `LIMIT` to pick Top-N rows, always leave `ORDER BY` for the very final `SELECT` statement.",
      keyPoints: [
        "Intermediate `ORDER BY` without `LIMIT` adds wasted sort cost and doesn't guarantee final order after joins.",
        "Sort only once at the final output step (or inside `OVER(...)` where required).",
      ],
    },
  ],

  "sql/real-world-sql-problems": [
    {
      id: "iq-sql-19-1",
      question:
        "Given an `orders(order_id, customer_id, order_date, amount, status)` table, write a SQL query to calculate monthly New vs Repeat customer revenue.",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Clean decomposition into CTEs: filtering valid orders first, finding each customer's first-ever order month, classifying orders, and aggregating cleanly.",
      sampleAnswer:
        "First I filter out cancelled/refunded orders, find each customer's first completed order month (or sequence number via `ROW_NUMBER`), and then aggregate monthly revenue split by New vs Repeat:\n\nWITH valid_orders AS (\n  SELECT\n    order_id,\n    customer_id,\n    DATE_TRUNC('month', order_date) AS order_month,\n    amount,\n    ROW_NUMBER() OVER (\n      PARTITION BY customer_id\n      ORDER BY order_date, order_id\n    ) AS order_seq\n  FROM orders\n  WHERE status = 'Completed'\n)\nSELECT\n  order_month,\n  SUM(CASE WHEN order_seq = 1 THEN amount ELSE 0 END) AS new_buyer_revenue,\n  SUM(CASE WHEN order_seq > 1 THEN amount ELSE 0 END) AS repeat_buyer_revenue,\n  COUNT(DISTINCT customer_id) AS active_buyers\nFROM valid_orders\nGROUP BY 1\nORDER BY 1;",
      keyPoints: [
        "Filter `status = 'Completed'` BEFORE sequencing so a cancelled attempt isn't marked as the customer's first purchase.",
        "Use `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, order_id)` for deterministic ordering.",
        "Conditional `SUM(CASE WHEN ...)` cleanly splits New vs Repeat revenue per month.",
      ],
      followUpTip:
        "Clarify with the interviewer whether 'New' means first-ever order (`order_seq = 1`) or first-ever month (`order_month = first_order_month`)—if a customer buys twice in their first month, those two definitions differ!",
      quickCheck: {
        prompt: "Why MUST `WHERE status = 'Completed'` appear inside the `valid_orders` CTE rather than in the final `SELECT`?",
        options: [
          "So a customer's failed/cancelled first attempt doesn't receive `order_seq = 1` and misclassify their first real purchase as 'Repeat'",
          "Because `ROW_NUMBER()` cannot run on filtered tables",
          "Because `WHERE` cannot be used with `GROUP BY`",
        ],
        correctIndex: 0,
        explanation:
          "Filtering cancelled orders before `ROW_NUMBER()` ensures `order_seq = 1` represents the customer's true first completed purchase.",
      },
    },
    {
      id: "iq-sql-19-2",
      question:
        "How would you write a SQL query to find the Top 3 best-selling products in each category—and what edge cases would you verify with the stakeholder?",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Two-step pattern (aggregate revenue per product first, then rank per category with `DENSE_RANK`) plus stakeholder clarifying questions (ties, returns, date window).",
      sampleAnswer:
        "Before coding, I clarify whether 'best-selling' means gross revenue, net revenue (excluding returns), or unit quantity, and whether ties at #3 should all be shown. Assuming net revenue with ties included:\n\nWITH product_totals AS (\n  SELECT\n    p.category,\n    p.product_id,\n    p.product_name,\n    SUM(oi.quantity * oi.unit_price) AS net_revenue\n  FROM order_items oi\n  JOIN orders o ON oi.order_id = o.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'Completed'\n  GROUP BY 1, 2, 3\n),\nranked AS (\n  SELECT\n    *,\n    DENSE_RANK() OVER (\n      PARTITION BY category\n      ORDER BY net_revenue DESC\n    ) AS rnk\n  FROM product_totals\n)\nSELECT category, product_name, net_revenue, rnk\nFROM ranked\nWHERE rnk <= 3\nORDER BY category, rnk;",
      keyPoints: [
        "Aggregate to `(category, product)` grain first before applying `DENSE_RANK()`.",
        "Use `DENSE_RANK()` when tied top products should all be included; `ROW_NUMBER()` if strictly 3 rows per category are required.",
        "Always clarify metric definition (revenue vs units, completed vs all orders, date range) before writing.",
      ],
      quickCheck: {
        prompt: "Why do we aggregate `SUM(oi.quantity * oi.unit_price)` in the first CTE BEFORE running `DENSE_RANK()`?",
        options: [
          "Because `order_items` has many rows per product, and we need one total revenue row per product before ranking",
          "Because `DENSE_RANK()` cannot read columns from a `JOIN`",
          "Because `ORDER BY` only works on integers",
        ],
        correctIndex: 0,
        explanation:
          "Ranking raw line items would rank individual orders instead of overall product performance across the category.",
      },
    },
    {
      id: "iq-sql-19-3",
      question:
        "Describe a complex SQL problem you solved (or walked through) where breaking it into small testable steps caught an early bug.",
      difficulty: "Advanced",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Structured problem-solving: stating grain, validating intermediate CTEs, testing edge cases (NULLs, duplicates, zero-activity entities).",
      sampleAnswer:
        "When calculating 30-day customer retention, writing one massive nested query makes bugs invisible. Instead, I build it in modular CTEs and verify each step: Step 1 defines clean active users and their cohort month; Step 2 joins subsequent activity; Step 3 aggregates cohort sizes and retention counts.\n\nAt Step 2, I spot-checked a single `customer_id` and noticed a user with two logins in Month 1 was inflating the Month 1 retention count above 100%. Adding `COUNT(DISTINCT user_id)` in Step 3 immediately fixed the bug before any numbers went to stakeholders.",
      keyPoints: [
        "Break complex business questions into 2–4 named CTEs and inspect each step.",
        "Sanity-check results on a single sample ID and check boundary conditions (e.g., retention <= 100%).",
        "State metric assumptions clearly alongside the final query.",
      ],
    },
  ],
};
