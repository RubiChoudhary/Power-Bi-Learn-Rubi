import { Lesson } from "@/utils/types";

export const SQL_LESSONS: Lesson[] = [
  {
    id: "sql-1",
    slug: "database-fundamentals",
    subjectId: "sql",
    title: "Database Fundamentals",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "A relational database is like a collection of super-powered Excel spreadsheets that live on a server, handle millions of rows without crashing, and link together cleanly. SQL (Structured Query Language) is how you ask those databases questions.",
    whyItMatters:
      "Excel slows down around a few hundred thousand rows. SQL lets you query 50 million rows in seconds and pull only the exact summary you need.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "An online store keeps `customers`, `orders`, and `products` in separate database tables so customer addresses aren't repeated on every single order.",
    },
    visual: {
      type: "flow",
      title: "How SQL Works",
      caption: "You write a question in SQL; the database engine returns a result table.",
      items: [
        { label: "You (Analyst)", detail: "Write a SQL SELECT query" },
        { label: "Database Engine", detail: "PostgreSQL / MySQL / SQL Server / BigQuery", highlight: true },
        { label: "Result Table", detail: "Clean rows & columns returned to you or Power BI" },
      ],
    },
    stepByStep: [
      { stepTitle: "Understand a Database", detail: "A database holds multiple related tables (e.g., `orders`, `customers`)." },
      { stepTitle: "Understand SQL is declarative", detail: "You describe WHAT data you want, and the engine figures out HOW to fetch it fast." },
    ],
    practicalExample: {
      title: "Your First SQL Question",
      language: "sql",
      code: `SELECT customer_name, city
FROM customers
WHERE country = 'Canada';`,
      explanation: "Reads almost like plain English: Select name and city from customers where country is Canada.",
    },
    commonMistakes: [
      { mistake: "Worrying about which SQL dialect (PostgreSQL vs MySQL vs SQL Server) to learn first.", fix: "90% of SQL syntax is identical across all databases—learn the core standard first!" },
    ],
    practiceExercise: {
      prompt: "Why do companies store `customers` and `orders` in two separate tables instead of one giant sheet?",
      hint: "Think about what happens if a customer changes their email address.",
      solution: "Separating tables avoids repeating customer info 50 times and means updating an email in one row updates it everywhere.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "SQL vs Excel",
      prompt: "When is SQL clearly better than Excel?",
      options: [
        "When querying 10 million transaction rows from a company database",
        "When making a quick 5-row personal grocery list",
        "When drawing a logo",
      ],
      correctIndex: 0,
      revealExplanation: "SQL handles millions of rows effortlessly without freezing.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does SQL stand for?",
        options: [
          "Structured Query Language",
          "Simple Quick List",
          "System Quality Logic",
        ],
        correctIndex: 0,
        explanation: "SQL stands for Structured Query Language.",
      },
    ],
    keyTakeaways: [
      "Relational databases store linked tables safely at massive scale.",
      "Core SQL skills work across PostgreSQL, MySQL, SQL Server, and Snowflake.",
    ],
  },
  {
    id: "sql-2",
    slug: "tables-rows-and-columns",
    subjectId: "sql",
    title: "Tables, Rows & Columns",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Inside a database, each table represents one type of thing (like `products` or `orders`). Columns are the attributes (`price`, `name`), and each row is one individual record.",
    whyItMatters:
      "Knowing what one row represents (called the 'grain' of the table) prevents accidental double-counting when you aggregate or join tables.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "In `orders`, 1 row = 1 checkout. In `order_items`, 1 row = 1 product inside a checkout. Summing `order_total` from `order_items` would double-count multi-item orders!",
    },
    visual: {
      type: "table-transform",
      title: "Anatomy of a `products` Table",
      caption: "Columns = attributes; Rows = individual records.",
      afterTable: {
        headers: ["product_id (Col)", "name (Col)", "price (Col)"],
        rows: [
          ["101 (Row 1)", "Wireless Mouse", "25.00"],
          ["102 (Row 2)", "USB-C Hub", "40.00"],
        ],
      },
    },
    stepByStep: [
      { stepTitle: "Check the grain", detail: "Always ask: 'What does ONE row in this table represent?'" },
      { stepTitle: "Check column types", detail: "Each column enforces one type: `INT`, `DECIMAL`, `VARCHAR` (text), or `DATE`." },
    ],
    practicalExample: {
      title: "Inspecting Table Columns",
      language: "sql",
      code: `SELECT * FROM products LIMIT 5;`,
      explanation: "Previewing 5 rows lets you see column names and sample values immediately.",
    },
    commonMistakes: [
      { mistake: "Running `SELECT *` on a 50-million-row table without `LIMIT`.", fix: "Always add `LIMIT 10` (or `TOP 10` in SQL Server) when previewing!" },
    ],
    practiceExercise: {
      prompt: "If an `order_items` table has 3 rows for `order_id = 500`, what is the grain of `order_items`?",
      hint: "What does each row represent?",
      solution: "One row per product/line-item within an order.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Grain Check",
      prompt: "In a `students` table, what should one row represent?",
      options: ["One student", "One school building", "One exam grade across 10 years"],
      correctIndex: 0,
      revealExplanation: "A `students` table has one row per unique student.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In database terminology, what is a 'row' (also called a record)?",
        options: [
          "One single entry or instance in a table",
          "The data type of a field",
          "A SQL keyword",
        ],
        correctIndex: 0,
        explanation: "Each row represents one individual record.",
      },
    ],
    keyTakeaways: [
      "Columns define attributes; rows hold individual records.",
      "Always know a table's grain before summing or joining.",
    ],
  },
  {
    id: "sql-3",
    slug: "primary-keys-and-foreign-keys",
    subjectId: "sql",
    title: "Primary Keys & Foreign Keys",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "A Primary Key is a unique ID badge for every row in a table (like `customer_id`). A Foreign Key is when that ID appears in another table (like `orders.customer_id`) to link them together.",
    whyItMatters:
      "Primary and Foreign Keys are the exact bridges SQL `JOIN`s and Power BI Relationships use to connect tables.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "`customers.customer_id` is the Primary Key (unique, never null). `orders.customer_id` is a Foreign Key—one customer can appear in many orders.",
    },
    visual: {
      type: "schema",
      title: "1-to-Many Relationship via Keys",
      caption: "Primary Key (1) connects to Foreign Key (*).",
      items: [
        { label: "customers (PK: customer_id)", detail: "1 row per customer: C01 = Maya", highlight: true },
        { label: "orders (FK: customer_id)", detail: "Many rows per customer: Order #1 -> C01, Order #2 -> C01" },
      ],
    },
    stepByStep: [
      { stepTitle: "Primary Key rules", detail: "Must be 100% unique and never NULL." },
      { stepTitle: "Foreign Key rules", detail: "Can repeat many times in a child table (e.g., one customer placing 5 orders)." },
    ],
    practicalExample: {
      title: "Joining Tables Using PK = FK",
      language: "sql",
      code: `SELECT o.order_id, c.customer_name, o.total
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id;`,
      explanation: "The `ON` clause matches the Foreign Key in `orders` to the Primary Key in `customers`.",
    },
    commonMistakes: [
      { mistake: "Joining tables on `customer_name` instead of `customer_id`.", fix: "Names can collide or change; always join on immutable ID keys." },
    ],
    practiceExercise: {
      prompt: "In a `departments` table and an `employees` table, which column is the Primary Key in `departments` and Foreign Key in `employees`?",
      hint: "One department has many employees.",
      solution: "`department_id` is the Primary Key in `departments` and the Foreign Key in `employees`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Key Rules Check",
      prompt: "Can a Primary Key column contain duplicate values or NULL?",
      options: ["Yes, NULL is fine", "No—it must be unique and non-null", "Only in SQL Server"],
      correctIndex: 1,
      revealExplanation: "A Primary Key uniquely identifies every row, so duplicates and NULLs are forbidden.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is the role of a Foreign Key?",
        options: [
          "It links a row to a Primary Key in another table",
          "It encrypts passwords",
          "It sorts a table alphabetically",
        ],
        correctIndex: 0,
        explanation: "Foreign Keys establish relationships between tables.",
      },
    ],
    keyTakeaways: [
      "Primary Key = unique, non-null row identifier.",
      "Foreign Key = reference to another table's Primary Key.",
    ],
  },
  {
    id: "sql-4",
    slug: "select-and-from",
    subjectId: "sql",
    title: "SELECT and FROM",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "`SELECT` picks which columns you want to see, and `FROM` tells the database which table to look in. Every SQL read query starts with these two words.",
    whyItMatters:
      "Selecting only the columns you need makes queries faster, cleaner, and easier to read.",
    realLifeExample: {
      industry: "HR",
      scenario:
        "Pulling only `employee_name`, `department`, and `hire_date` from a 40-column `employees` table.",
    },
    visual: {
      type: "flow",
      title: "Execution Order vs Written Order",
      caption: "SQL reads `FROM` first to find the table, then `SELECT` picks the columns.",
      items: [
        { label: "1. FROM orders", detail: "Locate the table" },
        { label: "2. SELECT order_id, total", detail: "Pick columns & compute aliases", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "List columns separated by commas", detail: "`SELECT product_name, price FROM products;`" },
      { stepTitle: "Use `AS` for clean aliases", detail: "`SELECT price * 1.1 AS price_with_tax FROM products;`" },
    ],
    practicalExample: {
      title: "Selecting & Calculating Columns",
      language: "sql",
      code: `SELECT
  product_name,
  price,
  price * 0.9 AS discounted_price
FROM products;`,
      explanation: "You can perform arithmetic right inside `SELECT` and name the new column with `AS`.",
    },
    commonMistakes: [
      { mistake: "Putting a trailing comma after the last column before `FROM`.", fix: "Check that there is NO comma right before `FROM`." },
    ],
    practiceExercise: {
      prompt: "Write a query to select `first_name` and `email` from the `users` table.",
      hint: "Use `SELECT ... FROM ...;`",
      solution: "`SELECT first_name, email FROM users;`",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Fix the Syntax Error",
      prompt: "What is wrong with `SELECT name, price, FROM products;`?",
      options: [
        "Extra comma after `price` before `FROM`",
        "`products` must be uppercase",
        "Missing `WHERE` clause",
      ],
      correctIndex: 0,
      revealExplanation: "A trailing comma before `FROM` causes a SQL syntax error.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which keyword renames a column in your query output?",
        options: ["AS", "FROM", "WHERE"],
        correctIndex: 0,
        explanation: "`AS` creates a readable column alias.",
      },
    ],
    keyTakeaways: [
      "`SELECT` chooses columns; `FROM` chooses the table.",
      "Use `AS` to give calculated columns clear names.",
    ],
  },
  {
    id: "sql-5",
    slug: "where-and-order-by",
    subjectId: "sql",
    title: "WHERE and ORDER BY",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "`WHERE` filters rows to keep only the ones that match your rule (like `price > 50`). `ORDER BY` sorts the final result (like highest sales first).",
    whyItMatters:
      "You rarely want every row in a database. `WHERE` + `ORDER BY` lets you zero in on top performers or urgent problems.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Finding all `'Electronics'` orders over `\$200` sorted from newest to oldest.",
    },
    visual: {
      type: "flow",
      title: "Query Pipeline with WHERE & ORDER BY",
      caption: "Filter rows early with WHERE, sort at the end with ORDER BY.",
      items: [
        { label: "FROM orders", detail: "Start with all rows" },
        { label: "WHERE amount > 100", detail: "Keep matching rows", highlight: true },
        { label: "SELECT order_id, amount", detail: "Pick columns" },
        { label: "ORDER BY amount DESC", detail: "Sort largest to smallest", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Text needs single quotes", detail: "`WHERE city = 'Austin'` (numbers do not use quotes)." },
      { stepTitle: "Sort ascending or descending", detail: "`ASC` (default, A-Z / low-high) or `DESC` (Z-A / high-low)." },
    ],
    practicalExample: {
      title: "Filtering & Sorting High-Value Orders",
      language: "sql",
      code: `SELECT order_id, customer_id, total_amount
FROM orders
WHERE status = 'Completed'
ORDER BY total_amount DESC;`,
      explanation: "Shows only completed orders, ranked from highest dollar value down.",
    },
    commonMistakes: [
      { mistake: "Using double quotes `\"Completed\"` for text values in PostgreSQL.", fix: "Always use single quotes `'Completed'` for text strings in SQL." },
    ],
    practiceExercise: {
      prompt: "Write a query to show `name` and `salary` from `employees` where `department = 'Sales'`, sorted by `salary` highest first.",
      hint: "Use `WHERE` and `ORDER BY salary DESC`.",
      solution: "`SELECT name, salary FROM employees WHERE department = 'Sales' ORDER BY salary DESC;`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Sort Direction Check",
      prompt: "If you write `ORDER BY order_date DESC`, which orders appear at the top?",
      options: ["Oldest orders", "Newest (most recent) orders", "Random orders"],
      correctIndex: 1,
      revealExplanation: "`DESC` sorts dates from latest to earliest.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which clause filters rows BEFORE grouping or sorting?",
        options: ["WHERE", "ORDER BY", "LIMIT"],
        correctIndex: 0,
        explanation: "`WHERE` filters individual rows.",
      },
    ],
    keyTakeaways: [
      "Use single quotes `'...'` around text in `WHERE`.",
      "`ORDER BY col DESC` puts the largest or newest values first.",
    ],
  },
  {
    id: "sql-6",
    slug: "and-or-and-not",
    subjectId: "sql",
    title: "AND, OR, and NOT",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "`AND`, `OR`, and `NOT` let you combine multiple conditions inside `WHERE`—just like saying 'Give me customers in Texas OR Florida who are NOT cancelled.'",
    whyItMatters:
      "Real business filters almost always combine 2 or 3 rules at once.",
    realLifeExample: {
      industry: "Marketing",
      scenario:
        "Targeting active subscribers (`status != 'Cancelled'`) in `'US'` or `'Canada'` who spent over `\$100`.",
    },
    visual: {
      type: "comparison",
      title: "Boolean Logic in WHERE",
      caption: "Always wrap OR conditions in parentheses when mixing with AND!",
      items: [
        { label: "AND", detail: "Both conditions must be TRUE." },
        { label: "OR", detail: "At least one condition must be TRUE." },
        { label: "NOT / !=", detail: "Excludes matching rows.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Use parentheses with `AND` + `OR`", detail: "`AND` runs before `OR`, so `WHERE (city = 'NYC' OR city = 'LA') AND spend > 100`." },
      { stepTitle: "Use `IN` as a cleaner `OR`", detail: "`WHERE city IN ('NYC', 'LA', 'Chicago')` is much cleaner than three `OR`s." },
    ],
    practicalExample: {
      title: "Safe Parentheses with AND + OR",
      language: "sql",
      code: `SELECT order_id, region, total
FROM orders
WHERE (region = 'East' OR region = 'West')
  AND status <> 'Cancelled';`,
      explanation: "Parentheses ensure the `status <> 'Cancelled'` check applies to BOTH East and West.",
    },
    commonMistakes: [
      { mistake: "Writing `WHERE region = 'East' OR region = 'West' AND total > 100` without parentheses.", fix: "Without parentheses, East orders under 100 sneak through! Always wrap `OR` in `(...)`." },
    ],
    practiceExercise: {
      prompt: "Rewrite `WHERE country = 'UK' OR country = 'France' OR country = 'Germany'` using the cleaner `IN` operator.",
      hint: "`country IN (...)`",
      solution: "`WHERE country IN ('UK', 'France', 'Germany')`",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "NULL Comparison Trap",
      prompt: "Why does `WHERE email = NULL` return 0 rows even when emails are missing?",
      options: [
        "In SQL you must write `WHERE email IS NULL`",
        "SQL cannot store NULL",
        "You need double equals `==`",
      ],
      correctIndex: 0,
      revealExplanation: "NULL is unknown, so `= NULL` never evaluates to true. Always use `IS NULL` or `IS NOT NULL`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which syntax correctly checks for missing values in SQL?",
        options: ["WHERE phone IS NULL", "WHERE phone = NULL", "WHERE phone == ''"],
        correctIndex: 0,
        explanation: "Always use `IS NULL` / `IS NOT NULL`.",
      },
    ],
    keyTakeaways: [
      "Wrap `OR` clauses in parentheses when combining with `AND`.",
      "Use `IN (...)` for lists and `IS NULL` for missing values.",
    ],
  },
  {
    id: "sql-7",
    slug: "distinct",
    subjectId: "sql",
    title: "DISTINCT",
    level: "Beginner",
    estimatedMinutes: 5,
    simpleIntro:
      "`SELECT DISTINCT` removes duplicate values from your query output—so if 5,000 orders came from 12 countries, `SELECT DISTINCT country` shows just those 12 unique countries.",
    whyItMatters:
      "Analysts use `DISTINCT` daily to see all unique categories, spot typos ('USA' vs 'usa'), and count unique customers (`COUNT(DISTINCT customer_id)`).",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Finding how many unique customers placed an order in November—even if many customers ordered 3 or 4 times.",
    },
    visual: {
      type: "table-transform",
      title: "SELECT vs SELECT DISTINCT",
      caption: "Collapsing repeated values into a unique list.",
      beforeTable: { headers: ["country"], rows: [["USA"], ["Canada"], ["USA"], ["UK"]] },
      afterTable: { headers: ["DISTINCT country"], rows: [["USA"], ["Canada"], ["UK"]] },
    },
    stepByStep: [
      { stepTitle: "List unique values", detail: "`SELECT DISTINCT category FROM products;`" },
      { stepTitle: "Count unique entities", detail: "`SELECT COUNT(DISTINCT customer_id) FROM orders;`" },
    ],
    practicalExample: {
      title: "Unique Buyers vs Total Orders",
      language: "sql",
      code: `SELECT
  COUNT(order_id) AS total_orders,
  COUNT(DISTINCT customer_id) AS unique_customers
FROM orders;`,
      explanation: "Comparing total orders to unique customers immediately shows repeat-buying behaviour.",
    },
    commonMistakes: [
      { mistake: "Using `DISTINCT` as a lazy band-aid to hide a broken `JOIN` that duplicated rows.", fix: "Fix the join condition instead of masking duplicates with `DISTINCT`." },
    ],
    practiceExercise: {
      prompt: "Write a query to count how many unique `city` values exist in the `customers` table.",
      hint: "Combine `COUNT` and `DISTINCT`.",
      solution: "`SELECT COUNT(DISTINCT city) AS unique_cities FROM customers;`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Distinct Count",
      prompt: "If `orders` has 4 rows with `customer_id`: `[10, 10, 20, 10]`, what does `COUNT(DISTINCT customer_id)` return?",
      options: ["4", "2", "10"],
      correctIndex: 1,
      revealExplanation: "There are only 2 unique customers: 10 and 20.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does `SELECT COUNT(DISTINCT user_id) FROM logins;` measure?",
        options: [
          "Number of unique users who logged in",
          "Total number of login events",
          "Average logins per user",
        ],
        correctIndex: 0,
        explanation: "`COUNT(DISTINCT ...)` counts each unique user once.",
      },
    ],
    keyTakeaways: [
      "`SELECT DISTINCT` lists unique values.",
      "`COUNT(DISTINCT id)` counts unique customers, products, or sessions.",
    ],
  },
  {
    id: "sql-8",
    slug: "limit",
    subjectId: "sql",
    title: "LIMIT",
    level: "Beginner",
    estimatedMinutes: 5,
    simpleIntro:
      "`LIMIT` caps how many rows a query returns. Combined with `ORDER BY`, it answers 'Top 5' or 'Bottom 10' questions in one line.",
    whyItMatters:
      "Protects you when exploring huge tables and powers every 'Top 10 Products' leaderboard.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Pulling the Top 5 highest-spending customers this month for a VIP thank-you email.",
    },
    visual: {
      type: "flow",
      title: "Top-N Pattern",
      caption: "Sort first, then slice the top N rows.",
      items: [
        { label: "ORDER BY revenue DESC", detail: "Put highest at the top" },
        { label: "LIMIT 5", detail: "Keep only the top 5 rows", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Always pair `LIMIT` with `ORDER BY` for Top-N", detail: "Without `ORDER BY`, `LIMIT 5` returns an arbitrary 5 rows." },
      { stepTitle: "Note SQL Server syntax", detail: "PostgreSQL/MySQL/SQLite use `LIMIT 5`; SQL Server uses `SELECT TOP 5`." },
    ],
    practicalExample: {
      title: "Top 3 Most Expensive Products",
      language: "sql",
      code: `SELECT product_name, price
FROM products
ORDER BY price DESC
LIMIT 3;`,
      explanation: "`ORDER BY price DESC` puts the priciest items first, and `LIMIT 3` keeps the top three.",
    },
    commonMistakes: [
      { mistake: "Putting `LIMIT` before `ORDER BY`.", fix: "`LIMIT` always goes at the very end of the query." },
    ],
    practiceExercise: {
      prompt: "Write a query to find the 5 most recent orders from `orders` using `order_date`.",
      hint: "Sort `order_date DESC` then `LIMIT 5`.",
      solution: "`SELECT * FROM orders ORDER BY order_date DESC LIMIT 5;`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Order of Clauses",
      prompt: "Where does `LIMIT 10` belong in a standard PostgreSQL query?",
      options: ["Before `FROM`", "Between `SELECT` and `WHERE`", "At the very end, after `ORDER BY`"],
      correctIndex: 2,
      revealExplanation: "`LIMIT` is always the final clause.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "To get the Top 10 highest-paid employees, what must you pair with `LIMIT 10`?",
        options: ["ORDER BY salary DESC", "GROUP BY salary", "DISTINCT"],
        correctIndex: 0,
        explanation: "Sorting descending before limiting ensures you get the top 10.",
      },
    ],
    keyTakeaways: [
      "Use `LIMIT` when previewing large tables.",
      "Pair `ORDER BY ... DESC` + `LIMIT N` for Top-N rankings.",
    ],
  },
  {
    id: "sql-9",
    slug: "aggregate-functions",
    subjectId: "sql",
    title: "Aggregate Functions (SUM, AVG, COUNT, MIN, MAX)",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Aggregate functions take many rows and crunch them down into a single summary number—like Total Revenue (`SUM`), Average Price (`AVG`), or Earliest Order (`MIN`).",
    whyItMatters:
      "Every KPI card on a dashboard starts as an aggregate function.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "Summarising 250,000 daily transactions into total revenue, order count, and average order value.",
    },
    visual: {
      type: "comparison",
      title: "The 5 Core SQL Aggregations",
      caption: "Note: SUM, AVG, MIN, MAX ignore NULL values automatically.",
      items: [
        { label: "COUNT(*)", detail: "Counts all rows (including NULLs)." },
        { label: "COUNT(col)", detail: "Counts non-NULL values in that column." },
        { label: "SUM(col) / AVG(col)", detail: "Total and arithmetic mean.", highlight: true },
        { label: "MIN(col) / MAX(col)", detail: "Smallest/earliest and largest/latest value." },
      ],
    },
    stepByStep: [
      { stepTitle: "Always alias your aggregations", detail: "`SELECT SUM(amount) AS total_revenue FROM orders;`" },
      { stepTitle: "Watch out for integer division", detail: "In PostgreSQL/SQL Server, `5 / 2` gives `2`! Multiply by `1.0` (`5 * 1.0 / 2`) for `2.5`." },
    ],
    practicalExample: {
      title: "Executive Summary in One Query",
      language: "sql",
      code: `SELECT
  COUNT(*) AS total_orders,
  SUM(amount) AS total_revenue,
  ROUND(AVG(amount), 2) AS avg_order_value,
  MIN(order_date) AS first_order,
  MAX(order_date) AS latest_order
FROM orders;`,
      explanation: "Produces a 1-row health summary of the entire `orders` table.",
    },
    commonMistakes: [
      { mistake: "Selecting a non-aggregated column like `customer_id` alongside `SUM(amount)` without `GROUP BY`.", fix: "Any non-aggregated column in `SELECT` must be in `GROUP BY`." },
    ],
    practiceExercise: {
      prompt: "Write a query to find the minimum and maximum `price` in `products`.",
      hint: "Use `MIN(price)` and `MAX(price)`.",
      solution: "`SELECT MIN(price) AS min_price, MAX(price) AS max_price FROM products;`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "COUNT(*) vs COUNT(col)",
      prompt: "A table has 5 rows, and 2 rows have `NULL` in the `discount` column. What does `COUNT(discount)` return?",
      options: ["5", "3", "2"],
      correctIndex: 1,
      revealExplanation: "`COUNT(column)` skips NULLs, so it counts only the 3 non-null rows.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which function returns the total number of rows regardless of NULLs?",
        options: ["COUNT(*)", "SUM(*)", "AVG(*)"],
        correctIndex: 0,
        explanation: "`COUNT(*)` counts every row in the table.",
      },
    ],
    keyTakeaways: [
      "`COUNT(*)`, `SUM`, `AVG`, `MIN`, and `MAX` summarise many rows into one.",
      "Aggregations (except `COUNT(*)`) automatically ignore NULLs.",
    ],
  },
  {
    id: "sql-10",
    slug: "group-by-and-having",
    subjectId: "sql",
    title: "GROUP BY and HAVING",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "`GROUP BY` is SQL's PivotTable! It splits rows into buckets (like one bucket per Category or City) and runs aggregations on each bucket. `HAVING` then filters those buckets after grouping.",
    whyItMatters:
      "You cannot answer 'Sales by Region' or 'Customers with more than 5 orders' without `GROUP BY` and `HAVING`.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Finding only the product categories that generated more than `\$50,000` in total revenue.",
    },
    visual: {
      type: "flow",
      title: "WHERE vs HAVING",
      caption: "WHERE filters raw rows BEFORE grouping; HAVING filters groups AFTER grouping.",
      items: [
        { label: "WHERE status = 'Paid'", detail: "Filter individual rows first" },
        { label: "GROUP BY category", detail: "Bucket rows by category", highlight: true },
        { label: "HAVING SUM(sales) > 50000", detail: "Keep only big categories", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Group by non-aggregated columns", detail: "Every column in `SELECT` that isn't inside `SUM/COUNT/AVG` must appear in `GROUP BY`." },
      { stepTitle: "Use `HAVING` for aggregate conditions", detail: "`WHERE SUM(sales) > 100` is illegal—use `HAVING SUM(sales) > 100`." },
    ],
    practicalExample: {
      title: "High-Volume Categories",
      language: "sql",
      code: `SELECT
  category,
  COUNT(*) AS num_orders,
  SUM(amount) AS total_sales
FROM orders
WHERE order_year = 2026
GROUP BY category
HAVING SUM(amount) > 10000
ORDER BY total_sales DESC;`,
      explanation: "Filters 2026 orders first, groups by category, then keeps categories over \$10,000.",
    },
    commonMistakes: [
      { mistake: "Putting `SUM(amount) > 10000` inside `WHERE`.", fix: "Aggregate filters always belong in `HAVING`." },
    ],
    practiceExercise: {
      prompt: "Write a query to find `customer_id`s who placed at least `3` orders in `orders`.",
      hint: "Group by `customer_id` and use `HAVING COUNT(*) >= 3`.",
      solution: "`SELECT customer_id, COUNT(*) AS order_count FROM orders GROUP BY customer_id HAVING COUNT(*) >= 3;`",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "WHERE vs HAVING",
      prompt: "Why does `SELECT city, COUNT(*) FROM users WHERE COUNT(*) > 5 GROUP BY city;` fail?",
      options: [
        "`COUNT(*) > 5` must be in `HAVING`, not `WHERE`",
        "`GROUP BY` should be before `FROM`",
        "`city` cannot be selected",
      ],
      correctIndex: 0,
      revealExplanation: "`WHERE` cannot evaluate aggregate functions like `COUNT(*)`; use `HAVING` after `GROUP BY`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is the key difference between `WHERE` and `HAVING`?",
        options: [
          "`WHERE` filters rows before grouping; `HAVING` filters groups after `GROUP BY`",
          "They are identical",
          "`HAVING` only works with text columns",
        ],
        correctIndex: 0,
        explanation: "`WHERE` runs before `GROUP BY`, `HAVING` runs after `GROUP BY`.",
      },
    ],
    keyTakeaways: [
      "`GROUP BY` creates summary buckets just like a PivotTable.",
      "Filter raw rows with `WHERE` and aggregated groups with `HAVING`.",
    ],
  },
  {
    id: "sql-11",
    slug: "case-statements",
    subjectId: "sql",
    title: "CASE Statements",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "`CASE WHEN` is SQL's `IF / ELSE` statement. It lets you create custom labels or buckets right inside a query—like grouping order amounts into `'Small'`, `'Medium'`, and `'Large'`.",
    whyItMatters:
      "Analysts use `CASE` constantly to build customer tiers, clean inconsistent labels, and calculate conditional metrics.",
    realLifeExample: {
      industry: "Marketing",
      scenario:
        "Segmenting customers into `'VIP'` (`spend >= 1000`), `'Regular'` (`spend >= 200`), and `'Low'` (`< 200`), then counting how many fall into each tier.",
    },
    visual: {
      type: "flow",
      title: "How CASE Evaluates Top-to-Bottom",
      caption: "SQL stops at the FIRST condition that is true.",
      items: [
        { label: "WHEN amount >= 500 THEN 'Large'", detail: "Checked first" },
        { label: "WHEN amount >= 100 THEN 'Medium'", detail: "Checked if < 500" },
        { label: "ELSE 'Small' END", detail: "Fallback for everything else", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Always end with `END`", detail: "Every `CASE` block must close with `END AS column_name`." },
      { stepTitle: "Conditional aggregation", detail: "`SUM(CASE WHEN status='Returned' THEN 1 ELSE 0 END)` counts returns in one pass!" },
    ],
    practicalExample: {
      title: "Bucketising Orders with CASE",
      language: "sql",
      code: `SELECT
  CASE
    WHEN amount >= 500 THEN 'Large'
    WHEN amount >= 100 THEN 'Medium'
    ELSE 'Small'
  END AS order_tier,
  COUNT(*) AS order_count
FROM orders
GROUP BY 1;`,
      explanation: "Creates dynamic segments and counts orders in each bucket.",
    },
    commonMistakes: [
      { mistake: "Forgetting `END` at the end of the `CASE` block.", fix: "Always write `END AS alias`." },
    ],
    practiceExercise: {
      prompt: "Write a `CASE` expression that labels `score >= 60` as `'Pass'` and everything else as `'Fail'`.",
      hint: "`CASE WHEN score >= 60 THEN 'Pass' ELSE 'Fail' END`",
      solution: "`CASE WHEN score >= 60 THEN 'Pass' ELSE 'Fail' END AS result`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "First Match Wins",
      prompt: "If `amount = 600`, what does `CASE WHEN amount >= 100 THEN 'Medium' WHEN amount >= 500 THEN 'Large' END` return?",
      options: ["Large", "Medium", "NULL"],
      correctIndex: 1,
      revealExplanation: "SQL stops at the FIRST true branch (`>= 100`), so put largest thresholds first!",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which keyword closes a SQL `CASE` expression?",
        options: ["END", "STOP", "DONE"],
        correctIndex: 0,
        explanation: "Every `CASE` statement ends with `END`.",
      },
    ],
    keyTakeaways: [
      "`CASE WHEN ... THEN ... ELSE ... END` brings IF-ELSE logic to SQL.",
      "Order thresholds from highest to lowest because the first match wins.",
    ],
  },
  {
    id: "sql-12",
    slug: "joins-inner-left-right-full",
    subjectId: "sql",
    title: "Joins: INNER, LEFT, RIGHT & FULL",
    level: "Intermediate",
    estimatedMinutes: 10,
    simpleIntro:
      "Because company data is split across tables (`orders`, `customers`, `products`), `JOIN` lets you stitch them back together side-by-side using a matching key like `customer_id`.",
    whyItMatters:
      "Joins are essential for almost every real-world SQL query. Knowing `INNER` vs `LEFT` prevents accidentally dropping customers who haven't ordered yet.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Using `LEFT JOIN` from `customers` to `orders` finds all customers—including those with `0` orders (`order_id IS NULL`) so Marketing can send them a welcome coupon.",
    },
    visual: {
      type: "comparison",
      title: "The 4 SQL Join Types",
      caption: "95% of analyst work uses INNER JOIN and LEFT JOIN.",
      items: [
        { label: "INNER JOIN", detail: "Returns ONLY rows that match in BOTH tables." },
        { label: "LEFT JOIN", detail: "Keeps ALL rows from the left table + matches from right (NULL if no match).", highlight: true },
        { label: "RIGHT JOIN", detail: "Keeps ALL rows from the right table + matches from left." },
        { label: "FULL OUTER JOIN", detail: "Keeps ALL rows from both tables." },
      ],
    },
    stepByStep: [
      { stepTitle: "Start with `FROM` table A", detail: "Give short table aliases like `FROM orders o JOIN customers c`." },
      { stepTitle: "Specify the join key in `ON`", detail: "`ON o.customer_id = c.customer_id`." },
      { stepTitle: "Use `LEFT JOIN` when you cannot afford to lose rows", detail: "For example, keeping all products even if some had zero sales." },
    ],
    practicalExample: {
      title: "Finding Customers Who Never Ordered (`LEFT JOIN`)",
      language: "sql",
      code: `SELECT c.customer_id, c.customer_name
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;`,
      explanation: "Because `LEFT JOIN` keeps every customer, anyone without an order has `o.order_id IS NULL`.",
    },
    commonMistakes: [
      { mistake: "Putting a filter on the right table in `WHERE` after a `LEFT JOIN` (turning it into an `INNER JOIN`!).", fix: "Put right-table conditions inside the `ON` clause when using `LEFT JOIN`." },
    ],
    practiceExercise: {
      prompt: "You want a list of ALL products and their total quantity sold—including products with `0` sales. Should you use `INNER JOIN` or `LEFT JOIN` from `products` to `order_items`?",
      hint: "`INNER JOIN` drops products with zero sales.",
      solution: "`LEFT JOIN` from `products` to `order_items`, so unsold products stay in the result with `0` / `NULL`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Row Count Prediction",
      prompt: "Table A has 3 rows (`IDs: 1, 2, 3`). Table B has 2 rows (`IDs: 2, 3`). How many rows does `A INNER JOIN B` return?",
      options: ["5", "3", "2"],
      correctIndex: 2,
      revealExplanation: "Only IDs `2` and `3` exist in both tables, so `INNER JOIN` returns 2 rows.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which join keeps ALL rows from the first (left) table even if there is no match in the second table?",
        options: ["LEFT JOIN", "INNER JOIN", "CROSS JOIN"],
        correctIndex: 0,
        explanation: "`LEFT JOIN` preserves every row from the left table.",
      },
    ],
    keyTakeaways: [
      "`INNER JOIN` = matching rows only; `LEFT JOIN` = all left rows + matches.",
      "Always verify row counts after a join to catch accidental row multiplication.",
    ],
  },
  {
    id: "sql-13",
    slug: "subqueries",
    subjectId: "sql",
    title: "Subqueries",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "A subquery is simply a SQL query nested inside another SQL query—like answering 'Which products cost more than the average product price?' in one step.",
    whyItMatters:
      "Subqueries let you use a calculated number (like the overall average) inside a `WHERE` filter or as a temporary table.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Finding all orders whose total is higher than the store's average order value.",
    },
    visual: {
      type: "flow",
      title: "Inside-Out Execution",
      caption: "SQL runs the inner subquery first, then plugs its result into the outer query.",
      items: [
        { label: "Inner Query", detail: "SELECT AVG(amount) FROM orders -> returns $42.50" },
        { label: "Outer Query", detail: "SELECT * FROM orders WHERE amount > 42.50", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Wrap the inner query in parentheses `(...)`", detail: "Test the inner query by itself first!" },
      { stepTitle: "Use `IN` when the subquery returns a list", detail: "`WHERE customer_id IN (SELECT customer_id FROM vip_list)`." },
    ],
    practicalExample: {
      title: "Orders Above Average Value",
      language: "sql",
      code: `SELECT order_id, amount
FROM orders
WHERE amount > (SELECT AVG(amount) FROM orders);`,
      explanation: "The subquery computes the average dynamically every time the query runs.",
    },
    commonMistakes: [
      { mistake: "Using `=` when a subquery returns multiple rows.", fix: "Use `IN` for multi-row subqueries, and `=` only when the subquery returns a single value." },
    ],
    practiceExercise: {
      prompt: "Write a query to find products whose `price` is equal to the maximum price in `products`.",
      hint: "Use `WHERE price = (SELECT MAX(price) FROM products)`.",
      solution: "`SELECT product_name, price FROM products WHERE price = (SELECT MAX(price) FROM products);`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Single vs Multi-Row Subquery",
      prompt: "If a subquery returns 50 customer IDs, which operator should you use in `WHERE customer_id ... (subquery)`?",
      options: ["=", "IN", "LIKE"],
      correctIndex: 1,
      revealExplanation: "`IN` checks whether a value matches any item in a list.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which part of a nested query executes first?",
        options: ["The inner subquery", "The outer query", "ORDER BY"],
        correctIndex: 0,
        explanation: "The inner subquery resolves first so the outer query can use its result.",
      },
    ],
    keyTakeaways: [
      "Subqueries nest one query inside another using `(...)`.",
      "Use `=` for single-value subqueries and `IN` for lists.",
    ],
  },
  {
    id: "sql-14",
    slug: "ctes",
    subjectId: "sql",
    title: "CTEs (Common Table Expressions)",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "A CTE (`WITH ... AS (...)`) lets you give a temporary name to a query step, turning messy nested subqueries into clean, readable, step-by-step building blocks.",
    whyItMatters:
      "Senior analysts strongly prefer CTEs over deeply nested subqueries because anyone on the team can read them from top to bottom like a recipe.",
    realLifeExample: {
      industry: "SaaS",
      scenario:
        "Step 1 CTE calculates total spend per customer; Step 2 selects the average spend across all customers.",
    },
    visual: {
      type: "flow",
      title: "Step-by-Step CTE Pipeline",
      caption: "CTEs read cleanly from top to bottom.",
      items: [
        { label: "WITH customer_totals AS (...)", detail: "Step 1: Summarise spend per customer" },
        { label: "SELECT AVG(total_spend) FROM customer_totals", detail: "Step 2: Query the CTE like a normal table", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Start with `WITH cte_name AS (`", detail: "Define your intermediate table." },
      { stepTitle: "Chain multiple CTEs with commas", detail: "Separate CTEs with `,`—do not repeat `WITH`!" },
    ],
    practicalExample: {
      title: "Average Customer Lifetime Spend with a CTE",
      language: "sql",
      code: `WITH customer_totals AS (
  SELECT customer_id, SUM(amount) AS total_spend
  FROM orders
  GROUP BY customer_id
)
SELECT ROUND(AVG(total_spend), 2) AS avg_customer_ltv
FROM customer_totals;`,
      explanation: "First we sum per customer, then we average those customer totals.",
    },
    commonMistakes: [
      { mistake: "Writing `WITH` twice when chaining two CTEs.", fix: "Use `WITH cte1 AS (...), cte2 AS (...)` with a comma between them." },
    ],
    practiceExercise: {
      prompt: "Why are CTEs preferred over nested subqueries in team environments?",
      hint: "Think about readability and debugging.",
      solution: "CTEs break complex logic into named, top-to-bottom steps that are much easier to read, test, and maintain.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Chained CTE Syntax",
      prompt: "What is wrong with `WITH a AS (... ) WITH b AS (... ) SELECT * FROM b;`?",
      options: [
        "The second `WITH` should be replaced by a comma `,`",
        "CTEs cannot be named `a` and `b`",
        "You must use `JOIN`",
      ],
      correctIndex: 0,
      revealExplanation: "Only the first CTE uses `WITH`; subsequent CTEs are separated by commas.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which keyword starts a Common Table Expression (CTE)?",
        options: ["WITH", "CREATE", "DECLARE"],
        correctIndex: 0,
        explanation: "CTEs begin with `WITH cte_name AS (...)`.",
      },
    ],
    keyTakeaways: [
      "CTEs (`WITH ... AS`) make multi-step SQL clean and readable.",
      "Chain multiple CTEs with commas.",
    ],
  },
  {
    id: "sql-15",
    slug: "window-functions",
    subjectId: "sql",
    title: "Window Functions Overview",
    level: "Advanced",
    estimatedMinutes: 9,
    simpleIntro:
      "`GROUP BY` collapses rows into one summary row per group. Window functions (`OVER (...)`) calculate aggregations—like category totals or running sums—WHILE keeping every individual row intact!",
    whyItMatters:
      "Window functions unlock rankings, running totals, and '% of category' calculations that are awkward or impossible with `GROUP BY` alone.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Showing each store's sales next to its region's total sales so you can calculate `% of Region Sales` on every single row.",
    },
    visual: {
      type: "comparison",
      title: "GROUP BY vs Window Function (OVER)",
      caption: "GROUP BY shrinks rows; Window functions preserve every row.",
      items: [
        { label: "GROUP BY region", detail: "100 store rows collapse into 4 region rows." },
        { label: "SUM(sales) OVER (PARTITION BY region)", detail: "All 100 store rows stay visible, with Region Total appended!", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Spot the `OVER()` keyword", detail: "Any function followed by `OVER(...)` is a window function." },
      { stepTitle: "`PARTITION BY` = group without collapsing", detail: "`PARTITION BY department` resets the calculation for each department." },
      { stepTitle: "`ORDER BY` inside `OVER`", detail: "Creates running totals or sequence order." },
    ],
    practicalExample: {
      title: "Store Share of Regional Sales",
      language: "sql",
      code: `SELECT
  store_name,
  region,
  sales,
  SUM(sales) OVER (PARTITION BY region) AS region_total,
  ROUND(100.0 * sales / SUM(sales) OVER (PARTITION BY region), 1) AS pct_of_region
FROM store_sales;`,
      explanation: "Each store row keeps its own `sales` while seeing its full `region_total`.",
    },
    commonMistakes: [
      { mistake: "Trying to filter a window function directly in `WHERE`.", fix: "Wrap the window query in a CTE, then filter in the outer `WHERE`." },
    ],
    practiceExercise: {
      prompt: "What does `SUM(sales) OVER (ORDER BY order_date)` compute?",
      hint: "When `ORDER BY` is inside `OVER` without `PARTITION BY`, it accumulates row by row.",
      solution: "A cumulative running total of sales over time!",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Window Function Clue",
      prompt: "Which keyword tells SQL a function is a Window Function rather than a standard GROUP BY aggregate?",
      options: ["OVER (...)", "HAVING", "DISTINCT"],
      correctIndex: 0,
      revealExplanation: "`OVER (...)` defines the window frame for the calculation.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "How does `PARTITION BY` differ from `GROUP BY`?",
        options: [
          "`PARTITION BY` groups calculations without collapsing individual rows",
          "`PARTITION BY` deletes duplicate rows",
          "They are identical",
        ],
        correctIndex: 0,
        explanation: "Window functions preserve row-level detail.",
      },
    ],
    keyTakeaways: [
      "Window functions use `OVER (PARTITION BY ... ORDER BY ...)`.",
      "They keep every row while adding group or running calculations.",
    ],
  },
  {
    id: "sql-16",
    slug: "row-number-rank-dense-rank",
    subjectId: "sql",
    title: "ROW_NUMBER, RANK & DENSE_RANK",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "These three window functions assign rankings (1, 2, 3...) to rows—for example, finding the Top 3 best-selling products inside every category. They only differ in how they handle ties!",
    whyItMatters:
      "Top-N per group (e.g., 'latest order per customer' or 'top 3 products per region') is one of the most common SQL interview and job tasks.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Using `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC)` to grab each customer's single most recent order.",
    },
    visual: {
      type: "table-transform",
      title: "How Ties Are Ranked (Scores: 100, 100, 90)",
      caption: "Notice what happens to the score 90 after a tie for 1st.",
      afterTable: {
        headers: ["Score", "ROW_NUMBER", "RANK", "DENSE_RANK"],
        rows: [
          ["100", "1", "1", "1"],
          ["100", "2", "1", "1"],
          ["90", "3", "3 (skips 2!)", "2 (no gap)"],
        ],
      },
    },
    stepByStep: [
      { stepTitle: "`ROW_NUMBER()`", detail: "Always unique (1, 2, 3), even on ties." },
      { stepTitle: "`RANK()`", detail: "Gives ties the same rank and skips the next number (1, 1, 3)." },
      { stepTitle: "`DENSE_RANK()`", detail: "Gives ties the same rank with NO gaps (1, 1, 2)." },
    ],
    practicalExample: {
      title: "Top 2 Products per Category",
      language: "sql",
      code: `WITH ranked AS (
  SELECT
    category, product_name, revenue,
    DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS rnk
  FROM product_sales
)
SELECT * FROM ranked WHERE rnk <= 2;`,
      explanation: "Wrapping in a CTE lets us filter `WHERE rnk <= 2` cleanly.",
    },
    commonMistakes: [
      { mistake: "Using `ROW_NUMBER()` without `ORDER BY` inside `OVER()`.", fix: "Ranking functions always require `ORDER BY` inside `OVER(...)`." },
    ],
    practiceExercise: {
      prompt: "If two salespeople tie for #1 with \$50,000, what rank does the next person (\$45,000) get under `DENSE_RANK()`?",
      hint: "DENSE_RANK leaves no gaps.",
      solution: "Rank `2`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Tie-Breaker Pick",
      prompt: "Which function guarantees a unique sequential number (1, 2, 3...) for every row, ideal for deduplicating?",
      options: ["ROW_NUMBER()", "RANK()", "DENSE_RANK()"],
      correctIndex: 0,
      revealExplanation: "`ROW_NUMBER()` never produces duplicate rank numbers.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "For values `[50, 50, 40]`, what does `RANK()` assign?",
        options: ["1, 1, 3", "1, 1, 2", "1, 2, 3"],
        correctIndex: 0,
        explanation: "`RANK()` leaves a gap after ties (`1, 1, 3`).",
      },
    ],
    keyTakeaways: [
      "`ROW_NUMBER` = unique 1,2,3; `RANK` = 1,1,3; `DENSE_RANK` = 1,1,2.",
      "Wrap in a CTE to filter `WHERE rnk <= N`.",
    ],
  },
  {
    id: "sql-17",
    slug: "lag-and-lead",
    subjectId: "sql",
    title: "LAG and LEAD",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "`LAG` looks backward at the previous row's value, and `LEAD` looks forward at the next row's value—without needing any complicated self-joins!",
    whyItMatters:
      "Month-over-Month (MoM) growth and time-between-orders are effortless with `LAG`.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "Comparing each month's revenue against the previous month's revenue (`LAG(revenue)`) to compute MoM % growth.",
    },
    visual: {
      type: "table-transform",
      title: "Month-over-Month Comparison with LAG",
      caption: "LAG(revenue, 1) pulls the prior row's revenue onto the current row.",
      afterTable: {
        headers: ["Month", "Revenue", "Prev_Month (LAG)", "MoM Change"],
        rows: [
          ["Jan", "1000", "NULL", "NULL"],
          ["Feb", "1200", "1000", "+200"],
          ["Mar", "1150", "1200", "-50"],
        ],
      },
    },
    stepByStep: [
      { stepTitle: "Sort chronologically inside `OVER`", detail: "`LAG(revenue) OVER (ORDER BY month_date)`." },
      { stepTitle: "Use `PARTITION BY` for per-customer timelines", detail: "`LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date)`." },
    ],
    practicalExample: {
      title: "Month-over-Month Growth %",
      language: "sql",
      code: `SELECT
  month_date,
  revenue,
  LAG(revenue) OVER (ORDER BY month_date) AS prev_revenue,
  ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month_date))
    / NULLIF(LAG(revenue) OVER (ORDER BY month_date), 0), 1) AS mom_pct
FROM monthly_sales;`,
      explanation: "`NULLIF(..., 0)` prevents division-by-zero errors.",
    },
    commonMistakes: [
      { mistake: "Forgetting `PARTITION BY customer_id` when calculating days between a customer's orders.", fix: "Without `PARTITION BY`, Customer B's first order gets compared to Customer A's last order!" },
    ],
    practiceExercise: {
      prompt: "Which function looks at the NEXT row's value: `LAG` or `LEAD`?",
      hint: "Think of looking ahead.",
      solution: "`LEAD()` looks forward to the next row.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "First Row Output",
      prompt: "For the very first row in a sorted partition, what does `LAG(revenue)` return by default?",
      options: ["0", "NULL", "The last row's value"],
      correctIndex: 1,
      revealExplanation: "Since there is no previous row, `LAG` returns `NULL` (unless you pass a default 3rd argument like `LAG(revenue, 1, 0)`).",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is the primary use of `LAG()` in analytics?",
        options: [
          "Comparing the current row to a previous row (e.g., MoM growth)",
          "Deleting old rows",
          "Joining two databases",
        ],
        correctIndex: 0,
        explanation: "`LAG()` accesses prior rows for period-over-period comparisons.",
      },
    ],
    keyTakeaways: [
      "`LAG` looks backward; `LEAD` looks forward.",
      "Always include `ORDER BY` inside `OVER()`, and `PARTITION BY` when comparing per entity.",
    ],
  },
  {
    id: "sql-18",
    slug: "query-optimisation",
    subjectId: "sql",
    title: "SQL Query Optimisation",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "Query optimisation means writing SQL so the database finds your answer in milliseconds instead of minutes—saving server costs and keeping Power BI refreshes fast.",
    whyItMatters:
      "On tables with 100 million rows, a poorly written query can time out or slow down the entire company's database.",
    realLifeExample: {
      industry: "FinTech",
      scenario:
        "Replacing `WHERE YEAR(created_at) = 2026` with a date range (`created_at >= '2026-01-01'`) allowed the database to use its date index, cutting query time from 42 seconds to 0.3 seconds.",
    },
    visual: {
      type: "comparison",
      title: "Slow vs Fast SQL Habits",
      caption: "Small syntax choices make huge speed differences.",
      items: [
        { label: "Avoid `SELECT *` in production", detail: "Select only the 4 columns you actually need.", highlight: true },
        { label: "Filter early with `WHERE`", detail: "Shrink rows BEFORE joining or grouping." },
        { label: "Keep indexed columns unwrapped", detail: "Use `date >= '2026-01-01'` instead of `YEAR(date) = 2026`.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Drop unused columns", detail: "Never pull 50 columns into Power BI if you only chart 5." },
      { stepTitle: "Use `EXISTS` or `JOIN` cleanly", detail: "Avoid `DISTINCT` as a fix for bad joins." },
      { stepTitle: "Check `EXPLAIN`", detail: "Prefix your query with `EXPLAIN` to see if it scans the whole table or uses an index." },
    ],
    practicalExample: {
      title: "Index-Friendly Date Filtering",
      language: "sql",
      code: `-- Slow (hides index):
WHERE YEAR(order_date) = 2026

-- Fast (uses index):
WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'`,
      explanation: "Wrapping a column in a function (`YEAR()`) forces a full table scan.",
    },
    commonMistakes: [
      { mistake: "Using `LIKE '%keyword%'` with a leading `%` on huge text columns.", fix: "Leading wildcards prevent index usage; use exact matches or full-text search where possible." },
    ],
    practiceExercise: {
      prompt: "Why is `SELECT order_id, total` faster than `SELECT *` on a 30-column table?",
      hint: "Think about disk I/O and network transfer.",
      solution: "It reads and transfers far less data across the network and memory.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Spot the Index Killer",
      prompt: "Which `WHERE` clause prevents the database from using an index on `order_date`?",
      options: [
        "WHERE order_date >= '2026-01-01'",
        "WHERE MONTH(order_date) = 6",
        "WHERE order_date BETWEEN '2026-06-01' AND '2026-06-30'",
      ],
      correctIndex: 1,
      revealExplanation: "Wrapping `order_date` in `MONTH()` disables standard index lookups.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which command shows how the database plans to execute your SQL query?",
        options: ["EXPLAIN", "LIMIT", "DISTINCT"],
        correctIndex: 0,
        explanation: "`EXPLAIN` reveals the query execution plan (table scans vs index scans).",
      },
    ],
    keyTakeaways: [
      "Avoid `SELECT *` in production reports.",
      "Filter early and keep indexed columns unwrapped in `WHERE`.",
    ],
  },
  {
    id: "sql-19",
    slug: "real-world-sql-problems",
    subjectId: "sql",
    title: "Real-World SQL Problems",
    level: "Advanced",
    estimatedMinutes: 10,
    simpleIntro:
      "Real business questions rarely use textbook phrasing. They sound like: 'Who are our repeat customers?' or 'Which products dropped in sales this month?' Solving them combines CTEs, Joins, and Window Functions.",
    whyItMatters:
      "Practising multi-step business problems prepares you for both technical interviews and day-one analyst work.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Calculating Monthly Repeat Purchase Rate: what % of buyers in a month had ordered at least once before?",
    },
    visual: {
      type: "flow",
      title: "Solving Complex SQL Step-by-Step",
      caption: "Break any big question into 3 small CTEs.",
      items: [
        { label: "CTE 1: Clean & Filter", detail: "Remove cancelled orders" },
        { label: "CTE 2: Flag / Rank", detail: "Use ROW_NUMBER or LAG" },
        { label: "Final SELECT", detail: "Aggregate into the final KPI", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Step 1: Identify the tables & grain", detail: "Check `orders` and `customers`." },
      { stepTitle: "Step 2: Number each customer's orders", detail: "Use `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date)`." },
      { stepTitle: "Step 3: Classify & aggregate", detail: "Order #1 = New; Order #2+ = Repeat." },
    ],
    practicalExample: {
      title: "New vs Repeat Buyers Query",
      language: "sql",
      code: `WITH numbered_orders AS (
  SELECT
    customer_id,
    order_id,
    ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date) AS order_seq
  FROM orders
  WHERE status = 'Completed'
)
SELECT
  CASE WHEN order_seq = 1 THEN 'New' ELSE 'Repeat' END AS buyer_type,
  COUNT(*) AS orders_count
FROM numbered_orders
GROUP BY 1;`,
      explanation: "Combines filtering, `ROW_NUMBER()`, `CASE`, and `GROUP BY` cleanly.",
    },
    commonMistakes: [
      { mistake: "Trying to write a 40-line query in one shot without testing intermediate CTEs.", fix: "Run `SELECT * FROM cte1 LIMIT 10` at each step to verify your logic." },
    ],
    practiceExercise: {
      prompt: "In the query above, what does `order_seq = 1` identify?",
      hint: "Sorted by `order_date` ascending.",
      solution: "Each customer's very first completed order ('New' buyer).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Best Approach",
      prompt: "When facing a multi-step SQL problem, what is the cleanest way to structure your solution?",
      options: [
        "Break it into named CTEs (`WITH step1 AS ..., step2 AS ...`)",
        "Nest 5 subqueries inside `WHERE`",
        "Export to CSV and do it manually",
      ],
      correctIndex: 0,
      revealExplanation: "CTEs make complex multi-step queries modular and easy to debug.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why is `WHERE status = 'Completed'` placed inside the first CTE?",
        options: [
          "So cancelled orders do not get counted as a customer's 'first order'",
          "Because `CASE` only works after `WHERE`",
          "To sort the table",
        ],
        correctIndex: 0,
        explanation: "Filtering cancelled orders first ensures only real purchases are sequenced.",
      },
    ],
    keyTakeaways: [
      "Decompose real-world SQL problems into small, testable CTEs.",
      "Combine `ROW_NUMBER`, `CASE`, `LEFT JOIN`, and `GROUP BY` confidently.",
    ],
  },
];
