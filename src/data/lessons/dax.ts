import { Lesson } from "@/utils/types";

export const DAX_LESSONS: Lesson[] = [
  {
    id: "dax-1",
    slug: "what-is-dax",
    subjectId: "dax",
    title: "What is DAX?",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "**DAX** (Data Analysis Expressions) is the formula language used inside Microsoft Power BI (and Excel Power Pivot). It looks similar to Excel formulas, but instead of referencing cells like `A2:A100`, DAX works on **entire tables and columns** dynamically.",
    whyItMatters:
      "Drag-and-drop fields only give you basic sums and counts. DAX unlocks Year-over-Year growth, Profit Margin %, Running Totals, and custom business KPIs.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Writing `Total Revenue = SUM(Fact_Sales[Net_Amount])` once, then dropping it into 6 different charts that automatically slice by Year, Region, or Category.",
    },
    visual: {
      type: "comparison",
      title: "Excel Formulas vs DAX",
      caption: "DAX replaces cell coordinates (`B2:B50`) with `Table[Column]` names.",
      items: [
        { label: "Excel", detail: "`=SUM(C2:C100)` — operates on fixed cell ranges." },
        { label: "DAX", detail: "`Total Sales = SUM(Sales[Amount])` — operates on columns & reacts to slicers!", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Always include the Table name", detail: "`Sales[Amount]` (TableName[ColumnName])." },
      { stepTitle: "Create a dedicated `_Measures` table", detail: "Keep all your DAX measures organised in one clean folder at the top of the Data pane." },
    ],
    practicalExample: {
      title: "Your First 3 Core DAX Measures",
      language: "dax",
      code: `Total Revenue = SUM ( Fact_Sales[Revenue] )
Total Orders  = DISTINCTCOUNT ( Fact_Sales[Order_ID] )
Avg Order Val = DIVIDE ( [Total Revenue], [Total Orders] )`,
      explanation: "Notice how `[Avg Order Val]` reuses `[Total Revenue]` and `[Total Orders]`—measures can reference other measures!",
    },
    commonMistakes: [
      { mistake: "Writing `SUM([Revenue])` without the table name.", fix: "Columns always require `Table[Column]`; Measures are written as `[Measure Name]`." },
    ],
    practiceExercise: {
      prompt: "In DAX, how do you distinguish a **Column** from a **Measure** when reading a formula?",
      hint: "Look for the table name prefix.",
      solution: "Columns include the table name (`Sales[Amount]`), while Measures are written in brackets alone (`[Total Sales]`).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "DAX Syntax Check",
      prompt: "Which of these is valid DAX syntax for a Measure?",
      options: [
        "Total Qty = SUM(Sales[Quantity])",
        "Total Qty = SUM(C2:C500)",
        "Total Qty = SELECT SUM(Quantity)",
      ],
      correctIndex: 0,
      revealExplanation: "DAX references `Table[Column]`, never cell coordinates like `C2:C500`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does DAX stand for?",
        options: [
          "Data Analysis Expressions",
          "Database Access XML",
          "Dynamic Array Execution",
        ],
        correctIndex: 0,
        explanation: "DAX stands for Data Analysis Expressions.",
      },
    ],
    keyTakeaways: [
      "DAX works on `Table[Column]` references, not cell coordinates.",
      "Measures can call other measures (`[Total Revenue] / [Total Orders]`).",
    ],
  },
  {
    id: "dax-2",
    slug: "calculated-columns-vs-measures",
    subjectId: "dax",
    title: "Calculated Columns vs Measures",
    level: "Intermediate",
    estimatedMinutes: 9,
    simpleIntro:
      "A **Calculated Column** adds a physical new column to your table, computed row-by-row when data refreshes and stored in RAM. A **Measure** stores NO rows—it computes dynamically at the exact moment a user clicks a slicer.",
    whyItMatters:
      "This is the #1 DAX interview question and the #1 performance rule: using Calculated Columns for ratios (like Profit Margin %) gives WRONG totals in visuals!",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "If you put `Margin % = Profit / Sales` in a Calculated Column and average it in a card, small \$10 orders get equal weight to \$10,000 orders! A **Measure** `DIVIDE([Total Profit], [Total Sales])` always gives the exact weighted margin.",
    },
    visual: {
      type: "comparison",
      title: "When to Use Which?",
      caption: "Use Calculated Columns for Slicers/Axes; use Measures for KPIs & Ratios.",
      items: [
        { label: "Calculated Column", detail: "Evaluates row-by-row on refresh. Uses RAM. Use for categories/tiers (e.g., 'High/Low')." },
        { label: "Measure", detail: "Evaluates dynamically on Filter Context. Zero RAM storage. Use for all Sums, Counts, and % Ratios!", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Need to put it on a Slicer or Chart Axis?", detail: "Use Power Query (best) or a Calculated Column." },
      { stepTitle: "Need to put it in Chart Values or KPI Card?", detail: "ALWAYS use a Measure!" },
    ],
    practicalExample: {
      title: "Right vs Wrong Margin Calculation",
      language: "dax",
      code: `-- WRONG (Calculated Column averaged in a card -> unweighted!)
Sales[Margin_Col] = Sales[Profit] / Sales[Revenue]

-- RIGHT (Measure -> always accurate at any filter level!)
Profit Margin % = DIVIDE ( SUM(Sales[Profit]), SUM(Sales[Revenue]) )`,
      explanation: "Measures re-evaluate `Total Profit / Total Revenue` for whatever slice is selected.",
    },
    commonMistakes: [
      { mistake: "Creating dozens of Calculated Columns in Fact tables instead of Measures.", fix: "Keep Fact tables lean; write Measures for all aggregations and ratios." },
    ],
    practiceExercise: {
      prompt: "You want to group orders into `'Small'` and `'Large'` to use as a Slicer. Should you create a Calculated Column (or Power Query column) or a Measure?",
      hint: "Measures cannot be placed on Slicers.",
      solution: "A **Calculated Column** (or even better, a Power Query Conditional Column) because Slicers require physical column values.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Column or Measure?",
      prompt: "You want to display `Year-over-Year Revenue Growth %` in a KPI Card. Which should you create?",
      options: ["Measure", "Calculated Column", "Text Box"],
      correctIndex: 0,
      revealExplanation: "Ratios and dynamic aggregations must be Measures.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why do Measures NOT consume extra RAM storage in your `.pbix` file?",
        options: [
          "They are calculated on-the-fly based on the current visual's filter context",
          "They are stored in Excel",
          "They only compute once per year",
        ],
        correctIndex: 0,
        explanation: "Measures compute dynamically at query time rather than storing row-by-row values.",
      },
    ],
    keyTakeaways: [
      "Calculated Columns = row-by-row (use for Slicers/Axes).",
      "Measures = dynamic aggregations & ratios (use for Values & KPIs).",
    ],
  },
  {
    id: "dax-3",
    slug: "row-context",
    subjectId: "dax",
    title: "Row Context",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "**Row Context** simply means 'knowing which single row I am currently looking at'. Calculated Columns automatically have Row Context, and iterator functions ending in **X** (like `SUMX`) create Row Context inside a Measure!",
    whyItMatters:
      "Without understanding Row Context, people write `SUM(Sales[Qty] * Sales[Price])`—which fails in DAX because `SUM` only accepts a single column, not a multiplication!",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "`Fact_Sales` has `Quantity` and `Unit_Price`, but no `Line_Total` column. `SUMX(Fact_Sales, Fact_Sales[Quantity] * Fact_Sales[Unit_Price])` multiplies row-by-row and then sums the results—without adding a heavy Calculated Column!",
    },
    visual: {
      type: "flow",
      title: "How `SUMX` Iterates Row by Row",
      caption: "X-functions (`SUMX`, `AVERAGEX`) loop through a table row by row.",
      items: [
        { label: "Row 1: 2 × $10 = $20", detail: "Row Context on Row 1" },
        { label: "Row 2: 3 × $15 = $45", detail: "Row Context on Row 2", highlight: true },
        { label: "Final Sum = $65", detail: "Sums the row-level results" },
      ],
    },
    stepByStep: [
      { stepTitle: "Where Row Context exists naturally", detail: "Inside Calculated Columns." },
      { stepTitle: "Where you create Row Context", detail: "Inside iterators (`SUMX`, `AVERAGEX`, `COUNTX`, `FILTER`)." },
    ],
    practicalExample: {
      title: "Computing Revenue Without a Revenue Column",
      language: "dax",
      code: `Total Revenue = SUMX ( Fact_Sales, Fact_Sales[Quantity] * Fact_Sales[Unit_Price] )`,
      explanation: "First argument = table to loop over; second argument = expression evaluated per row.",
    },
    commonMistakes: [
      { mistake: "Writing `SUM(Sales[Qty] * Sales[Price])`.", fix: "`SUM` only takes ONE column. Use `SUMX(Sales, Sales[Qty] * Sales[Price])`!" },
    ],
    practiceExercise: {
      prompt: "What does the `X` at the end of `SUMX` and `AVERAGEX` signify?",
      hint: "Row-by-row looping.",
      solution: "It marks an **iterator function** that evaluates an expression row-by-row (Row Context) before aggregating.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Fix the Measure",
      prompt: "Why does `Gross = SUM(Sales[Price] - Sales[Discount])` give a syntax error in DAX?",
      options: [
        "`SUM` only accepts a single column; use `SUMX(Sales, Sales[Price] - Sales[Discount])`",
        "Subtraction is not allowed in DAX",
        "Missing semicolon",
      ],
      correctIndex: 0,
      revealExplanation: "`SUM` cannot subtract two columns; `SUMX` iterates row-by-row and sums the difference.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which two places in DAX have Row Context?",
        options: [
          "Calculated Columns and Iterator functions (`SUMX`, `FILTER`, etc.)",
          "Only KPI cards",
          "Only Slicers",
        ],
        correctIndex: 0,
        explanation: "Row Context exists in Calculated Columns and inside iterator functions.",
      },
    ],
    keyTakeaways: [
      "Row Context = 'current row awareness'.",
      "Use `SUMX(Table, Expr)` to multiply or subtract columns inside a Measure.",
    ],
  },
  {
    id: "dax-4",
    slug: "filter-context",
    subjectId: "dax",
    title: "Filter Context",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "**Filter Context** is the set of all active filters applied to your data model before a Measure calculates—coming from Slicers, Matrix rows/columns, Chart bars, and the Filters pane.",
    whyItMatters:
      "Every single cell in a Power BI Matrix has its own Filter Context. Understanding this explains why one `[Total Sales]` measure shows 12 different numbers in a monthly table!",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "In a Matrix with `Region` on rows and `Year` on columns, the cell at `(West, 2026)` evaluates `[Total Sales]` after filtering the model to `Region = 'West'` AND `Year = 2026`.",
    },
    visual: {
      type: "flow",
      title: "How Filter Context Evaluates a Visual Cell",
      caption: "Filters combine before the Measure runs.",
      items: [
        { label: "1. Slicer: Category = 'Bikes'", detail: "Page/Slicer filters apply" },
        { label: "2. Matrix Row: Year = 2026", detail: "Visual axis filters apply", highlight: true },
        { label: "3. Measure: [Total Sales]", detail: "Sums ONLY the remaining matching rows!" },
      ],
    },
    stepByStep: [
      { stepTitle: "Filters always come from Dimensions", detail: "Slicers and Axes filter Dimension tables, which propagate down `1 -> *` to Fact tables." },
      { stepTitle: "Measures obey Filter Context automatically", detail: "Unless you explicitly modify it with `CALCULATE`!" },
    ],
    practicalExample: {
      title: "Inspecting Filter Context in a Matrix",
      language: "dax",
      code: `// One Measure:
Total Sales = SUM ( Fact_Sales[Revenue] )

// In a Matrix (Year x Region):
// Cell (2026, East) automatically filters Fact_Sales to 2026 & East!`,
      explanation: "You never write separate measures for East Sales, West Sales, 2025 Sales, and 2026 Sales—Filter Context handles it.",
    },
    commonMistakes: [
      { mistake: "Writing 12 separate measures (`Jan_Sales`, `Feb_Sales`...) instead of one `[Total Sales]` measure + a Date table.", fix: "Let Filter Context do the slicing via `Dim_Date`!" },
    ],
    practiceExercise: {
      prompt: "In a bar chart of `[Total Sales]` by `Country`, if a user also clicks `Year = 2026` in a Slicer, what is the Filter Context for the `'Canada'` bar?",
      hint: "Combine both active filters.",
      solution: "`Country = 'Canada'` AND `Year = 2026`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Filter Context Sources",
      prompt: "Which of these contributes to Filter Context on a Power BI visual?",
      options: [
        "Slicers, Visual Axes/Rows, and the Filters Pane",
        "Only Power Query",
        "Only Calculated Columns",
      ],
      correctIndex: 0,
      revealExplanation: "All active slicers, visual groupings, and report/page filters combine into Filter Context.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What happens before a DAX Measure computes its value for a bar in a chart?",
        options: [
          "The active Filter Context filters the tables down to the relevant rows",
          "Power BI deletes all other rows permanently",
          "The model switches to Excel",
        ],
        correctIndex: 0,
        explanation: "Filter Context filters the data model first, then the measure aggregates.",
      },
    ],
    keyTakeaways: [
      "Filter Context = all active filters from Slicers, Visuals, and Filters pane.",
      "One clean Measure adapts to every slice automatically.",
    ],
  },
  {
    id: "dax-5",
    slug: "sum-sumx-average-count",
    subjectId: "dax",
    title: "SUM, SUMX, AVERAGE & COUNT",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "These are the everyday workhorse aggregation functions in DAX. `SUM`, `AVERAGE`, `MIN`, `MAX`, and `COUNT` aggregate a single column, while their `X` siblings (`SUMX`, `AVERAGEX`) evaluate an expression row-by-row first.",
    whyItMatters:
      "90% of your base measures are built from these core aggregators.",
    realLifeExample: {
      industry: "Supermarket",
      scenario:
        "Computing `Total Units = SUM(Sales[Qty])`, `Avg Basket = AVERAGEX(VALUES(Sales[Order_ID]), [Total Revenue])`, and `Transaction Rows = COUNTROWS(Sales)`.",
    },
    visual: {
      type: "comparison",
      title: "Core Aggregators vs Iterators",
      caption: "Use `COUNTROWS(Table)` to count rows cleanly.",
      items: [
        { label: "SUM / AVERAGE / MIN / MAX", detail: "Fast single-column aggregation." },
        { label: "COUNTROWS(Fact_Sales)", detail: "Faster & clearer than COUNT(col) for row counts!", highlight: true },
        { label: "SUMX / AVERAGEX", detail: "Row-by-row math then aggregate.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Prefer `COUNTROWS(Table)` over `COUNT(Col)`", detail: "`COUNT(Col)` skips blanks; `COUNTROWS` counts every row in the table." },
      { stepTitle: "Use `AVERAGEX` for per-order averages", detail: "Averaging line items gives avg per item; `AVERAGEX(VALUES(Order_ID), [Revenue])` gives true avg per order!" },
    ],
    practicalExample: {
      title: "Base Measures Pack",
      language: "dax",
      code: `Total Units   = SUM ( Fact_Sales[Quantity] )
Total Lines   = COUNTROWS ( Fact_Sales )
Avg Unit Price = AVERAGE ( Fact_Sales[Unit_Price] )
Total Revenue = SUMX ( Fact_Sales, Fact_Sales[Quantity] * Fact_Sales[Unit_Price] )`,
      explanation: "A clean starter set of base measures for any sales model.",
    },
    commonMistakes: [
      { mistake: "Using `AVERAGE(Sales[Order_Amount])` on an order-items table where an order has 3 rows.", fix: "Use `DIVIDE([Total Revenue], DISTINCTCOUNT(Sales[Order_ID]))` for true Average Order Value." },
    ],
    practiceExercise: {
      prompt: "Which DAX function is best for counting total rows in `Fact_Orders`?",
      hint: "No column name needed!",
      solution: "`COUNTROWS(Fact_Orders)`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Pick the Right Function",
      prompt: "You want to compute `Total Profit = SUM of (Price - Cost) * Qty` across `Fact_Sales`. Which function do you use?",
      options: ["SUM", "SUMX", "COUNTROWS"],
      correctIndex: 1,
      revealExplanation: "`SUMX(Fact_Sales, (Fact_Sales[Price] - Fact_Sales[Cost]) * Fact_Sales[Qty])` evaluates row-by-row.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which is the recommended way to count rows in a Fact table?",
        options: ["COUNTROWS(Fact_Table)", "SUM(Fact_Table[ID])", "MAX(Fact_Table[ID])"],
        correctIndex: 0,
        explanation: "`COUNTROWS` is fast, readable, and unaffected by blank cells.",
      },
    ],
    keyTakeaways: [
      "Use `COUNTROWS(Table)` for row counts and `DISTINCTCOUNT` for unique IDs.",
      "Use `SUMX` / `AVERAGEX` whenever you need row-level arithmetic before aggregating.",
    ],
  },
  {
    id: "dax-6",
    slug: "calculate",
    subjectId: "dax",
    title: "CALCULATE (The Superpower of DAX)",
    level: "Intermediate",
    estimatedMinutes: 10,
    simpleIntro:
      "`CALCULATE` is the most important function in DAX. It lets you **change, add, or override the Filter Context** before evaluating a measure—like saying 'Calculate `[Total Revenue]`, but ONLY for Electronics!'",
    whyItMatters:
      "You cannot build `% of Total`, `Prior Year Sales`, or filtered KPIs without `CALCULATE`.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Creating a KPI card for `Online Revenue = CALCULATE([Total Revenue], Dim_Channel[Type] = \"Online\")` that stays focused on Online sales.",
    },
    visual: {
      type: "flow",
      title: "Anatomy of `CALCULATE(Expression, Filter1, Filter2, ...)`",
      caption: "CALCULATE modifies Filter Context FIRST, then evaluates the Expression.",
      items: [
        { label: "1. Modify Filter Context", detail: "Apply `Dim_Product[Category] = \"Bikes\"`" },
        { label: "2. Evaluate Expression", detail: "Run `[Total Revenue]` under the new filters", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "First argument = Measure/Expression", detail: "Always pass an existing measure like `[Total Revenue]`." },
      { stepTitle: "Remaining arguments = Filters", detail: "Simple boolean filters like `Dim_Region[Country] = \"USA\"`." },
    ],
    practicalExample: {
      title: "Filtered KPIs with `CALCULATE`",
      language: "dax",
      code: `US Revenue = CALCULATE ( [Total Revenue], Dim_Region[Country] = "USA" )
Returned Orders = CALCULATE ( [Total Orders], Fact_Sales[Status] = "Returned" )`,
      explanation: "Clean, readable, and dynamically respects all other slicers like `Year` or `Month`!",
    },
    commonMistakes: [
      { mistake: "Using a Measure inside the filter argument directly (e.g., `CALCULATE([Sales], [Qty] > 5)`).", fix: "Filter arguments must reference columns, or wrap a table filter with `FILTER(...)`." },
    ],
    practiceExercise: {
      prompt: "Write a DAX measure `VIP Revenue` that calculates `[Total Revenue]` where `Dim_Customer[Tier] = \"VIP\"`.",
      hint: "Use `CALCULATE([Total Revenue], ...)`.",
      solution: "`VIP Revenue = CALCULATE ( [Total Revenue], Dim_Customer[Tier] = \"VIP\" )`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Order of Operations",
      prompt: "What does `CALCULATE` do BEFORE evaluating its first argument?",
      options: [
        "Applies/modifies the Filter Context using its filter arguments",
        "Sorts the table A–Z",
        "Deletes rows from Power Query",
      ],
      correctIndex: 0,
      revealExplanation: "`CALCULATE` alters Filter Context first, then computes the expression.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which DAX function is the ONLY function that can directly modify Filter Context?",
        options: ["CALCULATE (and CALCULATETABLE)", "SUMX", "DIVIDE"],
        correctIndex: 0,
        explanation: "`CALCULATE` is the core context-transition and filter-modification function in DAX.",
      },
    ],
    keyTakeaways: [
      "`CALCULATE(Expression, Filter1, ...)` overrides or adds filters before evaluating.",
      "Always pass clean Dimension column filters when possible.",
    ],
  },
  {
    id: "dax-7",
    slug: "filter",
    subjectId: "dax",
    title: "FILTER Function",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "`FILTER(Table, Condition)` is an iterator that scans a table row-by-row and returns a smaller virtual table containing only rows that pass your test. You usually place it inside `CALCULATE` for complex conditions.",
    whyItMatters:
      "Simple `CALCULATE` filters (`Col = \"A\"`) cannot compare two columns or filter by a Measure (like 'Customers who spent > \$1,000'). `FILTER` solves both!",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Calculating revenue only from high-value customers whose `[Total Revenue] > 1000`.",
    },
    visual: {
      type: "flow",
      title: "When to Use `FILTER` Inside `CALCULATE`",
      caption: "Filter a Dimension table (small!), never an entire huge Fact table if avoidable.",
      items: [
        { label: "Simple rule (Col = 'Val')", detail: "No FILTER needed: `CALCULATE([Sales], Col = \"Val\")`" },
        { label: "Complex rule / Measure > 1000", detail: "Use `FILTER(Dim_Customer, [Total Revenue] > 1000)`", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Pass a Dimension or `VALUES(...)` to `FILTER`", detail: "Keep the table small for speed." },
      { stepTitle: "Wrap inside `CALCULATE`", detail: "`CALCULATE([Total Revenue], FILTER(Dim_Customer, [Total Revenue] > 1000))`." },
    ],
    practicalExample: {
      title: "Revenue from High-Spend Customers",
      language: "dax",
      code: `High Spend Revenue =
CALCULATE (
    [Total Revenue],
    FILTER ( Dim_Customer, [Total Revenue] > 1000 )
)`,
      explanation: "Evaluates `[Total Revenue]` for each customer, keeps those > \$1,000, and sums their revenue.",
    },
    commonMistakes: [
      { mistake: "Writing `FILTER(Fact_Sales, Fact_Sales[Year] = 2026)` when a simple `Dim_Date[Year] = 2026` works.", fix: "Never iterate a huge Fact table with `FILTER` for a simple column equality!" },
    ],
    practiceExercise: {
      prompt: "Why is `CALCULATE([Sales], Dim_Product[Color] = \"Red\")` faster than `CALCULATE([Sales], FILTER(Fact_Sales, ...))`?",
      hint: "Scanning a 500-row Dimension vs a 5,000,000-row Fact table.",
      solution: "Simple column filters use compressed column indexes directly, whereas `FILTER(Fact_Sales, ...)` scans every single row.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "What Does FILTER Return?",
      prompt: "Does `FILTER(Table, Condition)` return a single number or a Table?",
      options: ["A single number", "A filtered Table", "A True/False boolean"],
      correctIndex: 1,
      revealExplanation: "`FILTER` is a table function—it returns a subset of rows from the input table.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "When DO you need `FILTER()` inside `CALCULATE()`?",
        options: [
          "When filtering by a Measure (e.g., `[Total Sales] > 500`) or comparing two columns",
          "For every single equality filter",
          "To sort a Matrix",
        ],
        correctIndex: 0,
        explanation: "Complex conditions and measure-based filters require `FILTER()`.",
      },
    ],
    keyTakeaways: [
      "`FILTER()` returns a filtered table; use it inside `CALCULATE()` for measure-based rules.",
      "Prefer simple column filters over `FILTER(Fact_Table, ...)` for performance.",
    ],
  },
  {
    id: "dax-8",
    slug: "all-and-allexcept",
    subjectId: "dax",
    title: "ALL and ALLEXCEPT",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "`ALL` tells `CALCULATE` to **ignore filters**—which is how you calculate `% of Grand Total`! `ALLEXCEPT` ignores all filters on a table *except* the column(s) you want to keep.",
    whyItMatters:
      "Every 'Market Share %' or '% of Category' column in Power BI relies on `ALL` or `ALLEXCEPT`.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "In a Category table, Electronics sold \$60k out of \$200k total. `ALL(Dim_Product)` lets Electronics see the \$200k Grand Total so it can compute `60 / 200 = 30%`!",
    },
    visual: {
      type: "table-transform",
      title: "How `% of Total` Works with `ALL`",
      caption: "`ALL` removes the Category filter in the denominator.",
      afterTable: {
        headers: ["Category", "[Total Sales]", "[All Category Sales] (ALL)", "% Share"],
        rows: [
          ["Electronics", "$60,000", "$200,000", "30.0%"],
          ["Furniture", "$140,000", "$200,000", "70.0%"],
        ],
      },
    },
    stepByStep: [
      { stepTitle: "Denominator with `ALL`", detail: "`CALCULATE([Total Sales], ALL(Dim_Product))` ignores Product filters." },
      { stepTitle: "Divide safely", detail: "`DIVIDE([Total Sales], [All Category Sales])`." },
    ],
    practicalExample: {
      title: "% of Grand Total & % of Region",
      language: "dax",
      code: `All Sales = CALCULATE ( [Total Revenue], ALL ( Fact_Sales ) )
% of Total = DIVIDE ( [Total Revenue], [All Sales] )

// Keep ONLY Region filter, ignore City/Store filters:
Region Sales = CALCULATE ( [Total Revenue], ALLEXCEPT ( Dim_Store, Dim_Store[Region] ) )`,
      explanation: "`ALLSELECTED` is a helpful variant when you want '% of what is currently selected in Slicers'.",
    },
    commonMistakes: [
      { mistake: "Using `ALL(Fact_Sales)` when you still want a Year Slicer to work.", fix: "Use `ALL(Dim_Product)` or `ALLSELECTED(Dim_Product)` so Year slicers still filter!" },
    ],
    practiceExercise: {
      prompt: "If you want '% of Total Revenue' that updates when the user filters `Year = 2026` in a Slicer, should you use `ALL(Dim_Product)` or `ALL(Fact_Sales)`?",
      hint: "`ALL(Fact_Sales)` would ignore the Year slicer too!",
      solution: "`ALL(Dim_Product)` (or `ALLSELECTED(Dim_Product)`), so Product filters are cleared while the Year slicer still applies.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "ALL vs ALLEXCEPT",
      prompt: "Which function removes all filters from `Dim_Store` EXCEPT `Dim_Store[Country]`?",
      options: [
        "ALL(Dim_Store[Country])",
        "ALLEXCEPT(Dim_Store, Dim_Store[Country])",
        "FILTER(Dim_Store)",
      ],
      correctIndex: 1,
      revealExplanation: "`ALLEXCEPT(Table, ColToKeep)` clears every filter on that table except the specified column.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is the primary use of `ALL()` inside `CALCULATE()`?",
        options: [
          "To remove filters so you can compute denominators like Grand Total or % Share",
          "To select all columns like SQL `SELECT *`",
          "To sort tables alphabetically",
        ],
        correctIndex: 0,
        explanation: "`ALL()` ignores filters on the specified table or column.",
      },
    ],
    keyTakeaways: [
      "`ALL` removes filters for Grand Total / `% of Total` calculations.",
      "`ALLEXCEPT` clears all filters on a table except the ones you list.",
    ],
  },
  {
    id: "dax-9",
    slug: "related-and-relatedtable",
    subjectId: "dax",
    title: "RELATED and RELATEDTABLE",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "`RELATED` is DAX's `XLOOKUP`! Inside a Fact table row, `RELATED(Dim_Product[Unit_Cost])` follows your Star Schema relationship up to `Dim_Product` to fetch the matching value. `RELATEDTABLE` goes the opposite way (from `1` down to `*`).",
    whyItMatters:
      "You don't need to bloat your Fact table in Power Query with extra columns—`RELATED` fetches them on demand via existing relationships.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Computing `Total Cost = SUMX(Fact_Sales, Fact_Sales[Quantity] * RELATED(Dim_Product[Unit_Cost]))` without copying `Unit_Cost` into `Fact_Sales`.",
    },
    visual: {
      type: "schema",
      title: "Direction of RELATED vs RELATEDTABLE",
      caption: "Follows existing 1-to-Many relationships.",
      items: [
        { label: "RELATED (Many -> One)", detail: "From `Fact_Sales` row, grab 1 matching value from `Dim_Product`.", highlight: true },
        { label: "RELATEDTABLE (One -> Many)", detail: "From `Dim_Customer` row, grab all matching rows in `Fact_Sales`." },
      ],
    },
    stepByStep: [
      { stepTitle: "Requires Row Context", detail: "`RELATED` only works inside a Calculated Column or an iterator like `SUMX`." },
      { stepTitle: "Requires an active Relationship", detail: "Make sure `Dim_Product -> Fact_Sales` is connected in Model View." },
    ],
    practicalExample: {
      title: "Using `RELATED` Inside `SUMX`",
      language: "dax",
      code: `Total Product Cost =
SUMX (
    Fact_Sales,
    Fact_Sales[Quantity] * RELATED ( Dim_Product[Standard_Cost] )
)`,
      explanation: "Multiplies each sale's quantity by its product's cost from `Dim_Product`.",
    },
    commonMistakes: [
      { mistake: "Using `RELATED` in a bare Measure without `SUMX` or a Calculated Column.", fix: "`RELATED` needs Row Context—use it inside `SUMX` or a Calculated Column." },
    ],
    practiceExercise: {
      prompt: "In `Dim_Customer` (the `1` side), you want a Calculated Column counting how many orders each customer placed in `Fact_Sales` (`*` side). Which function grabs their orders?",
      hint: "Going from `1` to `*`.",
      solution: "`COUNTROWS ( RELATEDTABLE ( Fact_Sales ) )`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Direction Check",
      prompt: "Which function works inside `Fact_Sales` (`*` side) to fetch `Dim_Store[Region]` (`1` side)?",
      options: ["RELATED", "RELATEDTABLE", "ALL"],
      correctIndex: 0,
      revealExplanation: "`RELATED` travels from Many (`*`) to One (`1`).",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does `RELATED()` require in order to work?",
        options: [
          "An active relationship AND Row Context (e.g., inside `SUMX` or a Calculated Column)",
          "Only a Slicer",
          "Python installed",
        ],
        correctIndex: 0,
        explanation: "`RELATED` needs both a model relationship and Row Context.",
      },
    ],
    keyTakeaways: [
      "`RELATED` fetches a value from the `1` side into the `*` side.",
      "`RELATEDTABLE` returns matching `*` rows for a `1` side row.",
    ],
  },
  {
    id: "dax-10",
    slug: "distinctcount",
    subjectId: "dax",
    title: "DISTINCTCOUNT",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "`DISTINCTCOUNT(Table[Column])` counts how many unique values exist in a column—just like `COUNT(DISTINCT col)` in SQL.",
    whyItMatters:
      "If one customer places 4 orders in March, `COUNTROWS` counts 4 orders while `DISTINCTCOUNT(Sales[Customer_ID])` counts 1 unique active customer.",
    realLifeExample: {
      industry: "SaaS & Retail",
      scenario:
        "Tracking `Active Customers = DISTINCTCOUNT(Fact_Sales[Customer_ID])` alongside `Total Orders` to calculate `Orders per Customer`.",
    },
    visual: {
      type: "table-transform",
      title: "COUNTROWS vs DISTINCTCOUNT",
      caption: "Essential for unique customer & product counts.",
      beforeTable: { headers: ["Order_ID", "Customer_ID"], rows: [["101", "C-1"], ["102", "C-1"], ["103", "C-2"]] },
      afterTable: { headers: ["Metric", "Result"], rows: [["COUNTROWS", "3 Orders"], ["DISTINCTCOUNT(Customer_ID)", "2 Unique Customers"]] },
    },
    stepByStep: [
      { stepTitle: "Use on ID columns", detail: "`DISTINCTCOUNT(Fact_Sales[Customer_ID])`." },
      { stepTitle: "Note Blank behaviour", detail: "`DISTINCTCOUNT` counts BLANK as 1 value; `DISTINCTCOUNTNOBLANK` skips blanks." },
    ],
    practicalExample: {
      title: "Unique Buyers & Orders per Buyer",
      language: "dax",
      code: `Active Customers = DISTINCTCOUNT ( Fact_Sales[Customer_ID] )
Orders per Customer = DIVIDE ( [Total Orders], [Active Customers] )`,
      explanation: "Instantly measures customer repeat-purchase intensity.",
    },
    commonMistakes: [
      { mistake: "Using `DISTINCTCOUNT(Dim_Customer[Customer_ID])` when you want *buying* customers.", fix: "Run `DISTINCTCOUNT` on `Fact_Sales[Customer_ID]` so you only count customers who actually ordered!" },
    ],
    practiceExercise: {
      prompt: "Why does `DISTINCTCOUNT(Dim_Customer[Customer_ID])` stay constant even if you filter `Fact_Sales` by `2026`?",
      hint: "Remember filter direction (`Dim -> Fact`).",
      solution: "Because filters flow `Dim_Customer -> Fact_Sales`, not backward! Count `Fact_Sales[Customer_ID]` to reflect Fact filters.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Which Table to Count?",
      prompt: "To count how many unique products were SOLD in Q1, which column should you pass to `DISTINCTCOUNT`?",
      options: ["Fact_Sales[Product_ID]", "Dim_Product[Product_ID]", "Dim_Date[Date]"],
      correctIndex: 0,
      revealExplanation: "Counting `Fact_Sales[Product_ID]` counts only products that appeared in Q1 sales.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which function counts unique values while ignoring BLANK?",
        options: ["DISTINCTCOUNTNOBLANK", "COUNTROWS", "SUM"],
        correctIndex: 0,
        explanation: "`DISTINCTCOUNTNOBLANK` excludes blanks from the unique count.",
      },
    ],
    keyTakeaways: [
      "Use `DISTINCTCOUNT` on Fact foreign keys to count active customers or sold SKUs.",
      "Use `DISTINCTCOUNTNOBLANK` if blanks exist.",
    ],
  },
  {
    id: "dax-11",
    slug: "divide",
    subjectId: "dax",
    title: "DIVIDE (Safe Division)",
    level: "Beginner",
    estimatedMinutes: 5,
    simpleIntro:
      "`DIVIDE(Numerator, Denominator, [AlternateResult])` is DAX's safe division function. If the denominator is `0` or `BLANK`, it cleanly returns `BLANK()` (or your chosen fallback like `0`) instead of crashing with `Infinity` or `NaN`!",
    whyItMatters:
      "Every dashboard has months or categories with zero prior sales. Using `/` causes ugly `Infinity` errors on KPI cards; `DIVIDE` keeps reports spotless.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "Computing `Profit Margin % = DIVIDE([Total Profit], [Total Revenue], 0)` so new products with \$0 revenue show `0%` instead of `Infinity`.",
    },
    visual: {
      type: "comparison",
      title: "`/` Operator vs `DIVIDE()`",
      caption: "Always use `DIVIDE()` for ratios in DAX.",
      items: [
        { label: "a / b", detail: "Returns `Infinity` or error when `b = 0`." },
        { label: "DIVIDE(a, b)", detail: "Safely returns `BLANK()` (or 3rd argument) when `b = 0`!", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Pass Numerator and Denominator", detail: "`DIVIDE([Profit], [Revenue])`." },
      { stepTitle: "Optional 3rd argument", detail: "Leave blank to hide zero-rows in visuals, or pass `0`." },
    ],
    practicalExample: {
      title: "Safe YoY Growth %",
      language: "dax",
      code: `YoY Growth % = DIVIDE ( [Sales TY] - [Sales LY], [Sales LY] )`,
      explanation: "When `[Sales LY]` is blank (e.g., Year 1), `DIVIDE` cleanly returns `BLANK()`.",
    },
    commonMistakes: [
      { mistake: "Writing `IF([Denom]=0, 0, [Num]/[Denom])` manually.", fix: "`DIVIDE([Num], [Denom], 0)` is shorter, cleaner, and faster!" },
    ],
    practiceExercise: {
      prompt: "What does `DIVIDE(100, 0, -1)` return?",
      hint: "Look at the 3rd argument.",
      solution: "`-1` (the alternate result when denominator is 0).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Default Alternate Result",
      prompt: "What does `DIVIDE(50, 0)` return when you omit the 3rd argument?",
      options: ["Infinity", "BLANK()", "Error"],
      correctIndex: 1,
      revealExplanation: "`DIVIDE` defaults to `BLANK()`, which Power BI visuals handle gracefully.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should you always prefer `DIVIDE(a, b)` over `a / b` in DAX?",
        options: [
          "It automatically handles division by zero without returning Infinity or errors",
          "It rounds numbers to integers",
          "It converts text to dates",
        ],
        correctIndex: 0,
        explanation: "`DIVIDE` is built specifically for safe division.",
      },
    ],
    keyTakeaways: [
      "Always use `DIVIDE(num, denom)` instead of `/`.",
      "Default fallback is `BLANK()`, or pass `0` as the 3rd argument.",
    ],
  },
  {
    id: "dax-12",
    slug: "if-and-switch",
    subjectId: "dax",
    title: "IF and SWITCH",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "`IF` handles two-way decisions (`Pass` vs `Fail`), while `SWITCH` handles multiple conditions cleanly—like assigning KPI status colours (`Green`, `Amber`, `Red`) or customer tiers.",
    whyItMatters:
      "Nested `IF(IF(IF(...)))` is hard to read and debug. `SWITCH(TRUE(), ...)` is the clean DAX standard for multi-tier logic and dynamic conditional formatting!",
    realLifeExample: {
      industry: "Executive Dashboard",
      scenario:
        "Creating a `KPI Colour` measure with `SWITCH(TRUE(), [Margin %] >= 0.25, \"#10B981\", [Margin %] >= 0.15, \"#F59E0B\", \"#EF4444\")` to dynamically colour KPI cards!",
    },
    visual: {
      type: "flow",
      title: "The `SWITCH(TRUE(), ...)` Pattern",
      caption: "Evaluates conditions top-to-bottom, stopping at the first TRUE.",
      items: [
        { label: "TRUE()", detail: "First argument" },
        { label: "[Margin] >= 0.25, \"Healthy\"", detail: "Condition 1 -> Result 1", highlight: true },
        { label: "[Margin] >= 0.10, \"Watch\"", detail: "Condition 2 -> Result 2" },
        { label: "\"Critical\"", detail: "Final fallback else value" },
      ],
    },
    stepByStep: [
      { stepTitle: "Use `IF` for 2 outcomes", detail: "`IF([Variance] >= 0, \"On Track\", \"Behind\")`." },
      { stepTitle: "Use `SWITCH(TRUE(), ...)` for 3+ outcomes", detail: "Clean, flat, and easy to extend." },
    ],
    practicalExample: {
      title: "Dynamic KPI Colour Measure",
      language: "dax",
      code: `Margin Status Colour =
SWITCH (
    TRUE (),
    [Profit Margin %] >= 0.20, "#10B981",
    [Profit Margin %] >= 0.10, "#F59E0B",
    "#EF4444"
)`,
      explanation: "Bind this measure to a Card or Table's Conditional Formatting -> Field Value!",
    },
    commonMistakes: [
      { mistake: "Writing 5 nested `IF` statements instead of `SWITCH(TRUE(), ...)`.", fix: "Always reach for `SWITCH(TRUE(), ...)` when you have 3 or more branches." },
    ],
    practiceExercise: {
      prompt: "In `SWITCH(TRUE(), x > 10, \"A\", x > 5, \"B\", \"C\")`, what does it return if `x = 12`?",
      hint: "First match wins!",
      solution: '"A" (because 12 > 10 is evaluated first).',
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Dynamic Formatting",
      prompt: "Why do Power BI developers create `SWITCH` measures returning hex codes like `\"#10B981\"`?",
      options: [
        "To drive Conditional Formatting colours dynamically across cards & tables",
        "To change the Windows desktop wallpaper",
        "To speed up Power Query",
      ],
      correctIndex: 0,
      revealExplanation: "Binding a hex-returning measure to 'Field value' in Conditional Formatting enables dynamic KPI colouring.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which DAX pattern is cleanest for 4+ tiered conditions?",
        options: ["SWITCH(TRUE(), cond1, res1, ...)", "4 nested IFs", "SUMX"],
        correctIndex: 0,
        explanation: "`SWITCH(TRUE(), ...)` avoids deep nesting.",
      },
    ],
    keyTakeaways: [
      "Use `IF` for 2 branches; `SWITCH(TRUE(), ...)` for 3+ branches.",
      "`SWITCH` measures can return hex colour codes for Conditional Formatting.",
    ],
  },
  {
    id: "dax-13",
    slug: "time-intelligence",
    subjectId: "dax",
    title: "Time Intelligence Overview",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "**Time Intelligence** is DAX's built-in calendar engine. With a proper `Dim_Date` table, functions like `TOTALYTD`, `SAMEPERIODLASTYEAR`, and `DATEADD` calculate cumulative and historical comparisons in one line.",
    whyItMatters:
      "Business leaders rarely ask 'What is total sales since the beginning of time?' They ask 'How is this quarter doing compared to last year?'",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "Tracking Year-to-Date Revenue and comparing Q3 2026 against Q3 2025 automatically as users click any month.",
    },
    visual: {
      type: "flow",
      title: "Time Intelligence Prerequisites",
      caption: "3 requirements before Time Intelligence works reliably.",
      items: [
        { label: "1. Dedicated `Dim_Date`", detail: "Continuous daily dates, no gaps" },
        { label: "2. Marked as Date Table", detail: "Table tools -> Mark as date table", highlight: true },
        { label: "3. Connected (1 -> *)", detail: "Linked to `Fact_Sales[Order_Date]`" },
      ],
    },
    stepByStep: [
      { stepTitle: "Always pass `Dim_Date[Date]`", detail: "Never pass `Fact_Sales[Order_Date]` into Time Intelligence functions." },
      { stepTitle: "Combine with `CALCULATE`", detail: "Functions like `SAMEPERIODLASTYEAR` go inside `CALCULATE`." },
    ],
    practicalExample: {
      title: "Core Time Intelligence Pattern",
      language: "dax",
      code: `Revenue YTD = TOTALYTD ( [Total Revenue], Dim_Date[Date] )
Revenue PY  = CALCULATE ( [Total Revenue], SAMEPERIODLASTYEAR ( Dim_Date[Date] ) )`,
      explanation: "Both adjust automatically to whatever month or quarter is selected.",
    },
    commonMistakes: [
      { mistake: "Passing `Fact_Sales[Order_Date]` instead of `Dim_Date[Date]`.", fix: "Always reference your `Dim_Date[Date]` column!" },
    ],
    practiceExercise: {
      prompt: "What happens if `Dim_Date` is missing February 29 or has gaps when using `SAMEPERIODLASTYEAR`?",
      hint: "Time Intelligence expects every day.",
      solution: "It can return inaccurate or blank comparisons—always use a complete, gap-free `Dim_Date` table.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Date Column Rule",
      prompt: "Which date column should you pass inside `TOTALYTD([Revenue], ...)`?",
      options: ["Dim_Date[Date]", "Fact_Sales[Order_Date]", "Dim_Customer[BirthDate]"],
      correctIndex: 0,
      revealExplanation: "Always pass the continuous Date key from `Dim_Date`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which table setup is required for DAX Time Intelligence functions?",
        options: [
          "A continuous, gap-free Date table marked as a Date Table",
          "A Text column of month names",
          "No relationships",
        ],
        correctIndex: 0,
        explanation: "Time Intelligence relies on a complete calendar table.",
      },
    ],
    keyTakeaways: [
      "Time Intelligence requires a continuous `Dim_Date` marked as Date Table.",
      "Always pass `Dim_Date[Date]` into time functions.",
    ],
  },
  {
    id: "dax-14",
    slug: "ytd-mtd-and-qtd",
    subjectId: "dax",
    title: "YTD, MTD and QTD",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "**YTD** (Year-to-Date), **QTD** (Quarter-to-Date), and **MTD** (Month-to-Date) accumulate a metric from the start of the current year, quarter, or month up to the selected date.",
    whyItMatters:
      "Finance and Sales teams track cumulative YTD revenue against annual targets every single week.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "If Jan = \$10k, Feb = \$15k, Mar = \$20k, then March **YTD** = \$45k and Q1 **QTD** = \$45k.",
    },
    visual: {
      type: "table-transform",
      title: "Monthly Sales vs Cumulative YTD",
      caption: "YTD resets to 0 every January 1st.",
      afterTable: {
        headers: ["Month", "Monthly Sales", "Sales YTD (TOTALYTD)"],
        rows: [
          ["Jan 2026", "$10,000", "$10,000"],
          ["Feb 2026", "$15,000", "$25,000"],
          ["Mar 2026", "$20,000", "$45,000"],
        ],
      },
    },
    stepByStep: [
      { stepTitle: "Use `TOTALYTD`, `TOTALQTD`, `TOTALMTD`", detail: "Clean 1-line functions." },
      { stepTitle: "Custom Fiscal Year End", detail: "Pass `\"03-31\"` as the 3rd argument for a March 31 fiscal year!" },
    ],
    practicalExample: {
      title: "YTD, QTD, MTD Measures",
      language: "dax",
      code: `Revenue YTD = TOTALYTD ( [Total Revenue], Dim_Date[Date] )
Revenue QTD = TOTALQTD ( [Total Revenue], Dim_Date[Date] )
Revenue MTD = TOTALMTD ( [Total Revenue], Dim_Date[Date] )
// Fiscal Year ending June 30:
Revenue FYTD = TOTALYTD ( [Total Revenue], Dim_Date[Date], "06-30" )`,
      explanation: "Fiscal year-ends only take one extra string parameter!",
    },
    commonMistakes: [
      { mistake: "Using `TOTALYTD` on a page with no Year selected when your `Dim_Date` spans 3 years—showing only the latest year or confusing totals.", fix: "Pair YTD visuals with a Year slicer or filter." },
    ],
    practiceExercise: {
      prompt: "If April = \$10k and May = \$12k, what is May's **QTD** (Quarter-to-Date) in a standard calendar year?",
      hint: "Q2 starts April 1.",
      solution: "`\$10k + \$12k = \$22k`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Fiscal Year Support",
      prompt: "How do you configure `TOTALYTD` for a fiscal year ending on March 31?",
      options: [
        "TOTALYTD([Revenue], Dim_Date[Date], \"03-31\")",
        "Rewrite Power Query",
        "It's not possible in DAX",
      ],
      correctIndex: 0,
      revealExplanation: "The optional 3rd parameter sets the fiscal year-end date.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which function accumulates `[Total Revenue]` from the first day of the current quarter?",
        options: ["TOTALQTD", "TOTALYTD", "TOTALMTD"],
        correctIndex: 0,
        explanation: "`TOTALQTD` accumulates Quarter-to-Date.",
      },
    ],
    keyTakeaways: [
      "`TOTALYTD`, `TOTALQTD`, `TOTALMTD` accumulate from the start of the period.",
      "Pass `\"MM-DD\"` as the 3rd argument in `TOTALYTD` for fiscal years.",
    ],
  },
  {
    id: "dax-15",
    slug: "previous-month-previous-year",
    subjectId: "dax",
    title: "Previous Month & Previous Year Comparisons",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "Period-over-Period comparisons—like Month-over-Month (MoM) and Year-over-Year (YoY)—shift your `Dim_Date` window backward using `PREVIOUSMONTH`, `DATEADD`, or `SAMEPERIODLASTYEAR`.",
    whyItMatters:
      "A number alone (`\$120k`) has no context. Showing `\$120k (+12.5% YoY)` immediately tells leadership whether performance is accelerating or slowing.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Comparing December 2026 holiday sales against December 2025 (`SAMEPERIODLASTYEAR`) instead of November 2026, because retail is seasonal.",
    },
    visual: {
      type: "flow",
      title: "3-Measure YoY Pattern",
      caption: "Build Base -> Prior Year -> Variance %.",
      items: [
        { label: "1. [Total Revenue]", detail: "Current period" },
        { label: "2. [Revenue PY]", detail: "CALCULATE([Total Revenue], SAMEPERIODLASTYEAR(Dim_Date[Date]))", highlight: true },
        { label: "3. [YoY Growth %]", detail: "DIVIDE([Total Revenue] - [Revenue PY], [Revenue PY])", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Use `DATEADD(Dim_Date[Date], -1, MONTH)` for MoM", detail: "Shifts any selection back 1 month." },
      { stepTitle: "Use `SAMEPERIODLASTYEAR(Dim_Date[Date])` for YoY", detail: "Shifts back 1 full year." },
    ],
    practicalExample: {
      title: "Complete MoM & YoY Measure Block",
      language: "dax",
      code: `Revenue PM = CALCULATE ( [Total Revenue], DATEADD ( Dim_Date[Date], -1, MONTH ) )
MoM %      = DIVIDE ( [Total Revenue] - [Revenue PM], [Revenue PM] )

Revenue PY = CALCULATE ( [Total Revenue], SAMEPERIODLASTYEAR ( Dim_Date[Date] ) )
YoY %      = DIVIDE ( [Total Revenue] - [Revenue PY], [Revenue PY] )`,
      explanation: "Works on any card, line chart, or matrix!",
    },
    commonMistakes: [
      { mistake: "Comparing December to November in retail and panicking when January drops—ignoring seasonality.", fix: "Use Year-over-Year (`SAMEPERIODLASTYEAR`) for seasonal businesses." },
    ],
    practiceExercise: {
      prompt: "If `Revenue` this month is `\$55,000` and `Revenue PM` was `\$50,000`, what does `MoM %` return?",
      hint: "`(55000 - 50000) / 50000`.",
      solution: "`+10.0%` (`0.10`).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Shifting Back 1 Quarter",
      prompt: "How do you shift `[Total Revenue]` back by 1 Quarter using `DATEADD`?",
      options: [
        "CALCULATE([Total Revenue], DATEADD(Dim_Date[Date], -1, QUARTER))",
        "TOTALQTD([Total Revenue], Dim_Date[Date])",
        "SUM(Dim_Date[Quarter])",
      ],
      correctIndex: 0,
      revealExplanation: "`DATEADD(dates, -1, QUARTER)` shifts the filter context back by 1 quarter.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why is `DIVIDE([Sales] - [Sales PY], [Sales PY])` better than `([Sales] - [Sales PY]) / [Sales PY]`?",
        options: [
          "It avoids division-by-zero errors in the earliest year when `[Sales PY]` is blank",
          "It doubles the result",
          "It ignores the Date table",
        ],
        correctIndex: 0,
        explanation: "`DIVIDE` returns `BLANK()` safely when `[Sales PY]` has no prior data.",
      },
    ],
    keyTakeaways: [
      "Use `SAMEPERIODLASTYEAR` for YoY and `DATEADD(..., -1, MONTH)` for MoM.",
      "Always wrap growth ratios in `DIVIDE()`.",
    ],
  },
  {
    id: "dax-16",
    slug: "running-totals",
    subjectId: "dax",
    title: "Running Totals in DAX",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "A **Running Total** (Cumulative Sum) adds up values continuously across all dates up to the current row—unlike YTD, it does NOT reset at January 1st unless you want it to.",
    whyItMatters:
      "Running totals power cumulative user growth charts, burn-down charts, and multi-year project spend tracking.",
    realLifeExample: {
      industry: "SaaS",
      scenario:
        "Plotting Cumulative Signups from Day 1 through Month 24 to show overall platform growth.",
    },
    visual: {
      type: "flow",
      title: "Running Total Pattern",
      caption: "Remove filters on `Dim_Date`, then keep all dates `<= MAX(Dim_Date[Date])`.",
      items: [
        { label: "1. Capture current max date", detail: "VAR MaxDate = MAX(Dim_Date[Date])" },
        { label: "2. Clear Date filter & apply <= MaxDate", detail: "FILTER(ALLSELECTED(Dim_Date[Date]), Dim_Date[Date] <= MaxDate)", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Store `MAX(Dim_Date[Date])` in a `VAR`", detail: "Variables (`VAR ... RETURN`) capture the current row's date before `ALLSELECTED` clears it!" },
      { stepTitle: "Use `ALLSELECTED`", detail: "Respects any Year/Range slicer the user picked while accumulating within that range." },
    ],
    practicalExample: {
      title: "Clean Running Total with `VAR`",
      language: "dax",
      code: `Running Total Revenue =
VAR MaxDate = MAX ( Dim_Date[Date] )
RETURN
CALCULATE (
    [Total Revenue],
    FILTER (
        ALLSELECTED ( Dim_Date[Date] ),
        Dim_Date[Date] <= MaxDate
    )
)`,
      explanation: "`VAR MaxDate` is crucial—without it, `MAX(Dim_Date[Date])` inside `FILTER` would mean the global max date!",
    },
    commonMistakes: [
      { mistake: "Writing `Dim_Date[Date] <= MAX(Dim_Date[Date])` directly without a `VAR`.", fix: "Always capture `VAR MaxDate = MAX(Dim_Date[Date])` BEFORE `CALCULATE`!" },
    ],
    practiceExercise: {
      prompt: "Why do we use `VAR MaxDate = MAX(Dim_Date[Date])` before `CALCULATE`?",
      hint: "What happens to `Dim_Date[Date]` inside `ALLSELECTED`?",
      solution: "It saves the current visual row's date before `ALLSELECTED` clears the date filter.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "YTD vs Running Total",
      prompt: "How does a Running Total differ from `TOTALYTD`?",
      options: [
        "Running Total accumulates continuously across years; `TOTALYTD` resets each new year",
        "They are identical",
        "Running Total only counts Mondays",
      ],
      correctIndex: 0,
      revealExplanation: "`TOTALYTD` resets at the start of every year; a Running Total keeps accumulating.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why use `ALLSELECTED(Dim_Date[Date])` instead of `ALL(Dim_Date[Date])` in a Running Total?",
        options: [
          "`ALLSELECTED` respects the user's outer Date Slicer range",
          "`ALLSELECTED` is shorter to type",
          "`ALL` does not work with dates",
        ],
        correctIndex: 0,
        explanation: "`ALLSELECTED` accumulates only across the date range currently selected by the user.",
      },
    ],
    keyTakeaways: [
      "Always use `VAR MaxDate = MAX(Dim_Date[Date])` before `CALCULATE`.",
      "Use `ALLSELECTED` so slicers still bound the running total.",
    ],
  },
  {
    id: "dax-17",
    slug: "ranking",
    subjectId: "dax",
    title: "Dynamic Ranking (`RANKX`)",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "`RANKX` dynamically ranks items—like ranking Products 1, 2, 3 by `[Total Revenue]`—and updates those ranks automatically whenever a user clicks a Region or Year slicer!",
    whyItMatters:
      "Dynamic ranks let you build 'Top 5 Products' KPIs and show each store's exact rank inside a Matrix.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Showing each store's rank (`#1`, `#2`, `#3`...) by Revenue—updating live when filtered to Q4 or Electronics.",
    },
    visual: {
      type: "flow",
      title: "Anatomy of `RANKX`",
      caption: "Use `ALLSELECTED` on the column being ranked so every row compares against all visible peers.",
      items: [
        { label: "1. Table: ALLSELECTED(Dim_Product[Product_Name])", detail: "Peer list to rank against" },
        { label: "2. Expression: [Total Revenue]", detail: "Metric to rank by", highlight: true },
        { label: "3. Order: DESC, Ties: Dense", detail: "Highest = 1, no rank gaps" },
      ],
    },
    stepByStep: [
      { stepTitle: "Guard against Totals row", detail: "Wrap with `IF(ISINSCOPE(Dim_Product[Product_Name]), RANKX(...))` so the Grand Total row stays blank instead of showing Rank 1!" },
      { stepTitle: "Use `ALLSELECTED`", detail: "Without `ALL` or `ALLSELECTED`, every row only sees itself and gets Rank 1!" },
    ],
    practicalExample: {
      title: "Clean Product Rank Measure",
      language: "dax",
      code: `Product Rank =
IF (
    ISINSCOPE ( Dim_Product[Product_Name] ),
    RANKX (
        ALLSELECTED ( Dim_Product[Product_Name] ),
        [Total Revenue],
        ,
        DESC,
        DENSE
    )
)`,
      explanation: "`ISINSCOPE` hides the meaningless rank on the Grand Total row.",
    },
    commonMistakes: [
      { mistake: "Every single row showing Rank `1`!", fix: "You forgot `ALL` or `ALLSELECTED` around the table/column in `RANKX`." },
    ],
    practiceExercise: {
      prompt: "If every row in your Matrix shows `1` for `Product Rank`, what did you forget inside `RANKX`?",
      hint: "Filter Context!",
      solution: "`ALL` or `ALLSELECTED` around the ranked column (`ALLSELECTED(Dim_Product[Product_Name])`).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "ISINSCOPE Trick",
      prompt: "Why do analysts wrap `RANKX` inside `IF(ISINSCOPE(...), ...)`?",
      options: [
        "To keep the Matrix Grand Total row blank instead of showing Rank 1",
        "To sort A–Z",
        "To remove ties",
      ],
      correctIndex: 0,
      revealExplanation: "`ISINSCOPE` returns FALSE on the Grand Total row, keeping totals clean.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In `RANKX`, what does `DENSE` do when two products tie for 1st place?",
        options: [
          "Assigns both Rank 1, and the next product gets Rank 2 (no gap)",
          "Skips Rank 2",
          "Throws an error",
        ],
        correctIndex: 0,
        explanation: "`DENSE` leaves no gaps after ties, just like SQL `DENSE_RANK()`.",
      },
    ],
    keyTakeaways: [
      "Always pass `ALLSELECTED(Col)` to `RANKX` so rows compare against peers.",
      "Wrap with `ISINSCOPE()` to hide rank on Grand Totals.",
    ],
  },
  {
    id: "dax-18",
    slug: "advanced-business-calculations",
    subjectId: "dax",
    title: "Advanced Business Calculations",
    level: "Advanced",
    estimatedMinutes: 9,
    simpleIntro:
      "Senior Power BI analysts combine **Variables (`VAR / RETURN`)**, `CALCULATE`, `ALLSELECTED`, and Time Intelligence to build clean, readable business KPIs like New vs Returning Customer Revenue, Rolling 3-Month Averages, and Budget Variance.",
    whyItMatters:
      "Using `VAR` and `RETURN` makes complex DAX faster (each variable computes once) and far easier to debug.",
    realLifeExample: {
      industry: "Finance & SaaS",
      scenario:
        "Computing a 90-day Rolling Average of Daily Revenue so executives see the smooth trend instead of noisy weekend spikes.",
    },
    visual: {
      type: "flow",
      title: "Why `VAR ... RETURN` Is Best Practice",
      caption: "Compute once, reuse cleanly, debug easily.",
      items: [
        { label: "VAR CurrentSales = [Total Revenue]", detail: "Stored in memory" },
        { label: "VAR PriorSales = [Revenue PY]", detail: "Stored in memory" },
        { label: "RETURN DIVIDE(CurrentSales - PriorSales, PriorSales)", detail: "Clean final output", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Declare intermediate steps with `VAR`", detail: "Avoids repeating `[Revenue PY]` twice inside `DIVIDE`." },
      { stepTitle: "Use `DATESINPERIOD` for Rolling Windows", detail: "`DATESINPERIOD(Dim_Date[Date], MAX(Dim_Date[Date]), -3, MONTH)`." },
    ],
    practicalExample: {
      title: "Rolling 3-Month Average Revenue",
      language: "dax",
      code: `Rolling 3M Avg Revenue =
VAR LastVisibleDate = MAX ( Dim_Date[Date] )
VAR ThreeMonthWindow = DATESINPERIOD ( Dim_Date[Date], LastVisibleDate, -3, MONTH )
RETURN
CALCULATE (
    AVERAGEX ( VALUES ( Dim_Date[YearMonth] ), [Total Revenue] ),
    ThreeMonthWindow
)`,
      explanation: "Uses `VAR` + `DATESINPERIOD` + `AVERAGEX` for a smooth 3-month moving average.",
    },
    commonMistakes: [
      { mistake: "Expecting a `VAR` declared *outside* `CALCULATE` to re-evaluate inside `CALCULATE`.", fix: "Remember: a `VAR` is evaluated ONCE where it is defined and holds a fixed value!" },
    ],
    practiceExercise: {
      prompt: "Name two benefits of using `VAR ... RETURN` in complex DAX measures.",
      hint: "Speed + Readability.",
      solution: "1. Better performance (repeated sub-expressions compute once). 2. Much cleaner readability and easier debugging.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Rolling Window Function",
      prompt: "Which Time Intelligence function returns a date table spanning `-30` days back from the current date?",
      options: ["DATESINPERIOD", "TOTALMTD", "DISTINCTCOUNT"],
      correctIndex: 0,
      revealExplanation: "`DATESINPERIOD(DateCol, StartDate, -30, DAY)` creates a rolling 30-day window.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What keyword pairs with `VAR` to output the final result of a DAX measure?",
        options: ["RETURN", "OUTPUT", "SELECT"],
        correctIndex: 0,
        explanation: "DAX variables always use `VAR name = ... RETURN expression`.",
      },
    ],
    keyTakeaways: [
      "Use `VAR ... RETURN` to write clean, fast, self-documenting DAX.",
      "Combine `DATESINPERIOD` and `CALCULATE` for rolling averages.",
    ],
  },
];
