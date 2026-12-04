import { InterviewQuestion } from "@/utils/types";

export const DAX_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "dax/what-is-dax": [
    {
      id: "iq-dax-1-1",
      question: "How does DAX differ fundamentally from standard Excel cell formulas?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Understanding that DAX operates on tables and typed columns dynamically via Evaluation Context rather than fixed cell coordinates.",
      sampleAnswer: "Excel formulas reference fixed grid coordinates like `=SUM(C2:C500)` and evaluate cell-by-cell inside a sheet. DAX (Data Analysis Expressions) has no concept of cells or row numbers—it operates on **entire columns and tables** inside a relational Star Schema (`Total Revenue = SUM(Fact_Sales[Revenue])`). Instead of writing separate formulas per region or month, a single DAX measure evaluates dynamically at query time based on whatever Filter Context (slicers, chart axes, matrix cells) is active.",
      keyPoints: [
        "DAX references `Table[Column]` and `[Measure]`, never cell coordinates like `B2:B100`.",
        "Columns are always written with their table name (`Fact_Sales[Revenue]`); measures are written in brackets alone (`[Total Revenue]`).",
        "Measures can reference and compose other measures cleanly."
      ],
      quickCheck: {
        prompt: "How can you immediately tell a Column reference apart from a Measure reference inside a DAX formula?",
        options: [
          "Columns are lowercase and Measures are uppercase",
          "Columns always include a table name (`Table[Column]`), whereas Measures are referenced without a table name (`[Measure]`)",
          "Measures start with `$`",
          "Columns use parentheses and Measures use curly braces"
        ],
        correctIndex: 1,
        explanation: "Best practice in DAX is to always qualify columns as `Table[Column]` and never qualify measures with a table name (`[Measure]`)."
      }
    },
    {
      id: "iq-dax-1-2",
      question: "Why do experienced Power BI developers store all DAX measures in a dedicated `_Measures` table instead of scattering them across Fact and Dimension tables?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor: "Model organization, discoverability for report builders, and knowing how to create a clean Measure table.",
      sampleAnswer: "As models grow to 40+ measures, scattering `[Total Revenue]`, `[YoY %]`, and `[Active Customers]` across 6 tables makes fields hard to find. Creating a blank table via `Enter Data` (named `_Measures` or `Key Measures`), moving all measures into it (grouped into Display Folders like `Revenue`, `Time Intelligence`, `Customers` in Model View), and hiding its dummy column turns `_Measures` into a clean calculator icon folder pinned at the top of the Data pane.",
      keyPoints: [
        "Centralizes all KPIs in one predictable folder at the top of the Data pane.",
        "Measures don't store rows—moving a measure's Home Table never changes how it calculates.",
        "Pair with Display Folders in Model View to group 50+ measures cleanly."
      ],
      quickCheck: {
        prompt: "If you change a Measure's 'Home Table' from `Fact_Sales` to `_Measures`, how does that affect its calculation results?",
        options: [
          "It breaks all relationships",
          "It calculates identically—Home Table is purely organizational",
          "It turns the Measure into a Calculated Column",
          "It doubles memory usage"
        ],
        correctIndex: 1,
        explanation: "Measures compute against the model's filter context regardless of which Home Table displays them."
      }
    }
  ],

  "dax/calculated-columns-vs-measures": [
    {
      id: "iq-dax-2-1",
      question: "What is the difference between a Calculated Column and a Measure in DAX, and why is using a Calculated Column for a ratio like Profit Margin % a critical bug?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Evaluation time (refresh vs. query), RAM storage, context (Row Context vs. Filter Context), and the unweighted-ratio aggregation bug.",
      sampleAnswer: "A **Calculated Column** evaluates row-by-row at dataset refresh time, stores physical values in RAM (consuming VertiPaq memory), and has Row Context by default. A **Measure** stores zero rows in RAM—it computes on-the-fly at query time inside the active Filter Context. Using a Calculated Column for `Margin % = Sales[Profit] / Sales[Revenue]` fails in visuals because Power BI aggregates that column by summing or averaging each row's percentage equally—so a \$10 sale with 50% margin weighs the same as a \$10,000 sale with 5% margin! A Measure `Profit Margin % = DIVIDE(SUM(Sales[Profit]), SUM(Sales[Revenue]))` always calculates the true weighted margin at every subtotal and grand total level.",
      keyPoints: [
        "Calculated Column = computed on refresh, stored in RAM, row-by-row; use for Slicers/Axes.",
        "Measure = computed at query time, zero RAM storage, reacts to Filter Context; use for all KPIs & ratios.",
        "Ratios (`%`, averages, growth) MUST be Measures so numerators and denominators aggregate before dividing."
      ],
      followUpTip: "Add that if a static row-level categorization column is needed for a Slicer, Power Query (M) is even better than a DAX Calculated Column because it compresses better in VertiPaq.",
      quickCheck: {
        prompt: "Why does `Profit Margin % = DIVIDE(SUM(Sales[Profit]), SUM(Sales[Revenue]))` work accurately in a Matrix Grand Total while a Calculated Column `Sales[Profit] / Sales[Revenue]` does not?",
        options: [
          "Measures aggregate total Profit and total Revenue for the current cell's Filter Context before dividing",
          "Calculated Columns cannot divide numbers",
          "Measures automatically round to 2 decimal places",
          "Calculated Columns ignore slicers"
        ],
        correctIndex: 0,
        explanation: "A Measure computes `SUM(Profit) / SUM(Revenue)` dynamically for each cell and the Grand Total, producing the true weighted ratio."
      }
    },
    {
      id: "iq-dax-2-2",
      question: "Give two concrete scenarios where you MUST use a Calculated Column (or Power Query column) instead of a Measure.",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Knowing the exact UI positions where Measures cannot be placed (Slicers, Chart Axes, Matrix Rows/Columns, Filters pane dimension buckets).",
      sampleAnswer: "Measures can only go into a visual's Values/Tooltips wells—never on a Slicer, Chart Axis, Legend, or Matrix Row header. So you need a physical column (Calculated Column or Power Query column) when: (1) You want to slice or group visuals by a derived bucket like `Order Size Tier = IF(Fact_Sales[Amount] >= 500, \"Large\", \"Standard\")`; or (2) You need a static lookup/attribute on a Dimension table like `Age Group` or `Customer Tenure Band` used on a bar chart's X-axis.",
      keyPoints: [
        "Slicers, Chart Axes, Legends, and Matrix Row/Column headers require physical columns, not Measures.",
        "Prefer Power Query for static derived columns; use DAX Calculated Columns only when the logic depends on DAX relationships or cross-table lookups."
      ],
      quickCheck: {
        prompt: "You want users to filter a dashboard using a Slicer with options `'Small'`, `'Medium'`, and `'Large'` based on order amount. Which should you create?",
        options: [
          "A DAX Measure",
          "A physical column (Power Query Conditional Column or DAX Calculated Column)",
          "A `DIVIDE` expression",
          "A `SUMX` iterator"
        ],
        correctIndex: 1,
        explanation: "Slicers only accept physical table columns, never DAX Measures."
      }
    }
  ],

  "dax/row-context": [
    {
      id: "iq-dax-3-1",
      question: "What is Row Context in DAX, where does it exist automatically, and how do you create it inside a Measure?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor: "Precise understanding of row-by-row iteration, Calculated Columns vs. X-iterators (`SUMX`, `AVERAGEX`, `FILTER`), and why `SUM(Col1 * Col2)` fails.",
      sampleAnswer: "**Row Context** means DAX has awareness of 'the current single row' of a table so it can read column values from that row. It exists automatically inside **Calculated Columns** (which evaluate row-by-row during refresh), and you create it inside **Measures** using **iterator functions**—especially X-functions like `SUMX`, `AVERAGEX`, `MINX`, `MAXX`, `COUNTX`, `RANKX`, and `FILTER`. For example, `SUM(Fact_Sales[Qty] * Fact_Sales[Unit_Price])` throws a syntax error because `SUM` only accepts a single column and has no Row Context. Instead, `Total Revenue = SUMX(Fact_Sales, Fact_Sales[Qty] * Fact_Sales[Unit_Price])` iterates row-by-row over `Fact_Sales` and sums the line totals.",
      keyPoints: [
        "Row Context = current-row awareness; exists automatically in Calculated Columns and inside iterators (`SUMX`, `FILTER`, etc.).",
        "`SUM` takes one column only; `SUMX(Table, Expression)` evaluates an expression per row then sums.",
        "Row Context alone does NOT filter related tables—it only sees the current row unless Context Transition (`CALCULATE`) is invoked."
      ],
      quickCheck: {
        prompt: "Why does `Gross Revenue = SUM(Fact_Sales[Qty] * Fact_Sales[Price])` fail in DAX, and how do you fix it?",
        options: [
          "`SUM` cannot multiply; write `SUMX(Fact_Sales, Fact_Sales[Qty] * Fact_Sales[Price])`",
          "Change `SUM` to `COUNTROWS`",
          "Wrap it in `ALL()`",
          "Multiplication requires a Pie Chart"
        ],
        correctIndex: 0,
        explanation: "`SUM` only accepts a single column reference; `SUMX` creates Row Context so two columns can be multiplied row-by-row."
      }
    },
    {
      id: "iq-dax-3-2",
      question: "What is Context Transition in DAX, and what subtle bug occurs if you call a Measure inside a Calculated Column or `SUMX`?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor: "Understanding how `CALCULATE` (explicit or implicit around every Measure reference) converts Row Context into an equivalent Filter Context.",
      sampleAnswer: "Every DAX Measure has an **implicit `CALCULATE` wrapper** around it. When you evaluate a Measure inside a Row Context—such as calling `[Total Revenue]` inside a Calculated Column on `Dim_Customer` or inside `SUMX(Dim_Customer, [Total Revenue])`—`CALCULATE` performs **Context Transition**: it turns every column value of the current row into an active Filter Context! That is why a Calculated Column on `Dim_Customer` written as `Customer Lifetime Spend = [Total Revenue]` returns that specific customer's spend, whereas `SUM(Fact_Sales[Revenue])` directly without `CALCULATE` would return the grand total of all customers on every row!",
      keyPoints: [
        "Context Transition = `CALCULATE` converting an active Row Context into an equivalent Filter Context.",
        "Every Measure call has an implicit `CALCULATE` around it; bare `SUM(...)` in a Calculated Column does NOT.",
        "Avoid calling Context Transition inside `SUMX` over huge Fact tables with duplicate rows—it is slow and can misaggregate duplicates."
      ],
      followUpTip: "Highlighting the difference between `[Total Revenue]` vs. `SUM(Fact_Sales[Revenue])` inside a `Dim_Customer` Calculated Column is a classic senior DAX differentiator.",
      quickCheck: {
        prompt: "In `Dim_Customer`, you add a Calculated Column: `Col A = SUM(Fact_Sales[Revenue])` vs `Col B = [Total Revenue]` (where `[Total Revenue] = SUM(Fact_Sales[Revenue])`). What do they return?",
        options: [
          "Both return each customer's individual revenue",
          "`Col A` repeats the global Grand Total on every row; `Col B` triggers Context Transition and returns each customer's revenue",
          "Both throw a syntax error",
          "`Col A` returns 0 and `Col B` returns the Grand Total"
        ],
        correctIndex: 1,
        explanation: "A Measure reference (`[Total Revenue]`) includes an implicit `CALCULATE`, triggering Context Transition from the `Dim_Customer` row to `Fact_Sales`."
      }
    }
  ],

  "dax/filter-context": [
    {
      id: "iq-dax-4-1",
      question: "Explain Filter Context in DAX and trace how Power BI evaluates a single cell inside a Matrix visual.",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor: "Clear mental model of how Slicers, Matrix rows/columns, Page/Report filters, and `1:*` relationships combine before a Measure executes.",
      sampleAnswer: "**Filter Context** is the complete set of active filters applied to the data model *before* a Measure runs. Suppose a Matrix has `Dim_Product[Category]` on rows, `Dim_Date[Year]` on columns, and a Slicer set to `Dim_Store[Country] = \"Canada\"`. For the cell `(Bikes, 2026)`, Power BI builds a combined Filter Context of `Category = \"Bikes\"` AND `Year = 2026` AND `Country = \"Canada\"`, propagates those filters down the `1:*` relationships into `Fact_Sales`, and *only then* evaluates `[Total Revenue]` over the surviving rows.",
      keyPoints: [
        "Filter Context comes from Slicers, Visual rows/columns/axes, Cross-highlighting, and the Filters pane.",
        "Filters apply to the model and propagate `1 -> *` BEFORE the Measure aggregates.",
        "One clean `[Total Revenue]` measure adapts automatically to every cell and visual."
      ],
      quickCheck: {
        prompt: "In a Matrix with `Region` on rows, `Year` on columns, and a Slicer set to `Category = \"Electronics\"`, what is the Filter Context for the `(West, 2026)` cell?",
        options: [
          "Only `Region = \"West\"`",
          "`Region = \"West\"`, `Year = 2026`, AND `Category = \"Electronics\"` combined",
          "All rows in `Fact_Sales` unfiltered",
          "Only the Slicer filter applies"
        ],
        correctIndex: 1,
        explanation: "All active visual coordinates, slicers, and Filters pane selections intersect to form the cell's Filter Context."
      }
    },
    {
      id: "iq-dax-4-2",
      question: "A beginner writes 12 separate measures (`Jan Sales`, `Feb Sales`, ..., `Dec Sales`) to show monthly revenue in a report. Why is this an anti-pattern, and how should it be redesigned?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Leveraging Filter Context + Star Schema `Dim_Date` instead of hardcoding measures per slice.",
      sampleAnswer: "Hardcoding 12 measures duplicates logic, clutters the model, and breaks if users want weekly or quarterly views. Instead, write **one** base measure `Total Sales = SUM(Fact_Sales[Revenue])`, link `Dim_Date[Date]` to `Fact_Sales[Order_Date]`, and drag `Dim_Date[Month]` onto a chart axis or Matrix column. Filter Context automatically slices `[Total Sales]` for every month, quarter, and year dynamically.",
      keyPoints: [
        "Let Dimension attributes (`Dim_Date[Month]`, `Dim_Region[Country]`) do the slicing via Filter Context.",
        "Keep base measures generic (`[Total Revenue]`) and reusable across all visuals."
      ]
    }
  ],

  "dax/sum-sumx-average-count": [
    {
      id: "iq-dax-5-1",
      question: "Compare `COUNT`, `COUNTA`, `COUNTBLANK`, `COUNTROWS`, and `DISTINCTCOUNT`—which one should you default to for counting transactions?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor: "Knowing `COUNTROWS(Fact_Table)` is the clearest, fastest, blank-safe way to count table rows, and knowing `COUNT` vs `COUNTA` limits.",
      sampleAnswer: "For counting transactions/rows in a Fact table, I always use **`COUNTROWS(Fact_Sales)`**. Unlike `COUNT(col)` (which only counts non-blank numbers/dates) or `COUNTA(col)` (which counts non-blank values of any type except booleans), `COUNTROWS` counts every physical row regardless of nulls, reads better, and lets VertiPaq read table metadata directly. When counting unique entities—like unique buyers or unique orders on a line-item table—I use **`DISTINCTCOUNT(Fact_Sales[Order_ID])`** (or `DISTINCTCOUNTNOBLANK` to exclude blanks).",
      keyPoints: [
        "`COUNTROWS(Table)` is the standard for counting table rows (faster, clearer, includes rows with blanks in non-key columns).",
        "`COUNT` ignores text/blanks; `COUNTBLANK` counts blanks specifically.",
        "`DISTINCTCOUNT` counts unique entities (and counts BLANK as 1 unless `DISTINCTCOUNTNOBLANK` is used)."
      ],
      quickCheck: {
        prompt: "Which DAX expression is best practice for counting the total number of transaction lines in `Fact_Sales`?",
        options: [
          "`COUNT(Fact_Sales[Discount_Code])`",
          "`COUNTROWS(Fact_Sales)`",
          "`SUM(Fact_Sales[Order_ID])`",
          "`MAX(Fact_Sales[Order_ID])`"
        ],
        correctIndex: 1,
        explanation: "`COUNTROWS(Fact_Sales)` counts every row cleanly without accidentally skipping rows where a column is blank."
      }
    },
    {
      id: "iq-dax-5-2",
      question: "Your `Fact_OrderLines` table has multiple rows per `Order_ID` (one row per product line). Why does `AVERAGE(Fact_OrderLines[Line_Total])` give the wrong Average Order Value (AOV), and how do you compute true AOV in DAX?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Granularity awareness (`Line` grain vs. `Order` grain) and using `DIVIDE` or `AVERAGEX(VALUES(...), ...)`.",
      sampleAnswer: "`AVERAGE(Fact_OrderLines[Line_Total])` calculates average revenue *per line item*, not per order! If an order has 3 items (\$20, \$30, \$50), the average line is \$33.33, whereas the order value is \$100. To compute true Average Order Value (AOV), either use `AOV = DIVIDE([Total Revenue], DISTINCTCOUNT(Fact_OrderLines[Order_ID]))` or iterate over unique orders with `AVERAGEX(VALUES(Fact_OrderLines[Order_ID]), [Total Revenue])`—both divide total revenue by unique orders cleanly.",
      keyPoints: [
        "Always check Fact table grain (`Order_Line` vs `Order`) before calling `AVERAGE()`.",
        "Use `DIVIDE([Total Revenue], DISTINCTCOUNT(Fact_OrderLines[Order_ID]))` or `AVERAGEX(VALUES(Order_ID), [Total Revenue])`."
      ],
      quickCheck: {
        prompt: "In an `OrderLines` table where one `Order_ID` can span 4 rows, which formula returns true Average Order Value (revenue per unique order)?",
        options: [
          "`AVERAGE(OrderLines[Line_Revenue])`",
          "`AVERAGEX(VALUES(OrderLines[Order_ID]), [Total Revenue])`",
          "`SUM(OrderLines[Line_Revenue])`",
          "`COUNTROWS(OrderLines)`"
        ],
        correctIndex: 1,
        explanation: "`VALUES(OrderLines[Order_ID])` produces the distinct list of orders, and `AVERAGEX` computes `[Total Revenue]` per order before averaging."
      }
    }
  ],

  "dax/calculate": [
    {
      id: "iq-dax-6-1",
      question: "Explain what `CALCULATE` does in DAX and the exact order in which it evaluates its arguments.",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor: "Understanding that `CALCULATE` modifies Filter Context FIRST (including Context Transition if Row Context exists) BEFORE evaluating the expression.",
      sampleAnswer: "`CALCULATE(Expression, Filter1, Filter2, ...)` is the only DAX function that directly modifies the **Filter Context**. Crucially, it evaluates its filter arguments in the **original** outer Filter Context *first*, applies those new/overridden filters to build a modified Filter Context (also performing Context Transition if inside a Row Context), and **then** evaluates the `Expression` inside that new context. For example, `US Online Revenue = CALCULATE([Total Revenue], Dim_Region[Country] = \"USA\", Dim_Channel[Type] = \"Online\")` overrides any Region/Channel filters while preserving active Year or Category slicers.",
      keyPoints: [
        "Filter arguments are evaluated first, creating a new Filter Context; the Expression runs last.",
        "Simple column filters (`Col = \"Val\"`) override existing filters on that same column unless wrapped in `KEEPFILTERS()`.",
        "Preserves all other active slicers/filters not touched by `CALCULATE`."
      ],
      followUpTip: "Mention `KEEPFILTERS`—it shows you understand that `CALCULATE([Sales], Dim_Product[Color] = \"Red\")` overwrites a Color slicer rather than intersecting with it!",
      quickCheck: {
        prompt: "If a user selects `Country = \"Canada\"` in a Slicer, what does `USA Revenue = CALCULATE([Total Revenue], Dim_Region[Country] = \"USA\")` return?",
        options: [
          "BLANK(), because Canada AND USA cannot both be true",
          "USA Revenue, because `CALCULATE`'s filter on `Country` overrides the Slicer filter on that same column",
          "Canada Revenue",
          "A syntax error"
        ],
        correctIndex: 1,
        explanation: "By default, a `CALCULATE` column predicate replaces any outer filter on that column (unless wrapped in `KEEPFILTERS`)."
      }
    },
    {
      id: "iq-dax-6-2",
      question: "Why does `CALCULATE([Total Revenue], [Total Orders] > 5)` fail with an error, and how should you write it properly?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Knowing that simple `CALCULATE` filter arguments are syntax sugar for `FILTER(ALL(Col), ...)` and cannot directly reference a Measure without `FILTER()`.",
      sampleAnswer: "A boolean filter argument inside `CALCULATE` like `Dim_Customer[Tier] = \"VIP\"` is actually shorthand for `FILTER(ALL(Dim_Customer[Tier]), Dim_Customer[Tier] = \"VIP\")`, which only supports comparing a single column to a constant. You cannot reference a **Measure** like `[Total Orders]` or compare two columns directly inside that shorthand. To filter by a Measure, wrap a small table/column in `FILTER()`, e.g.: `CALCULATE([Total Revenue], FILTER(VALUES(Dim_Customer[Customer_ID]), [Total Orders] > 5))`.",
      keyPoints: [
        "Boolean shorthand in `CALCULATE` only works for `Column = Constant` (no Measures or two-column comparisons).",
        "Use `FILTER(VALUES(KeyColumn), [Measure] > N)` or `FILTER(Dim_Table, ...)` for Measure-based conditions."
      ],
      quickCheck: {
        prompt: "Which of these is VALID DAX syntax inside `CALCULATE`?",
        options: [
          "`CALCULATE([Total Revenue], [Total Orders] > 10)`",
          "`CALCULATE([Total Revenue], Fact_Sales[Price] > Fact_Sales[Cost])`",
          "`CALCULATE([Total Revenue], FILTER(Dim_Product, [Total Orders] > 10))`",
          "`CALCULATE([Total Revenue], SUM(Fact_Sales[Qty]) > 5)`"
        ],
        correctIndex: 2,
        explanation: "Filtering by a Measure requires passing a table expression like `FILTER(Dim_Product, ...)` into `CALCULATE`."
      }
    }
  ],

  "dax/filter": [
    {
      id: "iq-dax-7-1",
      question: "What does the `FILTER()` function return, and why is `FILTER(Fact_Sales, ...)` inside `CALCULATE` usually a performance anti-pattern?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Understanding `FILTER` as a row-by-row table iterator and knowing to filter Dimension columns or `VALUES()` instead of huge Fact tables.",
      sampleAnswer: "`FILTER(Table, Condition)` is an iterator that returns a virtual **table** containing only the rows that pass `Condition`. Calling `CALCULATE([Total Revenue], FILTER(Fact_Sales, Fact_Sales[Quantity] > 2))` forces DAX to materialize and scan every single row of a multi-million-row Fact table (and can even change filter semantics on all columns of `Fact_Sales`). For simple column checks, always write `CALCULATE([Total Revenue], Fact_Sales[Quantity] > 2)` directly so VertiPaq filters just that compressed column. Only use `FILTER()` for Measure conditions or two-column comparisons—and pass the smallest possible table (`Dim_Product`, or `VALUES(Fact_Sales[Quantity])`).",
      keyPoints: [
        "`FILTER` returns a Table, not a scalar value.",
        "Never wrap an entire Fact table in `FILTER(Fact_Sales, ...)` for a simple column equality—use `CALCULATE([Measure], Col = Val)`.",
        "When comparing two columns or filtering by a Measure, iterate over a small Dimension or `VALUES(...)`."
      ],
      quickCheck: {
        prompt: "You want revenue only for orders where `Unit_Price > 100`. Which DAX measure is fastest and cleanest?",
        options: [
          "`CALCULATE([Total Revenue], FILTER(Fact_Sales, Fact_Sales[Unit_Price] > 100))`",
          "`CALCULATE([Total Revenue], Fact_Sales[Unit_Price] > 100)`",
          "`CALCULATE([Total Revenue], FILTER(ALL(Fact_Sales), Fact_Sales[Unit_Price] > 100))`",
          "`SUMX(Fact_Sales, Fact_Sales[Unit_Price] > 100)`"
        ],
        correctIndex: 1,
        explanation: "A direct column predicate filters just `Unit_Price` via VertiPaq's compressed column index without scanning the entire Fact table."
      }
    },
    {
      id: "iq-dax-7-2",
      question: "Write a DAX measure to calculate total revenue coming only from 'High-Value Customers' whose total revenue in the current period exceeds \$1,000.",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Correct composition of `CALCULATE`, `FILTER`, and `Dim_Customer` (or `VALUES`) with an existing Measure.",
      sampleAnswer: "Because the filter depends on a Measure (`[Total Revenue] > 1000`), I use `FILTER` over `Dim_Customer` inside `CALCULATE`:\n```dax\nHigh Value Customer Revenue =\nCALCULATE (\n    [Total Revenue],\n    FILTER (\n        Dim_Customer,\n        [Total Revenue] > 1000\n    )\n)\n```\nFor each customer visible in the current Filter Context, `[Total Revenue]` triggers Context Transition; customers above \$1,000 are kept in the virtual table, and `CALCULATE` sums `[Total Revenue]` across only those qualifying customers.",
      keyPoints: [
        "Iterate over `Dim_Customer` (or `VALUES(Fact_Sales[Customer_ID])`), not `Fact_Sales`.",
        "Inside `FILTER`, `[Total Revenue]` evaluates per customer via Context Transition.",
        "Note that `FILTER(Dim_Customer, ...)` respects outer slicers like `Year` or `Region`."
      ],
      quickCheck: {
        prompt: "In `CALCULATE([Total Revenue], FILTER(Dim_Customer, [Total Revenue] > 1000))`, if a user selects `Year = 2026` in a Slicer, which customers are evaluated inside `FILTER`?",
        options: [
          "All customers across all years, ignoring the Slicer",
          "Only customers whose 2026 revenue exceeds $1,000 (because `Dim_Customer` evaluates `[Total Revenue]` under `Year = 2026`)",
          "Only customers from 2025",
          "It throws a circular dependency error"
        ],
        correctIndex: 1,
        explanation: "`FILTER(Dim_Customer, ...)` runs inside the existing Filter Context (`Year = 2026`), so `[Total Revenue] > 1000` is tested for 2026."
      }
    }
  ],

  "dax/all-and-allexcept": [
    {
      id: "iq-dax-8-1",
      question: "Compare `ALL`, `ALLSELECTED`, and `ALLEXCEPT` when calculating `% of Total` in Power BI.",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor: "Precise behavior of each filter-removal modifier when slicers or nested matrix hierarchies are active.",
      sampleAnswer: "`ALL(Dim_Product)` removes *all* filters on `Dim_Product` (both from the chart axis and any `Dim_Product` slicers), giving the true `% of All Products`. `ALLSELECTED(Dim_Product)` removes only the *inner visual filter* (e.g., the current Matrix row) while **preserving outer slicers**—so if a user checks `'Electronics'` and `'Furniture'` in a slicer, `% Share` adds up to 100% of their selected items! `ALLEXCEPT(Dim_Store, Dim_Store[Region])` removes all filters on `Dim_Store` *except* `Region`, which is useful for calculating `% of Regional Sales` inside a City or Store matrix.",
      keyPoints: [
        "`ALL(Table)` = ignores all filters on that table (visual + slicers).",
        "`ALLSELECTED(Table)` = ignores inner visual row/bar filters while keeping outer Slicer selections (`100%` of visible items).",
        "`ALLEXCEPT(Table, ColToKeep)` = clears every filter on `Table` except the listed column(s)."
      ],
      followUpTip: "Always specify the Dimension table/column (`ALL(Dim_Product)` or `ALL(Dim_Product[Category])`) rather than `ALL(Fact_Sales)` unless you truly want to wipe out Date, Region, and Customer slicers too!",
      quickCheck: {
        prompt: "You build a Category bar chart with a `Category` Slicer on the page. When a user selects 3 out of 5 categories, you want the percentages of those 3 bars to sum to 100%. Which function should the denominator use?",
        options: [
          "`ALL(Fact_Sales)`",
          "`ALL(Dim_Product[Category])`",
          "`ALLSELECTED(Dim_Product[Category])`",
          "`ALLEXCEPT(Dim_Product, Dim_Product[Brand])`"
        ],
        correctIndex: 2,
        explanation: "`ALLSELECTED` clears the individual bar's filter while respecting the outer `Category` Slicer selection."
      }
    },
    {
      id: "iq-dax-8-2",
      question: "A stakeholder looks at your `% of Region Sales` matrix (`Region` -> `City` rows) and says the `%` column works at the City level, but every Region row shows something unexpected when a `Store_Type` slicer is active. Why does `ALLEXCEPT` sometimes surprise people?",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor: "Knowing that `ALLEXCEPT(Dim_Store, Dim_Store[Region])` ALSO clears slicers on other `Dim_Store` columns (`Store_Type`), vs. using `ALL(Dim_Store[City])` or `REMOVEFILTERS`.",
      sampleAnswer: "`ALLEXCEPT(Dim_Store, Dim_Store[Region])` clears *every* column filter on `Dim_Store` except `Region`—which means it silently wipes out any Slicer on `Dim_Store[Store_Type]` or `Dim_Store[Manager]` too! When you only want to ignore `City` (and `Store_Name`) while respecting other slicers on `Dim_Store`, it is much safer to write `CALCULATE([Total Revenue], REMOVEFILTERS(Dim_Store[City], Dim_Store[Store_Name]))` (or `ALL(Dim_Store[City])`). Note also that modern DAX recommends `REMOVEFILTERS()` inside `CALCULATE` because its name makes its filter-clearing intent unambiguous.",
      keyPoints: [
        "`ALLEXCEPT` removes filters on ALL other columns of that table, including Slicers on other attributes.",
        "Explicitly targeting columns with `ALL(Col1, Col2)` or `REMOVEFILTERS(Col1, Col2)` avoids wiping unrelated slicers."
      ],
      quickCheck: {
        prompt: "Inside `CALCULATE()`, which modern DAX function is an alias specifically designed to clarify that you are removing filters (and cannot be used as a table expression)?",
        options: [
          "`REMOVEFILTERS()`",
          "`KEEPFILTERS()`",
          "`DISTINCT()`",
          "`VALUES()`"
        ],
        correctIndex: 0,
        explanation: "`REMOVEFILTERS()` acts identically to `ALL()` when used as a `CALCULATE` modifier, making intent crystal clear."
      }
    }
  ],

  "dax/related-and-relatedtable": [
    {
      id: "iq-dax-9-1",
      question: "How do `RELATED` and `RELATEDTABLE` differ in direction and return type, and what two prerequisites do they need?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor: "Cardinality direction (`* -> 1` vs `1 -> *`), scalar vs table return, and requiring both an active relationship and Row Context.",
      sampleAnswer: "`RELATED(Dim[Column])` travels from the **Many (`*`) side up to the One (`1`) side** along an active relationship and returns a **single scalar value**—for instance, inside `SUMX(Fact_Sales, Fact_Sales[Qty] * RELATED(Dim_Product[Unit_Cost]))`. `RELATEDTABLE(Fact)` travels from the **One (`1`) side down to the Many (`*`) side** and returns a **table** of all matching rows—for instance, `COUNTROWS(RELATEDTABLE(Fact_Sales))` inside a Calculated Column on `Dim_Customer`. Both functions require (1) an active relationship in Model View and (2) an active **Row Context**.",
      keyPoints: [
        "`RELATED` = Many (`*`) -> One (`1`), returns 1 scalar value.",
        "`RELATEDTABLE` = One (`1`) -> Many (`*`), returns a filtered table of matching rows.",
        "Both require an active relationship AND Row Context (`SUMX` or Calculated Column)."
      ],
      quickCheck: {
        prompt: "You are creating a Calculated Column inside `Dim_Product` (the `1` side) to count how many sales rows each product has in `Fact_Sales` (`*` side). Which expression works?",
        options: [
          "`COUNTROWS(RELATED(Fact_Sales))`",
          "`COUNTROWS(RELATEDTABLE(Fact_Sales))`",
          "`RELATED(Fact_Sales[Order_ID])`",
          "`SUM(Fact_Sales[Order_ID])`"
        ],
        correctIndex: 1,
        explanation: "Going from the `1` side (`Dim_Product`) to the `*` side (`Fact_Sales`) requires `RELATEDTABLE`."
      }
    },
    {
      id: "iq-dax-9-2",
      question: "A Fact table has `Quantity`, and `Dim_Product` has `Unit_Cost`. Would you add a `Line_Cost` Calculated Column in `Fact_Sales` using `RELATED`, or compute `Total Cost` directly in a Measure?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Memory efficiency—preferring `SUMX` + `RELATED` in a Measure over adding stored Calculated Columns to large Fact tables.",
      sampleAnswer: "I compute it directly as a Measure:\n```dax\nTotal Cost =\nSUMX (\n    Fact_Sales,\n    Fact_Sales[Quantity] * RELATED ( Dim_Product[Unit_Cost] )\n)\n```\nAdding a `Line_Cost` Calculated Column to a 5-million-row Fact table bloats RAM and refresh time with high-cardinality decimal values. Computing it on-the-fly with `SUMX` + `RELATED` keeps the Fact table lean unless query profiling shows a performance bottleneck on a massive table (in which case multiplying in Power Query/SQL upstream is best).",
      keyPoints: [
        "Use `SUMX(Fact_Sales, Fact_Sales[Qty] * RELATED(Dim_Product[Cost]))` in a Measure to avoid Fact table bloat.",
        "If `SUMX` over tens of millions of rows becomes slow, pre-compute `Line_Cost` upstream in SQL/Power Query rather than DAX."
      ],
      quickCheck: {
        prompt: "Why does writing `Total Cost = Fact_Sales[Quantity] * RELATED(Dim_Product[Unit_Cost])` directly as a Measure (without `SUMX`) fail?",
        options: [
          "`RELATED` cannot cross from `Fact_Sales` to `Dim_Product`",
          "A bare Measure has Filter Context, not Row Context—`SUMX` is needed to create Row Context for `RELATED`",
          "`Dim_Product` must be on the `*` side",
          "Multiplication is forbidden in Measures"
        ],
        correctIndex: 1,
        explanation: "`RELATED` requires Row Context, which `SUMX` provides while iterating over `Fact_Sales`."
      }
    }
  ],

  "dax/distinctcount": [
    {
      id: "iq-dax-10-1",
      question: "To measure 'Active Customers Who Ordered', should you write `DISTINCTCOUNT(Dim_Customer[Customer_ID])` or `DISTINCTCOUNT(Fact_Sales[Customer_ID])`? Explain why.",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Filter propagation (`Dim -> Fact`) and knowing that Dimension counts stay unfiltered when slicing by Fact attributes or Date.",
      sampleAnswer: "Always use **`DISTINCTCOUNT(Fact_Sales[Customer_ID])`**! In a Star Schema, filters flow `Dim_Date -> Fact_Sales` and `Dim_Product -> Fact_Sales`, NOT upward from `Fact_Sales` to `Dim_Customer`. If you run `DISTINCTCOUNT(Dim_Customer[Customer_ID])`, selecting `Year = 2026` or `Category = \"Bikes\"` will STILL count every customer in the master `Dim_Customer` table—even those who never bought anything in 2026! Counting the foreign key in `Fact_Sales` ensures you count only customers who actually transacted under the active filters.",
      keyPoints: [
        "Count the Fact foreign key (`Fact_Sales[Customer_ID]`) so Date/Product slicers filter the count properly.",
        "`DISTINCTCOUNT(Dim_Customer[Customer_ID])` ignores `Fact_Sales` and `Dim_Date` filters under single-direction relationships."
      ],
      quickCheck: {
        prompt: "You place `Customers = DISTINCTCOUNT(Dim_Customer[Customer_ID])` in a table sliced by `Dim_Date[Year]`, and every year shows the exact same total (5,000). Why?",
        options: [
          "Single-direction filters from `Dim_Date` filter `Fact_Sales`, not `Dim_Customer`—you should count `Fact_Sales[Customer_ID]`",
          "`DISTINCTCOUNT` ignores all slicers",
          "You need `COUNTROWS(Dim_Customer)` instead",
          "`Dim_Date` has duplicate dates"
        ],
        correctIndex: 0,
        explanation: "Because filters don't propagate backward from `Fact_Sales` to `Dim_Customer`, `Dim_Customer` remains unfiltered by `Dim_Date`."
      }
    },
    {
      id: "iq-dax-10-2",
      question: "What is the subtle difference between `DISTINCTCOUNT` and `DISTINCTCOUNTNOBLANK`, and what performance tip applies to `DISTINCTCOUNT` on massive tables?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Blank handling (`BLANK` counted as 1 vs 0) and VertiPaq cardinality awareness.",
      sampleAnswer: "`DISTINCTCOUNT` includes `BLANK` as 1 distinct value if any row contains a blank—so if 500 guest checkouts have a blank `Customer_ID`, `DISTINCTCOUNT` adds +1 to your active customer count. `DISTINCTCOUNTNOBLANK` excludes `BLANK` automatically, matching SQL's `COUNT(DISTINCT col)`. Performance-wise, `DISTINCTCOUNT` on a 50M-row column with millions of unique IDs is expensive in VertiPaq; sorting or partitioning properly—or counting `Order_ID` in a dedicated order-header table rather than a huge line-item table—keeps queries fast.",
      keyPoints: [
        "`DISTINCTCOUNT` counts `BLANK` as 1 distinct value; `DISTINCTCOUNTNOBLANK` skips `BLANK`.",
        "Guest/unassigned transactions with blank IDs can inflate `DISTINCTCOUNT` by 1."
      ],
      quickCheck: {
        prompt: "A `Customer_ID` column contains `C1`, `C2`, `C2`, and `BLANK`. What do `DISTINCTCOUNT` and `DISTINCTCOUNTNOBLANK` return respectively?",
        options: [
          "2 and 2",
          "3 and 2",
          "4 and 3",
          "2 and 3"
        ],
        correctIndex: 1,
        explanation: "`DISTINCTCOUNT` counts `C1`, `C2`, and `BLANK` (= 3); `DISTINCTCOUNTNOBLANK` ignores `BLANK` (= 2)."
      }
    }
  ],

  "dax/divide": [
    {
      id: "iq-dax-11-1",
      question: "Why is `DIVIDE(Numerator, Denominator)` strongly preferred over using the `/` operator in DAX, and what should you pass as the 3rd argument?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Safe zero-division handling (`BLANK()` vs `Infinity`) and understanding why `BLANK()` is usually better than `0` in charts/tables.",
      sampleAnswer: "In DAX, `a / 0` returns `Infinity` (or `NaN` for `0 / 0`), which breaks KPI cards and conditional formatting. **`DIVIDE(Numerator, Denominator, [AlternateResult])`** automatically checks for zero or blank denominators and safely returns `BLANK()` by default—faster and cleaner than writing `IF([Denom] = 0, BLANK(), [Num] / [Denom])`. I usually omit the 3rd argument (leaving the default `BLANK()`) in Matrices and charts so products with zero sales don't crowd the visual with `0.0%` rows, and only pass `0` when stakeholders explicitly want zeros displayed.",
      keyPoints: [
        "`DIVIDE` prevents `Infinity` and `NaN` errors on zero/blank denominators.",
        "Omitting the 3rd argument returns `BLANK()`, allowing Power BI visuals to hide irrelevant zero rows cleanly.",
        "Pass `0` as the 3rd argument only when a KPI card or table specifically needs `0%` displayed."
      ],
      quickCheck: {
        prompt: "What does `DIVIDE([Total Profit], [Total Revenue])` return for a category where `[Total Revenue]` is `0` or `BLANK`?",
        options: [
          "`Infinity`",
          "`0`",
          "`BLANK()`",
          "A syntax error"
        ],
        correctIndex: 2,
        explanation: "When the optional 3rd `AlternateResult` argument is omitted, `DIVIDE` returns `BLANK()` on division by zero."
      }
    },
    {
      id: "iq-dax-11-2",
      question: "Look at this DAX measure: `YoY % = DIVIDE([Sales] - [Sales PY], [Sales PY], 0)`. Why might passing `0` as the 3rd argument mislead executives on a line chart?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Analytical nuance between `0%` growth (flat performance) vs. `BLANK()` (no prior year data exists).",
      sampleAnswer: "In the company's first year of operation (e.g., 2024), `[Sales PY]` is `BLANK()`. If you pass `0` as the fallback, the line chart plots `0.0% YoY Growth` across all of 2024—implying sales were flat compared to 2023 when in reality 2023 didn't exist! Leaving out the 3rd argument (`DIVIDE([Sales] - [Sales PY], [Sales PY])`) returns `BLANK()`, so Power BI naturally omits 2024 from the YoY line chart instead of plotting misleading zeros.",
      keyPoints: [
        "`0%` means 'no change from prior period', whereas `BLANK()` means 'not applicable / no prior baseline'.",
        "Keep the default `BLANK()` for YoY/MoM growth lines so missing baseline years aren't plotted as 0%."
      ],
      quickCheck: {
        prompt: "Why is omitting the 3rd argument in `DIVIDE([Sales] - [Sales PY], [Sales PY])` better for a multi-year YoY Growth % chart?",
        options: [
          "So the earliest year with no prior baseline returns `BLANK()` instead of plotting a misleading `0%` growth line",
          "Because `DIVIDE` does not accept 3 arguments",
          "To force Power BI to compute `Infinity`",
          "To convert percentages into currency"
        ],
        correctIndex: 0,
        explanation: "`BLANK()` hides periods with no prior-year denominator rather than falsely reporting 0% growth."
      }
    }
  ],

  "dax/if-and-switch": [
    {
      id: "iq-dax-12-1",
      question: "Why do DAX developers prefer `SWITCH(TRUE(), ...)` over nested `IF()` statements, and how does evaluation order work?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor: "Clean DAX style, top-to-bottom short-circuit evaluation, and matching `SWITCH` syntax.",
      sampleAnswer: "Nested `IF(a, 1, IF(b, 2, IF(c, 3, 4)))` quickly becomes unreadable and error-prone with mismatched parentheses. `SWITCH(TRUE(), cond1, res1, cond2, res2, fallback)` evaluates conditions strictly **top-to-bottom** and returns the result of the **first condition that evaluates to `TRUE`**, using short-circuiting so subsequent branches don't execute once a match is found. Note that when ordering numeric thresholds descending (`>= 0.25`, then `>= 0.15`), you don't need redundant upper bounds like `&& [Margin] < 0.25`.",
      keyPoints: [
        "`SWITCH(TRUE(), ...)` replaces nested `IF`s with flat, readable multi-branch logic.",
        "Evaluates top-to-bottom and short-circuits on the first `TRUE` match.",
        "Watch data types: all return branches in `IF`/`SWITCH` should share a compatible type (don't mix numbers and text strings unless formatting as text)."
      ],
      quickCheck: {
        prompt: "In `SWITCH(TRUE(), [Score] >= 90, \"A\", [Score] >= 80, \"B\", \"C\")`, what is returned when `[Score]` is `95`?",
        options: [
          "`\"B\"`",
          "`\"A\"`, because `SWITCH` stops at the first `TRUE` condition from top to bottom",
          "`\"AB\"`",
          "`\"C\"`"
        ],
        correctIndex: 1,
        explanation: "`SWITCH(TRUE(), ...)` short-circuits at the very first matching condition (`[Score] >= 90`)."
      }
    },
    {
      id: "iq-dax-12-2",
      question: "Write a DAX `SWITCH` measure that dynamically drives KPI status colours (Green, Amber, Red) for Conditional Formatting across multiple cards and tables.",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Practical BI pattern: centralizing threshold colour logic in one reusable DAX measure returning hex codes.",
      sampleAnswer: "```dax\nMargin Status Hex =\nVAR Margin = [Profit Margin %]\nRETURN\nSWITCH (\n    TRUE (),\n    ISBLANK ( Margin ), \"#94A3B8\",\n    Margin >= 0.25, \"#10B981\",   -- Green (Healthy)\n    Margin >= 0.15, \"#F59E0B\",   -- Amber (Watch)\n    \"#EF4444\"                    -- Red (Below target)\n)\n```\nChecking `ISBLANK(Margin)` first ensures empty cells stay neutral grey instead of turning red (`BLANK() < 0.15` evaluates false/0 in comparisons!). Then I bind `[Margin Status Hex]` in Conditional Formatting (`fx -> Format style: Field value`) so updating thresholds once updates every visual automatically.",
      keyPoints: [
        "Guard against `ISBLANK()` first so missing data doesn't fall into the Red fallback (`BLANK()` behaves like `0` in `<` comparisons!).",
        "Centralize thresholds in one measure and bind via `fx -> Field value`."
      ],
      quickCheck: {
        prompt: "Why is it important to put `ISBLANK([Margin %])` as the first branch in a `SWITCH(TRUE(), ...)` colour measure?",
        options: [
          "`BLANK()` evaluates to `0` in numeric comparisons, which would otherwise colour missing data Red",
          "`SWITCH` errors on `BLANK()`",
          "It converts hex codes to RGB",
          "It speeds up Power Query"
        ],
        correctIndex: 0,
        explanation: "In DAX, `BLANK() >= 0.15` is `FALSE`, so missing values fall through to the Red fallback unless `ISBLANK()` is handled first."
      }
    }
  ],

  "dax/time-intelligence": [
    {
      id: "iq-dax-13-1",
      question: "What are the three mandatory setup requirements before DAX Time Intelligence functions (`TOTALYTD`, `SAMEPERIODLASTYEAR`, `DATEADD`) will work reliably?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor: "Knowing the exact calendar table contract in DAX: contiguous dates, Mark as Date Table, and passing `Dim_Date[Date]`.",
      sampleAnswer: "DAX Time Intelligence relies on three strict rules: (1) You must have a dedicated **`Dim_Date` table** containing **every single calendar day continuously** with no gaps and no duplicates (spanning full Jan 1–Dec 31 or fiscal years); (2) You must mark it via **Table tools -> Mark as date table** (which validates uniqueness/continuity and disables hidden auto date hierarchies); (3) You must connect `Dim_Date[Date]` (`1`) to `Fact_Sales[Order_Date]` (`*`) and always pass **`Dim_Date[Date]`**—never `Fact_Sales[Order_Date]`—into Time Intelligence functions.",
      keyPoints: [
        "Continuous daily `Dim_Date` with zero gaps and zero duplicates.",
        "Marked as Date Table in Power BI.",
        "Always pass `Dim_Date[Date]` (the Dimension key), never `Fact_Sales[Order_Date]`."
      ],
      quickCheck: {
        prompt: "Why do Time Intelligence functions like `SAMEPERIODLASTYEAR` break if you pass `Fact_Sales[Order_Date]` instead of `Dim_Date[Date]`?",
        options: [
          "`Fact_Sales[Order_Date]` has gaps on days with no sales and duplicate dates across multiple orders",
          "`Fact_Sales` cannot contain dates",
          "`SAMEPERIODLASTYEAR` only accepts text columns",
          "It doubles the number of rows"
        ],
        correctIndex: 0,
        explanation: "Time Intelligence algorithms require a unique, gap-free calendar column (`Dim_Date[Date]`)."
      }
    },
    {
      id: "iq-dax-13-2",
      question: "If a user filters `Fact_Sales` by `Dim_Date[Date]`, why does `Mark as date table` matter internally when `Fact_Sales` links to `Dim_Date` by an integer `DateKey` (like `20260315`)?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor: "Deep engine knowledge: implicit `ALL(Dim_Date)` added by `CALCULATE` when the relationship column is not `Date` datatype.",
      sampleAnswer: "When `Dim_Date` connects to `Fact_Sales` via a `Date`-typed column, DAX Time Intelligence automatically adds an internal `ALL(Dim_Date)` when shifting date windows. However, in Star Schemas where the relationship joins on an integer `DateKey` (`20260315`), DAX does *not* automatically clear filters on other `Dim_Date` columns (like `Year` or `Month`) unless the table is explicitly **Marked as a Date Table**! Marking `Dim_Date` tells the engine to apply that implicit `ALL(Dim_Date)` cleanly even when joining on an integer surrogate key.",
      keyPoints: [
        "Marking as Date Table guarantees Time Intelligence clears outer `Year`/`Month` filters properly, even with integer `DateKey` joins.",
        "Also disables Power BI's hidden local Auto Date/Time tables on that column."
      ]
    }
  ],

  "dax/ytd-mtd-and-qtd": [
    {
      id: "iq-dax-14-1",
      question: "Write DAX measures for Revenue YTD, QTD, MTD, and a Fiscal Year-to-Date ending March 31. How does `TOTALYTD` work under the hood?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Fluency in `TOTALYTD`/`TOTALQTD`/`TOTALMTD`, the 3rd fiscal year-end argument, and knowing `CALCULATE(..., DATESYTD(...))` equivalence.",
      sampleAnswer: "```dax\nRevenue YTD  = TOTALYTD ( [Total Revenue], Dim_Date[Date] )\nRevenue QTD  = TOTALQTD ( [Total Revenue], Dim_Date[Date] )\nRevenue MTD  = TOTALMTD ( [Total Revenue], Dim_Date[Date] )\nRevenue FYTD = TOTALYTD ( [Total Revenue], Dim_Date[Date], \"03-31\" )\n```\nUnder the hood, `TOTALYTD([Total Revenue], Dim_Date[Date])` is syntax sugar for `CALCULATE([Total Revenue], DATESYTD(Dim_Date[Date]))`. Notice `TOTALYTD` also accepts an optional filter expression as its 3rd argument (or 4th if a fiscal year-end string is provided). If your `Dim_Date` includes future dates beyond today's actual sales, wrap YTD in an `IF(MAX(Dim_Date[Date]) <= TODAY(), ...)` check so future months don't repeat the current YTD flatline.",
      keyPoints: [
        "`TOTALYTD`, `TOTALQTD`, `TOTALMTD` reset at each new year, quarter, and month.",
        "Pass `\"03-31\"` or `\"06-30\"` for non-December fiscal year-ends.",
        "`TOTALYTD(expr, dates)` is equivalent to `CALCULATE(expr, DATESYTD(dates))`."
      ],
      followUpTip: "Mentioning the 'future dates flatline' problem (when `Dim_Date` runs through Dec 31 and today is May) is a standout practical detail.",
      quickCheck: {
        prompt: "If your company's fiscal year runs July 1 to June 30, how do you configure `TOTALYTD`?",
        options: [
          "`TOTALYTD([Total Revenue], Dim_Date[Date], \"07-01\")`",
          "`TOTALYTD([Total Revenue], Dim_Date[Date], \"06-30\")`",
          "`TOTALQTD([Total Revenue], Dim_Date[Date])`",
          "Subtract 6 months manually"
        ],
        correctIndex: 1,
        explanation: "The fiscal year-end parameter specifies the **last day** of the fiscal year (`\"06-30\"` for a July–June fiscal year)."
      }
    },
    {
      id: "iq-dax-14-2",
      question: "A stakeholder looks at a KPI card for `Revenue YTD` when *no Year is selected* in the slicer (`Dim_Date` covers 2024–2026) and asks why the number looks strange. What happens when `TOTALYTD` runs without a single-year filter?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Understanding how `DATESYTD` uses `MAX(Dim_Date[Date])` in the current context (i.e., Dec 31, 2026).",
      sampleAnswer: "`DATESYTD(Dim_Date[Date])` looks at the **latest date** visible in the current Filter Context (`MAX(Dim_Date[Date])`) and accumulates from January 1 of *that* year up to that date. If `Dim_Date` spans 2024–2026 and no Year filter is selected, `MAX(Dim_Date[Date])` is December 31, 2026—so the KPI card silently displays 2026 YTD (or `BLANK` if 2026 hasn't finished/started)! Pair YTD cards with a single-select Year slicer, or clearly label the card header with `YEAR(MAX(Dim_Date[Date]))`.",
      keyPoints: [
        "`TOTALYTD` anchors to `MAX(Dim_Date[Date])` in the current filter context.",
        "Always pair YTD KPI cards with a Year filter/slicer or dynamic year label."
      ],
      quickCheck: {
        prompt: "If `Dim_Date` covers 2024–2026 and no Year filter is applied, which year does `TOTALYTD([Total Revenue], Dim_Date[Date])` accumulate in a KPI card?",
        options: [
          "All 3 years summed together",
          "Only 2026 (anchored to `MAX(Dim_Date[Date])`)",
          "Only 2024",
          "Average across all 3 years"
        ],
        correctIndex: 1,
        explanation: "`TOTALYTD` accumulates from the start of the year containing `MAX(Dim_Date[Date])`—which is 2026 if unfiltered."
      }
    }
  ],

  "dax/previous-month-previous-year": [
    {
      id: "iq-dax-15-1",
      question: "Compare `SAMEPERIODLASTYEAR`, `DATEADD`, `PREVIOUSMONTH`, and `PARALLELPERIOD`—when would each return different results?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Knowing exact interval granularity: `SAMEPERIODLASTYEAR` / `DATEADD` preserve partial-period selection (e.g., Jan 1–15), whereas `PREVIOUSMONTH`/`PARALLELPERIOD` return the entire prior period.",
      sampleAnswer: "`SAMEPERIODLASTYEAR(Dim_Date[Date])` is shorthand for `DATEADD(Dim_Date[Date], -1, YEAR)`: both shift the *exact* selected dates back by 1 year (so if Jan 1–15, 2026 is selected, they compare against Jan 1–15, 2025—a true apples-to-apples partial-month comparison). **`PREVIOUSMONTH(Dim_Date[Date])`** and **`PARALLELPERIOD(Dim_Date[Date], -1, MONTH)`**, by contrast, always return the **entire** previous month (all 31 days) even if only 10 days of the current month are selected! Use `DATEADD` / `SAMEPERIODLASTYEAR` for fair partial-period comparisons and `PARALLELPERIOD` when you explicitly want the full prior month/quarter/year.",
      keyPoints: [
        "`SAMEPERIODLASTYEAR(dates)` = `DATEADD(dates, -1, YEAR)` (preserves exact day span).",
        "`DATEADD(dates, -1, MONTH)` shifts exact selected dates back 1 month.",
        "`PREVIOUSMONTH` / `PARALLELPERIOD` expand to the **full** prior period regardless of partial date selection."
      ],
      followUpTip: "Being able to explain partial-month fairness (`DATEADD` vs `PARALLELPERIOD`) is a strong senior BI interview signal.",
      quickCheck: {
        prompt: "Today is March 10, 2026, and your report is filtered to March 1–10, 2026. Which expression compares those 10 days fairly against February 1–10, 2026 instead of all 28 days of February?",
        options: [
          "`CALCULATE([Total Revenue], PREVIOUSMONTH(Dim_Date[Date]))`",
          "`CALCULATE([Total Revenue], DATEADD(Dim_Date[Date], -1, MONTH))`",
          "`CALCULATE([Total Revenue], PARALLELPERIOD(Dim_Date[Date], -1, MONTH))`",
          "`TOTALMTD([Total Revenue], Dim_Date[Date])`"
        ],
        correctIndex: 1,
        explanation: "`DATEADD(..., -1, MONTH)` shifts the exact 10-day window (Mar 1–10) back to Feb 1–10, whereas `PREVIOUSMONTH` returns the entire month of February."
      }
    },
    {
      id: "iq-dax-15-2",
      question: "Write a clean, production-ready DAX block for Prior Year Revenue and YoY Growth % (avoiding redundant evaluations and handling missing prior-year data).",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Proper `CALCULATE` + `SAMEPERIODLASTYEAR` + `VAR/RETURN` + `DIVIDE`.",
      sampleAnswer: "```dax\nRevenue PY =\nCALCULATE (\n    [Total Revenue],\n    SAMEPERIODLASTYEAR ( Dim_Date[Date] )\n)\n\nYoY Growth % =\nVAR CurrentRev = [Total Revenue]\nVAR PriorRev   = [Revenue PY]\nRETURN\nIF (\n    NOT ISBLANK ( CurrentRev ) && NOT ISBLANK ( PriorRev ),\n    DIVIDE ( CurrentRev - PriorRev, PriorRev )\n)\n```\nUsing `VAR` ensures `[Revenue PY]` is computed once rather than twice inside `DIVIDE`, and guarding with `NOT ISBLANK(CurrentRev)` prevents future months (where `CurrentRev` is blank, so `0 - PriorRev / PriorRev` would show `-100%`!) from displaying fake `-100%` drops.",
      keyPoints: [
        "Use `VAR` so `[Revenue PY]` is only evaluated once.",
        "Guard against `ISBLANK(CurrentRev)` so future/empty months don't show `-100%` YoY growth!",
        "Use `DIVIDE()` for safe division when `PriorRev` is zero or blank."
      ],
      quickCheck: {
        prompt: "Without checking `NOT ISBLANK(CurrentRev)`, what does `DIVIDE([Total Revenue] - [Revenue PY], [Revenue PY])` return for a future month (e.g., Dec 2026) that had sales in Dec 2025?",
        options: [
          "`BLANK()`",
          "`-100%` (because `BLANK() - PriorRev = -PriorRev`)",
          "`+100%`",
          "`0%`"
        ],
        correctIndex: 1,
        explanation: "Because `BLANK() - PriorRev` equals `-PriorRev`, dividing by `PriorRev` falsely shows `-100%` for future months unless you guard with `NOT ISBLANK(CurrentRev)`."
      }
    }
  ],

  "dax/running-totals": [
    {
      id: "iq-dax-16-1",
      question: "Write the classic DAX Running Total (Cumulative Revenue) measure and explain why storing `VAR MaxDate = MAX(Dim_Date[Date])` before `CALCULATE` is mandatory.",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor: "Exact `VAR MaxDate` + `CALCULATE` + `FILTER(ALLSELECTED(...), <= MaxDate)` pattern and scoping knowledge.",
      sampleAnswer: "```dax\nRunning Total Revenue =\nVAR MaxDate = MAX ( Dim_Date[Date] )\nRETURN\nCALCULATE (\n    [Total Revenue],\n    FILTER (\n        ALLSELECTED ( Dim_Date[Date] ),\n        Dim_Date[Date] <= MaxDate\n    )\n)\n```\nStoring `MaxDate` in a `VAR` *outside* `CALCULATE` captures the current visual row/axis point's date before `ALLSELECTED(Dim_Date[Date])` clears the date filter. Without `VAR`, writing `Dim_Date[Date] <= MAX(Dim_Date[Date])` inside `FILTER` evaluates `MAX(Dim_Date[Date])` under the *current* row context (or unfiltered context depending on placement), breaking the cumulative comparison. `ALLSELECTED` ensures any outer Date Slicer range is still respected.",
      keyPoints: [
        "Always capture `VAR MaxDate = MAX(Dim_Date[Date])` BEFORE `CALCULATE`.",
        "Use `ALLSELECTED(Dim_Date[Date])` so the running total respects outer Date range slicers (unlike `ALL`).",
        "Unlike `TOTALYTD`, a Running Total accumulates continuously across years without resetting on Jan 1."
      ],
      quickCheck: {
        prompt: "What happens in a Running Total measure if you use `ALL(Dim_Date[Date])` instead of `ALLSELECTED(Dim_Date[Date])` when the user filters a Date Slicer to `2026`?",
        options: [
          "The running total starts from 0 in January 2026",
          "The running total includes cumulative sales from 2024 and 2025 before 2026",
          "The measure returns `BLANK()`",
          "It throws a syntax error"
        ],
        correctIndex: 1,
        explanation: "`ALL` ignores the user's `2026` Date Slicer, pulling prior years into the sum; `ALLSELECTED` accumulates only across the selected range."
      }
    },
    {
      id: "iq-dax-16-2",
      question: "Your Running Total line chart is working, except it draws a flat horizontal line for future months (June–December 2026) where no sales have happened yet. How do you stop the line at today's / last-sale date?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Practical dashboard polish—suppressing trailing flatlines on cumulative charts.",
      sampleAnswer: "Because `Dim_Date` contains all days through Dec 31, 2026, any future month still satisfies `Dim_Date[Date] <= MaxDate` and repeats the May cumulative sum! To stop the line cleanly at the latest actual transaction, I wrap the `RETURN` in a guard checking whether `[Total Revenue]` exists up to that period (or compare `MIN(Dim_Date[Date]) <= LastFactDate` where `LastFactDate = CALCULATE(MAX(Fact_Sales[Order_Date]), ALL(Fact_Sales))`), returning `BLANK()` for future periods.",
      keyPoints: [
        "Check `IF(ISBLANK([Total Revenue]), BLANK(), ...)` (for dense daily/monthly sales) or `MIN(Dim_Date[Date]) <= LastSalesDate`.",
        "Returning `BLANK()` causes Power BI line charts to stop cleanly at the latest actual data point."
      ],
      quickCheck: {
        prompt: "Why does a Running Total line chart often show a flat horizontal tail across future months of the current year?",
        options: [
          "`Dim_Date` includes future dates through Dec 31, so `Dim_Date[Date] <= MaxDate` still captures all prior sales",
          "`ALLSELECTED` forces future values to copy January",
          "Line charts always repeat the last bar",
          "Power BI estimates future forecasts automatically"
        ],
        correctIndex: 0,
        explanation: "Because `Dim_Date` covers the full year, future dates still include all sales prior to them unless guarded to return `BLANK()`."
      }
    }
  ],

  "dax/ranking": [
    {
      id: "iq-dax-17-1",
      question: "When you first write `Product Rank = RANKX(Dim_Product, [Total Revenue])` and put it in a Matrix, every single product displays Rank `1`. Why does this happen, and how do you fix it?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Diagnosing the #1 `RANKX` mistake (forgetting `ALL`/`ALLSELECTED` on the table argument) plus handling Grand Totals with `ISINSCOPE` and `DENSE` ties.",
      sampleAnswer: "Inside a Matrix row for `'Laptops'`, Filter Context has already filtered `Dim_Product` down to just `'Laptops'` (1 row). So `RANKX(Dim_Product, [Total Revenue])` ranks `'Laptops'` against a 1-row table containing only itself—giving Rank `1` on every row! To rank against all visible peers, wrap the column in `ALLSELECTED`: \n```dax\nProduct Rank =\nIF (\n    ISINSCOPE ( Dim_Product[Product_Name] ),\n    RANKX (\n        ALLSELECTED ( Dim_Product[Product_Name] ),\n        [Total Revenue],\n        ,\n        DESC,\n        DENSE\n    )\n)\n```\nWrapping with `ISINSCOPE` also keeps the Matrix Grand Total row blank instead of displaying a meaningless `1`.",
      keyPoints: [
        "Wrap the ranked column in `ALLSELECTED(...)` or `ALL(...)` so every row compares against its full peer set.",
        "Use `IF(ISINSCOPE(Col), ...)` to suppress meaningless ranks on subtotal and Grand Total rows.",
        "Choose `DENSE` for consecutive ranks without gaps after ties (or `SKIP` for competition-style ranking)."
      ],
      quickCheck: {
        prompt: "If every row in your `Product_Name` Matrix shows `1` for your `RANKX` measure, what did you miss?",
        options: [
          "Wrapping `Dim_Product[Product_Name]` in `ALL()` or `ALLSELECTED()` inside `RANKX`",
          "Changing `DESC` to `ASC`",
          "Adding `DIVIDE()`",
          "Marking `Dim_Product` as a Date Table"
        ],
        correctIndex: 0,
        explanation: "Without `ALL` or `ALLSELECTED`, `RANKX` only sees the single product in the current row's Filter Context and ranks it #1."
      }
    },
    {
      id: "iq-dax-17-2",
      question: "What does the 5th argument of `RANKX` (`SKIP` vs. `DENSE`) control, and what happens if `[Total Revenue]` is `BLANK()` for some products in the table?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Knowing tie-breaking modes (`SKIP` vs `DENSE`, matching SQL `RANK` vs `DENSE_RANK`) and blank-filtering guards.",
      sampleAnswer: "The 5th argument controls tie handling: **`SKIP`** (default) behaves like SQL `RANK()`—if two products tie for 1st, the next product gets Rank 3; **`DENSE`** behaves like SQL `DENSE_RANK()`—if two products tie for 1st, the next product gets Rank 2 with no gaps. Also, if some products in `ALLSELECTED(Dim_Product[Product_Name])` had zero/blank revenue in the current period, `RANKX` still ranks them at the bottom (or top if `ASC`!). Guarding with `IF(NOT ISBLANK([Total Revenue]) && ISINSCOPE(...), RANKX(...))` keeps unsold products from getting ranked.",
      keyPoints: [
        "`DENSE` leaves no rank gaps after ties (1, 1, 2); `SKIP` leaves gaps (1, 1, 3).",
        "Check `NOT ISBLANK([Total Revenue])` before calling `RANKX` so unsold products aren't assigned ranks."
      ],
      quickCheck: {
        prompt: "Two stores tie for 2nd place in revenue. Under `RANKX(..., , DESC, DENSE)`, what rank does the next store below them receive?",
        options: [
          "Rank 4",
          "Rank 3",
          "Rank 2",
          "BLANK()"
        ],
        correctIndex: 1,
        explanation: "`DENSE` assigns consecutive integers with no gaps after ties (1, 2, 2, 3)."
      }
    }
  ],

  "dax/advanced-business-calculations": [
    {
      id: "iq-dax-18-1",
      question: "Why are `VAR ... RETURN` variables considered essential in production DAX, and what common scoping mistake do developers make with `VAR` inside `CALCULATE`?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor: "Performance (single evaluation), readability, and understanding that a `VAR` is an immutable constant evaluated where defined—NOT re-evaluated inside `CALCULATE`.",
      sampleAnswer: "`VAR ... RETURN` improves both **readability** (breaking nested logic into named steps) and **performance** (repeated sub-expressions like `[Revenue PY]` are computed once and cached in memory rather than evaluated multiple times). The classic trap: **a `VAR` is a constant evaluated in the context where it is defined**. If someone writes `VAR Rev = [Total Revenue] RETURN CALCULATE(Rev, Dim_Date[Year] = 2025)`, it returns the *current* year's `Rev` instead of 2025—because `Rev` was already locked into a scalar value *before* `CALCULATE` changed the Filter Context! Always reference the underlying Measure `[Total Revenue]` inside `CALCULATE`, or define the `VAR` inside the modified context.",
      keyPoints: [
        "`VAR` computes once and caches the result, boosting speed and simplifying debugging.",
        "A `VAR` is immutable: `CALCULATE(MyVar, NewFilter)` will NOT recalculate `MyVar` under `NewFilter`!",
        "You can inspect intermediate `VAR` results during debugging by temporarily changing `RETURN` to output that variable."
      ],
      followUpTip: "The 'immutable VAR inside CALCULATE' question is one of the sharpest ways interviewers test true DAX mastery.",
      quickCheck: {
        prompt: "What is wrong with:\n`VAR Sales = [Total Revenue] RETURN CALCULATE(Sales, Dim_Region[Country] = \"USA\")`?",
        options: [
          "`VAR` cannot hold measures",
          "`Sales` is evaluated once before `CALCULATE`, so `CALCULATE` cannot re-evaluate it for USA",
          "`RETURN` must come before `VAR`",
          "Nothing—it filters `[Total Revenue]` to USA properly"
        ],
        correctIndex: 1,
        explanation: "DAX variables store fixed evaluated values; `CALCULATE` only alters Filter Context for expressions/measures evaluated *inside* it."
      }
    },
    {
      id: "iq-dax-18-2",
      question: "Write a DAX measure for a Rolling 3-Month Average of Monthly Revenue using `VAR` and `DATESINPERIOD`.",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor: "Combining `VAR`, `DATESINPERIOD`, `VALUES(Dim_Date[YearMonth])`, and `AVERAGEX` cleanly (not averaging daily rows when monthly average is asked!).",
      sampleAnswer: "To calculate a Rolling 3-Month Average (averaging the 3 monthly totals rather than daily rows), I combine `VAR`, `DATESINPERIOD`, and `AVERAGEX`:\n```dax\nRolling 3M Avg Revenue =\nVAR LastVisibleDate =\n    MAX ( Dim_Date[Date] )\nVAR ThreeMonthWindow =\n    DATESINPERIOD ( Dim_Date[Date], LastVisibleDate, -3, MONTH )\nRETURN\nIF (\n    NOT ISBLANK ( [Total Revenue] ),\n    CALCULATE (\n        AVERAGEX ( VALUES ( Dim_Date[YearMonth] ), [Total Revenue] ),\n        ThreeMonthWindow\n    )\n)\n```\n`DATESINPERIOD` builds a contiguous 3-month window ending on `LastVisibleDate`, and `AVERAGEX(VALUES(Dim_Date[YearMonth]), [Total Revenue])` computes each month's total inside that window before taking the 3-month mean.",
      keyPoints: [
        "`DATESINPERIOD(DateCol, AnchorDate, -3, MONTH)` creates a dynamic rolling date window.",
        "Use `AVERAGEX(VALUES(Dim_Date[YearMonth]), [Total Revenue])` for a true monthly average (not daily average).",
        "Guard with `NOT ISBLANK([Total Revenue])` to avoid trailing flatlines into future empty months."
      ],
      quickCheck: {
        prompt: "Which Time Intelligence function returns a table of dates spanning `-90` days backward from `MAX(Dim_Date[Date])` for a rolling 90-day calculation?",
        options: [
          "`TOTALYTD`",
          "`DATESINPERIOD(Dim_Date[Date], MAX(Dim_Date[Date]), -90, DAY)`",
          "`PREVIOUSMONTH(Dim_Date[Date])`",
          "`SAMEPERIODLASTYEAR(Dim_Date[Date])`"
        ],
        correctIndex: 1,
        explanation: "`DATESINPERIOD(dates, start_date, number_of_intervals, interval)` creates rolling windows across days, months, quarters, or years."
      }
    },
    {
      id: "iq-dax-18-3",
      question: "How would you write a DAX measure to count 'New Customers' (customers making their very first purchase in the current period)?",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor: "Set-based DAX thinking (`VALUES`, `EXCEPT`, or comparing `CALCULATE(MIN(Order_Date), ALL(Dim_Date))` against the current period's start date).",
      sampleAnswer: "A clean and fast pattern compares the list of customers who bought in the current period (`VALUES(Fact_Sales[Customer_ID])`) against customers who bought *before* the current period (`PeriodStart = MIN(Dim_Date[Date])`) using `EXCEPT`:\n```dax\nNew Customers =\nVAR PeriodStart = MIN ( Dim_Date[Date] )\nVAR CurrentCustomers =\n    VALUES ( Fact_Sales[Customer_ID] )\nVAR PriorCustomers =\n    CALCULATETABLE (\n        VALUES ( Fact_Sales[Customer_ID] ),\n        FILTER ( ALL ( Dim_Date[Date] ), Dim_Date[Date] < PeriodStart )\n    )\nRETURN\nCOUNTROWS ( EXCEPT ( CurrentCustomers, PriorCustomers ) )\n```\n`EXCEPT` subtracts `PriorCustomers` from `CurrentCustomers`, leaving only true first-time buyers in the selected period—and respects active Category or Region slicers!",
      keyPoints: [
        "Use `EXCEPT(CurrentCustomers, PriorCustomers)` to isolate first-time buyers cleanly.",
        "Anchor `PriorCustomers` to `Dim_Date[Date] < MIN(Dim_Date[Date])` with `ALL(Dim_Date[Date])`.",
        "Works dynamically at any time grain (Month, Quarter, Year)."
      ]
    }
  ]
};
