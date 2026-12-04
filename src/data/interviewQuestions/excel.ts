import { InterviewQuestion } from "@/utils/types";

export const EXCEL_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "excel/excel-interface-and-fundamentals": [
    {
      id: "iq-ex-1-1",
      question:
        "Explain the difference between relative, absolute, and mixed cell references in Excel, and give a real reporting example where using the wrong one causes an error.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear grasp of how `$` locks columns vs rows (`A1`, `$A$1`, `$A1`, `A$1`) and practical awareness of formula-dragging bugs in financial or commission models.",
      sampleAnswer:
        "A relative reference like `B2` shifts both column and row when copied. An absolute reference like `$B$1` locks both column B and row 1 so it never moves. A mixed reference locks only one dimension—for example, `$A2` locks column A when dragging across columns, while `B$1` locks row 1 when dragging down rows. In a tax or commission sheet, if row 2 computes `=B2*E1` where `E1` holds a 15% tax rate and you drag it down without `$E$1`, row 3 becomes `=B3*E2`, multiplying by an empty cell or wrong value. Locking it as `=B2*$E$1` (using `F4`) prevents silent calculation errors across thousands of rows.",
      keyPoints: [
        "Relative (`B2`) adjusts both row and column; absolute (`$B$1`) locks both.",
        "Mixed references (`$A2` or `B$1`) are essential for 2D pricing or rate grids.",
        "Pressing `F4` cycles through reference modes quickly during formula writing.",
      ],
      followUpTip:
        "Mention building a 2D sensitivity table (e.g., Price across row 1 and Discount % down column A) using `=$A2*(1-B$1)` to show mastery of mixed references.",
      quickCheck: {
        prompt:
          "You write `=B2*$D$1` in cell `C2` and copy it to `D3` (one column right, one row down). What does the formula become?",
        options: [
          "=C3*$D$1",
          "=B3*$D$1",
          "=C3*$E$2",
          "=B2*$D$1",
        ],
        correctIndex: 0,
        explanation:
          "Relative reference `B2` shifts one column right and one row down to `C3`, while absolute reference `$D$1` remains completely locked.",
      },
    },
    {
      id: "iq-ex-1-2",
      question:
        "Why do experienced analysts convert raw ranges into structured Excel Tables (`Ctrl + T`) before writing formulas or building PivotTables?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding of dynamic range expansion, auto-filling calculated columns, and readable structured references compared to static ranges like `A2:D500`.",
      sampleAnswer:
        "Converting a range with `Ctrl + T` turns a static grid into a dynamic object. First, as new rows are pasted below the table, all formulas, PivotTables, and charts pointing to the table automatically include the new rows without manually editing `A2:D500` to `A2:D650`. Second, typing a formula like `=[@Qty]*[@Unit_Price]` in one cell automatically fills down the entire column consistently. Third, Excel Tables prevent accidental partial-column sorting and give you header filters out of the box.",
      keyPoints: [
        "Dynamic auto-expansion keeps PivotTables and `XLOOKUP`/`SUMIFS` formulas up to date.",
        "Structured references (`Table1[Sales]`) make formulas self-documenting.",
        "Calculated columns propagate consistently across every row.",
      ],
      followUpTip:
        "Always recommend renaming the default `Table1` to a meaningful name like `tbl_Orders` under the Table Design tab.",
      quickCheck: {
        prompt:
          "What happens when you append 50 new sales rows directly beneath an Excel Table (`Ctrl + T`) that feeds a PivotTable?",
        options: [
          "You must rewrite every formula and change the PivotTable data source range manually",
          "The Excel Table expands automatically, and refreshing the PivotTable includes the 50 new rows",
          "Excel deletes the bottom 50 rows on save",
        ],
        correctIndex: 1,
        explanation:
          "Excel Tables auto-expand to absorb adjacent new rows, so formulas fill down automatically and a PivotTable Refresh pulls them in.",
      },
    },
    {
      id: "iq-ex-1-3",
      question:
        "When auditing an unfamiliar 50,000-row workbook handed off by another team, what interface tools and shortcuts do you use in the first 3 minutes?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Practical fluency with navigation shortcuts, Formula Auditing (`Ctrl + ~`, Trace Precedents), and Go To Special rather than slow manual scrolling.",
      sampleAnswer:
        "I start with `Ctrl + End` and `Ctrl + Arrow` keys to find the true boundaries of each sheet and spot stray data or blank-row breaks. Next, I press `Ctrl + ~` (or Formulas -> Show Formulas) to scan for hardcoded numbers mixed into formula columns. I also use `F5 -> Special -> Formulas` (or Errors) to highlight cells with `#REF!`, `#N/A`, or inconsistent logic, and use Trace Precedents/Dependents on key summary cells to verify where inputs originate.",
      keyPoints: [
        "`Ctrl + Arrow` and `Ctrl + Shift + Arrow` navigate and select huge columns instantly.",
        "`Ctrl + ~` reveals hardcoded overrides hidden inside formula columns.",
        "`Go To Special` locates formula errors, blanks, or constants in seconds.",
      ],
    },
  ],

  "excel/data-formatting-and-organisation": [
    {
      id: "iq-ex-2-1",
      question:
        "You import a CSV export of monthly invoices, and `=SUM(D2:D500)` returns `0` even though you clearly see dollar amounts in column D. How do you diagnose and fix it?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Recognition that Excel stores imported numbers with spaces, currency text, or apostrophes as Text strings, plus multiple clean ways to convert them back to real numbers.",
      sampleAnswer:
        "First, I check visual alignment—default Excel aligns real numbers right and text left—and test a cell with `=ISNUMBER(D2)`. If it returns `FALSE`, the values are text strings, often due to trailing spaces, non-breaking spaces (`CHAR(160)`), or embedded currency symbols. To fix it cleanly, I strip hidden spaces with `=VALUE(TRIM(SUBSTITUTE(D2, CHAR(160), \"\")))`, or use Data -> Text to Columns -> Finish, or multiply the range by `1` using Paste Special -> Multiply after cleaning symbols.",
      keyPoints: [
        "Left-aligned numbers or `ISNUMBER() = FALSE` indicate text-formatted numbers.",
        "`SUM` ignores text values, silently returning `0` or undercounting.",
        "Fix via `VALUE(TRIM(...))`, Text to Columns, or Power Query data-type conversion.",
      ],
      followUpTip:
        "Mention `CHAR(160)` (non-breaking space from web/HTML exports), which `TRIM()` alone does not remove in Excel.",
      quickCheck: {
        prompt:
          "In a freshly opened Excel sheet with default alignment, cell `B4` displays `1250` flush against the LEFT border of the cell. What is the most likely issue?",
        options: [
          "The number is negative",
          "The value is stored as Text rather than a numeric value",
          "The column is too wide",
          "Conditional formatting is active",
        ],
        correctIndex: 1,
        explanation:
          "By default, Excel right-aligns numbers and left-aligns text. Left-aligned digits almost always mean the value is stored as text.",
      },
    },
    {
      id: "iq-ex-2-2",
      question:
        "Why are merged cells considered an anti-pattern in analytical spreadsheets, and what should you use instead?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding of tidy tabular structure: one header row, atomic cell values, and why merged cells break downstream tools.",
      sampleAnswer:
        "Merged cells destroy Excel's uniform row-and-column grid. They cause sorting to fail with 'To do this, all the merged cells need to be the same size,' break keyboard column selection (`Ctrl + Shift + Down`), confuse `XLOOKUP`/`SUMIFS` ranges, and prevent Power Query or PivotTables from reading headers cleanly. If a visual title needs to span multiple columns on a presentation tab, I use Format Cells -> Alignment -> Horizontal -> Center Across Selection, which looks identical visually without merging any cells.",
      keyPoints: [
        "Merged cells break sorting, filtering, PivotTables, and Power Query ingestion.",
        "Raw data tabs should follow tidy-table rules: single header row, no subtotals, no blanks.",
        "Use 'Center Across Selection' for presentation headings without breaking grid coordinates.",
      ],
      quickCheck: {
        prompt:
          "Which formatting option centres a title across columns A to D visually WITHOUT breaking sorting or column selection?",
        options: [
          "Merge & Center",
          "Wrap Text",
          "Center Across Selection",
        ],
        correctIndex: 2,
        explanation:
          "Center Across Selection keeps cells A1:D1 independent while centering the text from A1 visually across the selected columns.",
      },
    },
    {
      id: "iq-ex-2-3",
      question:
        "A colleague formats `0.154` with 0 decimal places so it displays `15%`, and another types `15` into a percentage-formatted cell. What risks does each create?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Distinction between display formatting vs underlying stored value, and awareness of rounding/scale mistakes.",
      sampleAnswer:
        "Display formatting changes only how a value looks, not the stored number. Displaying `0.154` as `15%` leaves `0.154` in memory, so multiplying by `$1,000,000` yields `$154,000` instead of `$150,000`—creating reconciliation discrepancies when stakeholders check totals with a calculator. Conversely, typing `15` into an already percentage-formatted cell stores `15` (`1500%`) unless typed with `%`. For financial totals that must match printed precision, I use `ROUND(value, 2)` explicitly rather than relying on number formatting alone.",
      keyPoints: [
        "Number formats change appearance only; formulas read the full underlying value.",
        "Use `ROUND()` when exact penny/decimal reconciliation is required.",
        "Always check the Formula Bar to verify true stored values vs formatted display.",
      ],
    },
  ],

  "excel/important-formulas": [
    {
      id: "iq-ex-3-1",
      question:
        "Explain the difference between `COUNT`, `COUNTA`, `COUNTBLANK`, and `COUNTIFS`, and describe a scenario where confusing `COUNT` and `COUNTA` causes a silent reporting bug.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Exact knowledge of what each counting function includes or ignores (numbers, text, empty strings `\"\"`, errors) and real-world data integrity awareness.",
      sampleAnswer:
        "`COUNT(range)` counts only numeric cells (including dates, since dates are serial numbers) and ignores text and blanks. `COUNTA(range)` counts every non-empty cell—numbers, text, booleans, errors, and even formulas returning `\"\"`. `COUNTBLANK(range)` counts genuinely empty cells plus `\"\"` formulas. `COUNTIFS` counts rows matching one or more conditions. A classic bug occurs when an analyst uses `=COUNT(A2:A1000)` on an `Order_ID` column formatted like `'ORD-1001'`: `COUNT` returns `0` because the IDs are text, whereas `COUNTA` counts the orders accurately.",
      keyPoints: [
        "`COUNT` counts numbers/dates only; `COUNTA` counts all non-empty cells including text.",
        "Formulas returning `\"\"` are counted by `COUNTA` AND by `COUNTBLANK`—a subtle edge case.",
        "Use `COUNTIFS` for multi-criteria row counts instead of manual filter-and-check.",
      ],
      quickCheck: {
        prompt:
          "Cells `A1:A5` contain: `[\"SKU-1\", 25, \"\", 40, \"N/A\"]` (where A3 is truly empty). What does `=COUNT(A1:A5)` return?",
        options: ["5", "4", "2", "1"],
        correctIndex: 2,
        explanation:
          "Only `25` and `40` are numeric values, so `COUNT` returns `2`. (`COUNTA` would return `4`.)",
      },
    },
    {
      id: "iq-ex-3-2",
      question:
        "Write a formula using `SUMIFS` to calculate total Revenue in `D2:D500` for the `'West'` region (`B2:B500`) where Quantity (`C2:C500`) is greater than or equal to 10.",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Correct `SUMIFS` argument order (`sum_range` first, unlike `SUMIF`) and proper operator quoting (`\">=10\"`).",
      sampleAnswer:
        "The formula is `=SUMIFS(D2:D500, B2:B500, \"West\", C2:C500, \">=10\")`. Unlike the older `SUMIF`, `SUMIFS` always places the `sum_range` (`D2:D500`) first, followed by pairs of `(criteria_range, criteria)`. Notice that comparison operators like `>=10` must be wrapped in quotes—or concatenated like `\">=\"&F1` if comparing against a dynamic threshold cell `F1`. Every range must also have the exact same row dimensions (`2:500`) or Excel returns `#VALUE!`.",
      keyPoints: [
        "`SUMIFS` takes `sum_range` as the very first argument.",
        "Operators with numbers go in quotes (`\">=10\"`) or concatenate with cells (`\">=\"&F1`).",
        "All criteria ranges must match the exact row/column length of `sum_range`.",
      ],
      followUpTip:
        "Point out that `SUMIFS` supports wildcards (`\"*Pro*\"`) for partial text matching.",
      quickCheck: {
        prompt:
          "If cell `F1` holds the minimum quantity threshold `10`, which syntax correctly sums `D2:D500` where `C2:C500` is greater than `F1`?",
        options: [
          "=SUMIFS(D2:D500, C2:C500, >F1)",
          "=SUMIFS(D2:D500, C2:C500, \">F1\")",
          "=SUMIFS(D2:D500, C2:C500, \">\"&F1)",
          "=SUMIFS(C2:C500, \">\"&F1, D2:D500)",
        ],
        correctIndex: 2,
        explanation:
          "Putting `F1` inside quotes searches for the literal text `'F1'`. You must concatenate the operator string with the cell reference: `\">\"&F1`.",
      },
    },
    {
      id: "iq-ex-3-3",
      question:
        "When calculating an average unit price across orders, why can `=AVERAGE(Price_Col)` disagree with `=SUM(Revenue_Col)/SUM(Qty_Col)`, and which should you report?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding of unweighted vs weighted averages and `SUMPRODUCT` usage in business reporting.",
      sampleAnswer:
        "`=AVERAGE(Price_Col)` computes a simple unweighted mean where a 1-unit order counts the same as a 500-unit wholesale order. In business reporting, if you want the true realized average selling price per unit sold, you need a weighted average: `=SUM(Revenue_Col)/SUM(Qty_Col)` (or `=SUMPRODUCT(Price_Col, Qty_Col)/SUM(Qty_Col)` if Revenue isn't a separate column). I always clarify whether leadership wants 'average price per order' (`AVERAGE`) or 'weighted average price per unit' (`SUMPRODUCT / SUM`).",
      keyPoints: [
        "`AVERAGE` treats every row equally regardless of order volume.",
        "`SUMPRODUCT(values, weights)/SUM(weights)` calculates true weighted averages cleanly.",
        "Always confirm the business denominator (per order vs per unit) with stakeholders.",
      ],
    },
  ],

  "excel/logical-functions": [
    {
      id: "iq-ex-4-1",
      question:
        "Why is `IFS` generally preferred over deeply nested `IF` formulas, and what common mistake happens at the end of an `IFS` formula?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Maintainability of logical tiers, left-to-right short-circuit evaluation order, and adding `TRUE` as the final fallback condition.",
      sampleAnswer:
        "Deeply nested `IF` statements like `=IF(A2>=90,\"A\",IF(A2>=80,\"B\",IF(A2>=70,\"C\",\"F\")))` quickly become unreadable with stacked closing parentheses. `IFS` flattens this into clean condition-value pairs: `=IFS(A2>=90,\"A\", A2>=80,\"B\", A2>=70,\"C\", TRUE,\"F\")`. Two details matter: first, `IFS` returns the first condition that evaluates to `TRUE`, so thresholds must be ordered from strictest/highest down to lowest. Second, analysts often forget the final `TRUE, \"Fallback\"` pair—without it, any unmatched row returns `#N/A`.",
      keyPoints: [
        "`IFS` eliminates nested parentheses and evaluates pairs left-to-right.",
        "Order numeric tiers from highest to lowest (or lowest to highest consistently).",
        "End `IFS` with `TRUE, default_value` to prevent `#N/A` errors on fallback rows.",
      ],
      quickCheck: {
        prompt:
          "What does `=IFS(A2>=50, \"Pass\", A2>=90, \"Honors\", TRUE, \"Fail\")` return when `A2 = 95`?",
        options: ["Honors", "Pass", "Fail", "#N/A"],
        correctIndex: 1,
        explanation:
          "`IFS` stops at the FIRST true condition. Because `95 >= 50` is evaluated first and is TRUE, it returns `\"Pass\"` before ever checking `>=90`.",
      },
    },
    {
      id: "iq-ex-4-2",
      question:
        "Write a formula that flags an invoice (`A2` = Amount, `B2` = Days_Overdue, `C2` = Status) as `'Escalate'` if Status is `'Open'` AND either Amount is over `5000` OR Days_Overdue exceeds `30`; otherwise return `'Monitor'`.",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Ability to combine `IF`, `AND`, and `OR` accurately without mixing up Boolean precedence.",
      sampleAnswer:
        "I would write `=IF(AND(C2=\"Open\", OR(A2>5000, B2>30)), \"Escalate\", \"Monitor\")`. Wrapping `OR(A2>5000, B2>30)` inside `AND(C2=\"Open\", ...)` ensures that closed invoices are never escalated even if they are over $5,000. Breaking complex business rules into nested `AND`/`OR` blocks—or testing each condition in a helper column first—makes the logic easy for reviewers to audit.",
      keyPoints: [
        "Nest `OR(...)` inside `AND(...)` when one condition is mandatory and others are alternatives.",
        "Keep text criteria exact or wrap with `TRIM(UPPER(C2))=\"OPEN\"` if data is messy.",
        "Document multi-condition business rules clearly for auditability.",
      ],
      followUpTip:
        "Mention wrapping division or lookup sub-expressions in `IFERROR` so unexpected `#N/A` inputs don't break the whole flag column.",
      quickCheck: {
        prompt:
          "Using `=IF(AND(C2=\"Open\", OR(A2>5000, B2>30)), \"Escalate\", \"Monitor\")`, what is returned when `A2=8000`, `B2=45`, `C2=\"Paid\"`?",
        options: ["Escalate", "Monitor", "TRUE", "#VALUE!"],
        correctIndex: 1,
        explanation:
          "Although both OR conditions are true, `C2=\"Open\"` is FALSE, so `AND(...)` evaluates to FALSE and returns `\"Monitor\"`.",
      },
    },
    {
      id: "iq-ex-4-3",
      question:
        "When should you avoid wrapping an entire formula in `IFERROR(..., 0)`?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Awareness that blanket `IFERROR` hides real bugs like `#REF!`, `#NAME?`, or missing lookup keys that should be investigated rather than silently turned into zero.",
      sampleAnswer:
        "`IFERROR(..., 0)` is great when a zero denominator in a ratio like `Profit / Revenue` is genuinely expected and means 0% (or better yet, `IF(B2=0, 0, A2/B2)`). However, wrapping a `VLOOKUP` or complex model in `IFERROR(..., 0)` can mask broken sheet references (`#REF!`), misspelled function names (`#NAME?`), or missing Product IDs that should raise an alarm. For lookups, I prefer `XLOOKUP`'s explicit `[if_not_found]` argument like `\"Missing SKU\"` or `IFNA(..., \"Not Found\")` so genuine formula errors still surface.",
      keyPoints: [
        "`IFERROR` catches ALL errors—including `#REF!` and `#NAME?`—which can hide bugs.",
        "Use `IF(denom=0, 0, ...)` for expected zero-division or `IFNA` for missing lookups.",
        "Returning `0` for missing data can distort `AVERAGE` calculations; sometimes `\"\"` or `NA()` is safer.",
      ],
    },
  ],

  "excel/text-functions": [
    {
      id: "iq-ex-5-1",
      question:
        "Suppose cell `A2` contains an email like `'  Sara.Khan@AcmeCorp.com '`. How would you extract just the clean lowercase domain (`'acmecorp.com'`) using Excel formulas?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Dynamic string parsing using `FIND`/`SEARCH`, `LEN`, `MID` or `RIGHT`, `TRIM`, and `LOWER` (or modern `TEXTAFTER`) rather than fixed character counts.",
      sampleAnswer:
        "Because email lengths vary, we cannot hardcode a character count in `RIGHT`. In any version of Excel, I first trim spaces and lowercase the text, then locate `'@'` with `FIND`: `=LOWER(RIGHT(TRIM(A2), LEN(TRIM(A2)) - FIND(\"@\", TRIM(A2))))`—or using `MID` cleanly: `=LOWER(MID(TRIM(A2), FIND(\"@\", TRIM(A2))+1, 255))`. In Microsoft 365, `TEXTAFTER` makes this even cleaner: `=LOWER(TEXTAFTER(TRIM(A2), \"@\"))`.",
      keyPoints: [
        "Always `TRIM` before measuring `LEN` or `FIND` so trailing spaces don't leak into the result.",
        "Combine `FIND` with `MID`/`RIGHT` so extraction adapts to any string length.",
        "`TEXTAFTER` and `TEXTSPLIT` simplify delimiter extraction in modern Excel 365.",
      ],
      quickCheck: {
        prompt:
          "What does `=MID(\"INV-2026-045\", 5, 4)` return?",
        options: ["INV-", "2026", "-202", "045"],
        correctIndex: 1,
        explanation:
          "Starting at the 5th character (`2`) and extracting 4 characters gives `\"2026\"`.",
      },
    },
    {
      id: "iq-ex-5-2",
      question:
        "Why might `=VLOOKUP(A2, B:C, 2, FALSE)` return `#N/A` even when the ID in `A2` looks identical to the ID in `B10`?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Diagnostic instinct for invisible text issues: leading/trailing spaces, non-breaking spaces (`CHAR(160)`), line breaks (`CLEAN`), or text-vs-number type mismatches.",
      sampleAnswer:
        "Visual equality often hides string differences. First, I check `=LEN(A2)=LEN(B10)`—if lengths differ, there are invisible leading or trailing spaces, which `TRIM()` removes (or `SUBSTITUTE(..., CHAR(160), \"\")` for web non-breaking spaces). Second, I check `=ISNUMBER(A2)` vs `=ISNUMBER(B10)`: `'1001'` stored as text will never match `1001` stored as a number. Third, I check for hidden newline characters using `CLEAN()`. Fixing the type mismatch or normalizing both keys with `TRIM(CLEAN(...))` resolves 99% of phantom `#N/A` errors.",
      keyPoints: [
        "`LEN()` quickly exposes invisible trailing spaces.",
        "`ISNUMBER()` exposes text-vs-number mismatches on numeric IDs like zip codes or SKUs.",
        "`TRIM` removes extra spaces; `CLEAN` strips non-printable characters like line breaks.",
      ],
      followUpTip:
        "Mention testing exact cell equality directly with `=A2=B10` to verify whether Excel considers two seemingly identical cells equal.",
      quickCheck: {
        prompt:
          "You run `=TRIM(\"  North   West \")`. What does Excel return?",
        options: [
          "\"North   West\"",
          "\"North West\"",
          "\"NorthWest\"",
        ],
        correctIndex: 1,
        explanation:
          "Excel's `TRIM()` removes leading and trailing spaces AND collapses multiple internal spaces down to a single space.",
      },
    },
    {
      id: "iq-ex-5-3",
      question:
        "Compare `&` / `CONCAT` with `TEXTJOIN` when combining address fields where `Address_Line_2` is often blank.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Awareness of `TEXTJOIN`'s `ignore_empty` parameter to avoid ugly double delimiters like `'123 Main St, , Austin'`.",
      sampleAnswer:
        "Using `=A2 & \", \" & B2 & \", \" & C2` or `CONCAT` leaves an awkward extra comma whenever `B2` (`Address_Line_2`) is blank, producing `'123 Main St, , Austin'`. `TEXTJOIN(\", \", TRUE, A2:C2)` solves this in one step because setting the second argument (`ignore_empty`) to `TRUE` automatically skips blank cells and only inserts commas between populated fields.",
      keyPoints: [
        "`&` and `CONCAT` include blank cells and leave duplicate delimiters.",
        "`TEXTJOIN(delimiter, TRUE, range)` skips empty cells cleanly.",
      ],
    },
  ],

  "excel/date-and-time-functions": [
    {
      id: "iq-ex-6-1",
      question:
        "How does Excel store dates and times under the hood, and how does that affect subtracting two timestamps?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowledge of Excel's serial date system (integer = days since Jan 1, 1900; decimal fraction = time of day) and formatting pitfalls.",
      sampleAnswer:
        "Excel stores dates as sequential integer serial numbers where `1` represents January 1, 1900, and times as fractional decimals of a 24-hour day (e.g., `0.5` is 12:00 PM, `0.25` is 6:00 AM). Because they are just numbers, `Ship_Date - Order_Date` gives exact elapsed days, and multiplying `(End_Time - Start_Time) * 24` converts elapsed time into decimal hours. A frequent gotcha is seeing `1900-01-05` after subtracting two dates—that simply means Excel auto-formatted the difference as a Date instead of a General/Number format.",
      keyPoints: [
        "Whole numbers = days; decimal fractions = portion of a 24-hour day.",
        "Multiply timestamp differences by `24` to get decimal hours (or `1440` for minutes).",
        "Always format date-difference cells as Number/General, not Date.",
      ],
      quickCheck: {
        prompt:
          "You subtract `Order_Timestamp` (`2026-05-01 09:00`) from `Resolved_Timestamp` (`2026-05-01 15:00`) in Excel. How do you convert the result into `6.0` hours?",
        options: [
          "Leave as `=B2-A2` and format as General",
          "Multiply by 24: `=(B2-A2)*24`",
          "Divide by 24: `=(B2-A2)/24`",
          "Use `=HOUR(B2-A2)` for multi-day durations",
        ],
        correctIndex: 1,
        explanation:
          "Because `6 hours` is `0.25` of a day in Excel serial time, multiplying `(B2-A2)*24` converts it to `6.0` hours (and works even across multiple days, unlike `HOUR()` which wraps at 24).",
      },
    },
    {
      id: "iq-ex-6-2",
      question:
        "Your Operations team has a 2-business-day SLA for shipping orders, excluding weekends and company holidays listed in `Holidays!$A$2:$A$12`. How would you calculate SLA compliance in Excel?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Use of `NETWORKDAYS` (with the optional holidays range) and awareness of same-day counting behavior (`NETWORKDAYS` is inclusive of start and end dates).",
      sampleAnswer:
        "I use `NETWORKDAYS(Order_Date, Ship_Date, Holidays!$A$2:$A$12)`—or `NETWORKDAYS.INTL` if the region has non-Saturday/Sunday weekends. One subtle trap with `NETWORKDAYS` is that it counts BOTH start and end dates inclusively: if an order arrives Monday and ships Monday, `NETWORKDAYS` returns `1`, not `0`. So if '2 business days' means elapsed business days after the order date, I subtract 1: `=IF((NETWORKDAYS(A2, B2, Holidays!$A$2:$A$12)-1)<=2, \"On Time\", \"SLA Breach\")`.",
      keyPoints: [
        "`NETWORKDAYS(start, end, [holidays])` excludes Sat/Sun plus custom holiday dates.",
        "`NETWORKDAYS` is inclusive of both endpoints, so subtract `1` for elapsed days.",
        "Use `NETWORKDAYS.INTL` for custom weekend schedules (e.g., Fri–Sat).",
      ],
      quickCheck: {
        prompt:
          "Which function calculates the last calendar day of the month 3 months after the date in `A2`?",
        options: [
          "=EDATE(A2, 3)",
          "=EOMONTH(A2, 3)",
          "=MONTH(A2)+3",
        ],
        correctIndex: 1,
        explanation:
          "`EOMONTH(start_date, months)` returns the exact end-of-month date `n` months ahead (`EDATE` preserves the same day of the month).",
      },
    },
    {
      id: "iq-ex-6-3",
      question:
        "When grouping monthly sales in Excel, why is `=TEXT(A2, \"yyyy-mm\")` better than `=TEXT(A2, \"mmm yyyy\")` or `=MONTH(A2)`?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding of chronological sorting vs alphabetical sorting and multi-year collisions.",
      sampleAnswer:
        "`=MONTH(A2)` returns `1` to `12`, which merges January 2025 and January 2026 together if your dataset spans multiple years. `=TEXT(A2, \"mmm yyyy\")` fixes the year collision, but because it outputs text like `'Apr 2026'` and `'Feb 2026'`, sorting A–Z puts `'Apr'` before `'Feb'`! Using `=TEXT(A2, \"yyyy-mm\")` (`'2026-02'`, `'2026-04'`) sorts chronologically even as text—or better yet, `=EOMONTH(A2, -1)+1` keeps a real Excel Date (first of the month) formatted as `\"mmm yyyy\"` so charts and PivotTables stay truly chronological.",
      keyPoints: [
        "`MONTH()` drops the year and collapses multi-year data.",
        "`\"yyyy-mm\"` sorts alphabetically in chronological order.",
        "`EOMONTH(A2, -1)+1` preserves a true numeric date for date axes and PivotTables.",
      ],
    },
  ],

  "excel/lookup-functions": [
    {
      id: "iq-ex-7-1",
      question:
        "Compare `VLOOKUP`, `INDEX-MATCH`, and `XLOOKUP`. Why do senior analysts avoid `VLOOKUP` in production models?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowledge of `VLOOKUP`'s structural weaknesses (left-to-right only, fragile column index, approximate-match default) and how `INDEX-MATCH` / `XLOOKUP` solve them.",
      sampleAnswer:
        "`VLOOKUP` has three major risks in production: first, it defaults to approximate match (`TRUE`), silently returning wrong values if you forget `FALSE` or `0`. Second, it can only look right from the leftmost column of `table_array`. Third, it relies on a hardcoded `col_index_num`—if someone inserts a column inside the source table, `VLOOKUP` pulls the wrong column without throwing an error! `INDEX-MATCH` (`=INDEX(return_col, MATCH(key, lookup_col, 0))`) fixes all three and works in all Excel versions. `XLOOKUP(key, lookup_col, return_col, \"Not Found\")` is the modern standard: it defaults to exact match, looks in any direction, survives column insertions, and handles missing values natively.",
      keyPoints: [
        "`VLOOKUP` breaks silently if columns are inserted and defaults to approximate match.",
        "`INDEX-MATCH` is direction-independent and works across legacy Excel versions.",
        "`XLOOKUP` defaults to exact match and has built-in `[if_not_found]` handling.",
      ],
      quickCheck: {
        prompt:
          "Someone inserts a new column in the middle of your lookup table (`D:G`). Which formula will STILL return the correct column automatically?",
        options: [
          "=VLOOKUP(A2, D:G, 4, FALSE)",
          "=INDEX(G:G, MATCH(A2, D:D, 0))",
          "=HLOOKUP(A2, D:G, 4, FALSE)",
        ],
        correctIndex: 1,
        explanation:
          "Because `INDEX` references `G:G` directly, inserting a column shifts `G:G` to `H:H` automatically, whereas `VLOOKUP`'s hardcoded `4` points to the wrong column.",
      },
    },
    {
      id: "iq-ex-7-2",
      question:
        "How would you perform a lookup using TWO criteria—for example, finding Unit Price based on both `Product_ID` (`A2`) and `Region` (`B2`)?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Ability to handle multi-key lookups cleanly via `XLOOKUP` boolean multiplication, concatenation, or `SUMIFS`/`FILTER`.",
      sampleAnswer:
        "With `XLOOKUP` in modern Excel, I use boolean multiplication where `(col1=val1)*(col2=val2)` produces `1` only where both match: `=XLOOKUP(1, (Rates!A:A=A2)*(Rates!B:B=B2), Rates!C:C, \"Missing\")`. In older Excel versions without `XLOOKUP`, I either create a concatenated helper key (`=A2&\"|\"&B2`) in the lookup table or use `INDEX-MATCH` with an array expression, or if the return value is a unique numeric price, `=SUMIFS(Rates!C:C, Rates!A:A, A2, Rates!B:B, B2)` works fast without array formulas.",
      keyPoints: [
        "`XLOOKUP(1, (r1=v1)*(r2=v2), return_range)` handles multi-criteria lookups without helper columns.",
        "`SUMIFS` is a fast alternative when returning a unique numeric value.",
        "Concatenated helper keys (`A2&\"|\"&B2`) remain very fast on 100k+ row tables.",
      ],
      followUpTip:
        "Mention using a delimiter like `\"|\"` when concatenating keys (`\"12\"&\"34\"` vs `\"123\"&\"4\"`) to prevent accidental key collisions.",
      quickCheck: {
        prompt:
          "What does `XLOOKUP` return if there are TWO matching rows for `Product_ID` in the lookup column?",
        options: [
          "The sum of both rows",
          "The first matching row found (by default, top-to-bottom)",
          "A `#SPILL!` error",
        ],
        correctIndex: 1,
        explanation:
          "By default (`search_mode = 1`), `XLOOKUP` returns the first match from top to bottom. Use `FILTER` if you want all matching rows, or `search_mode = -1` for the last match.",
      },
    },
    {
      id: "iq-ex-7-3",
      question:
        "When IS an approximate match (`TRUE` in `VLOOKUP` or `match_mode = -1` in `XLOOKUP`) actually useful in real analyst work?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Practical use cases like tax brackets, shipping weight tiers, or commission bands rather than treating approximate match as useless.",
      sampleAnswer:
        "Approximate match is ideal for continuous tier lookups—such as tax brackets, discount volume tiers, or shipping weight slabs—where you don't want to list every possible dollar or gram. For example, if commissions are 5% from $0, 8% from $10,000, and 12% from $25,000, sorting the tier thresholds ascending and using `=XLOOKUP(Sales, Tier_Min, Rate, , -1)` (exact match or next smaller item) maps `$18,450` directly to `8%` without writing messy nested `IF`s.",
      keyPoints: [
        "Great for tax brackets, bonus tiers, and pricing slabs.",
        "`VLOOKUP(..., TRUE)` requires the lookup column to be sorted ascending; `XLOOKUP`'s `match_mode = -1` finds the next smaller item cleanly.",
      ],
    },
  ],

  "excel/conditional-formatting": [
    {
      id: "iq-ex-8-1",
      question:
        "How do you write a Conditional Formatting rule that highlights an ENTIRE row in red whenever column E (`Status`) equals `'Overdue'`?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Correct mixed-reference formula (`=$E2=\"Overdue\"`), selecting the full table range starting at row 2, and understanding relative row evaluation.",
      sampleAnswer:
        "First, select the entire data range starting from the top data row (e.g., `A2:G100`). Then go to Home -> Conditional Formatting -> New Rule -> 'Use a formula to determine which cells to format' and enter `=$E2=\"Overdue\"`. The `$` before `E` is critical: it locks column E so cells in columns A, B, C, etc., all check column E, while leaving `2` unlocked so row 3 checks `$E3`, row 4 checks `$E4`, and so on.",
      keyPoints: [
        "Select the full range (`A2:G100`) before creating the rule.",
        "Lock the column only (`=$E2=\"Overdue\"`), NOT `$E$2` and NOT `E2`.",
        "Always anchor the formula row number (`2`) to the active/top row of your selection.",
      ],
      quickCheck: {
        prompt:
          "You select `A2:F50` and apply Conditional Formatting with the formula `=E2=\"Overdue\"` (without `$`). What happens?",
        options: [
          "The entire row turns red when E is Overdue",
          "Only column A checks E2; column B checks F2, column C checks G2, breaking the row highlight",
          "Excel deletes the rule",
        ],
        correctIndex: 1,
        explanation:
          "Without `$` before `E`, the column reference shifts across columns A through F, so columns B–F evaluate the wrong columns.",
      },
    },
    {
      id: "iq-ex-8-2",
      question:
        "How can Conditional Formatting create visual noise or performance slowdowns in large workbooks, and what best practices prevent this?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Sensible dashboard restraint (visual hierarchy) and rule-fragmentation awareness caused by copy-pasting cells.",
      sampleAnswer:
        "Visually, slapping red-yellow-green colour scales on five columns turns a report into a 'Christmas tree' where nothing stands out—analysts should reserve bold alert colours for the 1–2 KPIs needing action and use subtle Data Bars or soft fills elsewhere. Technically, copy-pasting formatted rows fragments Conditional Formatting into hundreds of overlapping rules on individual cells, which slows down workbook recalculation. I periodically open Manage Rules -> 'This Worksheet' to consolidate ranges and delete redundant rules, and use 'Paste Values' when moving data.",
      keyPoints: [
        "Highlight exceptions and action items rather than colouring every column.",
        "Copy-pasting creates fragmented duplicate rules that slow large workbooks.",
        "Audit Manage Rules periodically to keep clean contiguous ranges.",
      ],
      quickCheck: {
        prompt:
          "Which Conditional Formatting feature displays proportional horizontal bars directly inside numeric table cells?",
        options: ["Icon Sets", "Data Bars", "Duplicate Values"],
        correctIndex: 1,
        explanation:
          "Data Bars render inline horizontal bars scaled to cell values, making comparisons fast without adding a separate chart.",
      },
    },
  ],

  "excel/data-validation": [
    {
      id: "iq-ex-9-1",
      question:
        "Why is Data Validation critical for downstream PivotTables and SQL/Power BI imports, and how do you build a dynamic dropdown list that updates when new categories are added?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Connection between entry-time standardization (`'USA'` vs `'U.S.A.'`) and using an Excel Table or `UNIQUE()` spill range as the dropdown source.",
      sampleAnswer:
        "Without Data Validation, users enter `'NY'`, `'New York'`, and `'N.Y.'`, which splits one state into three separate bars in a PivotTable or Power BI chart. To prevent this, I apply Data -> Data Validation -> Allow: List. Instead of typing a static comma-separated list, I store approved categories in a single-column Excel Table on a dedicated `Lists` tab (say `tbl_Regions[Region]`) or reference a dynamic spill cell with `=Lists!$A$2#`. That way, adding a new region automatically updates every dropdown in the workbook.",
      keyPoints: [
        "Prevents categorical typos before data ever enters reports or databases.",
        "Reference a dedicated `Lists` table or `#` spill range instead of hardcoded text lists.",
        "Pair with informative Input Messages and Stop/Warning Error Alerts.",
      ],
      quickCheck: {
        prompt:
          "You want a Data Validation dropdown in `Sheet1!B2:B100` to automatically pick up new items added to a `UNIQUE()` spill formula in `Lists!A2`. Which Source formula works?",
        options: [
          "=Lists!A2",
          "=Lists!$A$2#",
          "\"North,South,East\"",
        ],
        correctIndex: 1,
        explanation:
          "The `#` spill operator (`=Lists!$A$2#`) tells Data Validation to track the entire dynamic array returned by `Lists!A2`.",
      },
    },
    {
      id: "iq-ex-9-2",
      question:
        "Can a user still break a Data Validation rule in Excel, and how do you audit existing bad entries?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Awareness that Paste Values overwrites Data Validation and that 'Circle Invalid Data' catches legacy or pasted violations.",
      sampleAnswer:
        "Yes—Data Validation only checks manual typing (or when Alert Style is set to Stop); if someone copies and pastes a cell over a validated range, it overwrites the rule completely! Also, applying validation to existing dirty data does not auto-delete bad entries. To audit a sheet, I click Data -> Data Validation -> Circle Invalid Data, which draws red ovals around any pre-existing or pasted values that violate the rules, and I educate users to use Paste Values when importing.",
      keyPoints: [
        "Standard Copy-Paste overwrites Data Validation rules on target cells.",
        "Use 'Circle Invalid Data' to spotlight legacy or pasted rule violations.",
        "Choose 'Stop' error alert style to strictly block invalid manual entries.",
      ],
      quickCheck: {
        prompt:
          "Which Error Alert style in Data Validation strictly prevents the user from entering an unlisted value?",
        options: ["Information", "Warning", "Stop"],
        correctIndex: 2,
        explanation:
          "'Information' and 'Warning' let users click Yes/OK to override the rule, whereas 'Stop' blocks invalid manual entry.",
      },
    },
  ],

  "excel/sorting-and-filtering": [
    {
      id: "iq-ex-10-1",
      question:
        "You apply a header filter to show only `'North'` region orders, yet your total cell at the bottom (`=SUM(D2:D500)`) still shows the grand total for all regions. Why, and how do you fix it?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding `SUBTOTAL(9, ...)` or `SUBTOTAL(109, ...)` / `AGGREGATE` vs standard `SUM` on filtered tables.",
      sampleAnswer:
        "Standard `SUM` and `AVERAGE` always read every cell in the range—including rows hidden by a filter. To aggregate only visible filtered rows, I use `=SUBTOTAL(9, D2:D500)` (or `=SUBTOTAL(109, D2:D500)` if I also want manually hidden rows ignored). Function number `9` performs a filtered `SUM`, `1` performs `AVERAGE`, and `3` performs `COUNTA`. Using an Excel Table with the Total Row turned on (`Ctrl + Shift + T`) inserts `SUBTOTAL` formulas automatically.",
      keyPoints: [
        "`SUM` ignores filter state and sums hidden rows.",
        "`SUBTOTAL(9, range)` sums visible rows only; `109` ignores manually hidden rows too.",
        "Excel Table Total Rows generate `SUBTOTAL` formulas automatically.",
      ],
      quickCheck: {
        prompt:
          "Which formula calculates the average of ONLY the visible rows in a filtered column `E2:E200`?",
        options: [
          "=AVERAGE(E2:E200)",
          "=SUBTOTAL(1, E2:E200)",
          "=SUBTOTAL(9, E2:E200)",
          "=SUMIF(E2:E200, \"visible\")",
        ],
        correctIndex: 1,
        explanation:
          "In `SUBTOTAL(function_num, ref)`, `1` (or `101`) is `AVERAGE`, whereas `9` (or `109`) is `SUM`.",
      },
    },
    {
      id: "iq-ex-10-2",
      question:
        "How does the dynamic `FILTER()` function in Excel 365 differ from traditional AutoFilter dropdowns, and how do you combine multiple AND/OR criteria inside `FILTER()`?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Familiarity with dynamic arrays (`FILTER(array, include, [if_empty])`), `*` for AND, `+` for OR, and `#SPILL!` troubleshooting.",
      sampleAnswer:
        "Traditional AutoFilter hides rows in place, which modifies the source sheet view. The `FILTER()` function extracts matching rows dynamically into a clean output area without touching the source table—ideal for live report tabs. Inside `FILTER()`, you combine AND conditions by multiplying boolean arrays `((Region=\"East\")*(Sales>500))` and OR conditions by adding them `((Region=\"East\")+(Region=\"West\"))`, plus pass a fallback like `\"No matches\"` as the third argument. If cells below the formula contain text, Excel shows `#SPILL!`, so the output area must stay clear.",
      keyPoints: [
        "`FILTER()` spills a live dynamic subset without altering the source table.",
        "Use `*` for AND logic and `+` for OR logic in the `include` argument.",
        "Clear any blocking cells below/right to resolve `#SPILL!` errors.",
      ],
      quickCheck: {
        prompt:
          "In `=FILTER(A2:D100, (B2:B100=\"West\") + (B2:B100=\"South\"), \"None\")`, what does the `+` operator do?",
        options: [
          "Requires a row to be both West AND South",
          "Matches rows where Region is West OR South",
          "Adds the text strings together",
        ],
        correctIndex: 1,
        explanation:
          "In dynamic array boolean logic, `+` acts as logical OR and `*` acts as logical AND.",
      },
    },
    {
      id: "iq-ex-10-3",
      question:
        "What happens if you select a single column in a non-table range and choose 'Continue with the current selection' when sorting, and how do you prevent that mistake?",
      difficulty: "Beginner",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Data-integrity discipline: understanding row scrambling and enforcing Excel Tables or single-cell sort habits.",
      sampleAnswer:
        "Sorting a single column alone detaches those values from every other column in the row—for example, customer names reorder A–Z while their revenue numbers stay in place, permanently corrupting the dataset! To prevent this, I always convert raw datasets to Excel Tables (`Ctrl + T`) before exploring, or click a single cell inside the contiguous block rather than highlighting one column, and check row alignment before and after sorting.",
      keyPoints: [
        "Sorting one column independently scrambles row integrity.",
        "Using `Ctrl + T` Tables or clicking a single cell keeps all columns locked together.",
      ],
    },
  ],

  "excel/pivottables": [
    {
      id: "iq-ex-11-1",
      question:
        "Walk through how you would use a PivotTable to compare each product category's share of total revenue AND its Year-over-Year change without writing external formulas.",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Fluency with PivotTable areas (Rows/Columns/Values) and 'Show Values As' options (`% of Grand Total`, `% Difference From`).",
      sampleAnswer:
        "First, I drag `Category` to Rows, `Year` to Columns, and `Revenue` into Values twice. On the first `Revenue` field, I right-click -> Show Values As -> `% of Column Total` (or `% of Grand Total`) to show revenue mix. On the second `Revenue` field, I right-click -> Show Values As -> `% Difference From` with Base Field `Year` and Base Item `(previous)` to display automatic YoY growth rates. I can also right-click any date field -> Group by Years and Quarters for time-series drilldowns.",
      keyPoints: [
        "Drag the same metric into Values multiple times to show raw totals alongside `%` calculations.",
        "'Show Values As' computes `% of Grand Total`, `Rank`, and `% Difference From` natively.",
        "Date grouping rolls daily transactions into Months, Quarters, and Years automatically.",
      ],
      quickCheck: {
        prompt:
          "You drag `Revenue` into a PivotTable's Values area, and it shows `Count of Revenue` instead of `Sum of Revenue`. What is the most common reason?",
        options: [
          "The PivotTable is full",
          "The Revenue column contains at least one blank cell or text value",
          "Revenue values are too large for SUM",
        ],
        correctIndex: 1,
        explanation:
          "Excel defaults numeric columns to `Count` whenever the column contains blank cells or non-numeric text strings.",
      },
    },
    {
      id: "iq-ex-11-2",
      question:
        "In a PivotTable showing Profit Margin %, why is averaging a `Margin %` column wrong, and how do you compute true Profit Margin % inside the PivotTable?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding of ratio aggregation bias (sum of ratios vs ratio of sums) and PivotTable Calculated Fields.",
      sampleAnswer:
        "If Order 1 has $100 revenue with $10 profit (10% margin) and Order 2 has $1,000 revenue with $500 profit (50% margin), averaging the Margin column gives 30%, whereas the true margin is `$510 / $1,100 = 46.4%`. Inside a PivotTable, I solve this by going to PivotTable Analyze -> Fields, Items & Sets -> Calculated Field, naming it `Profit Margin %`, and entering `=Profit / Revenue` (or `=IFERROR(Profit / Revenue, 0)`). PivotTable Calculated Fields always sum the numerator and denominator first at the current row/column granularity before dividing.",
      keyPoints: [
        "Never average pre-calculated percentages in a PivotTable.",
        "Use a Calculated Field (`=Profit / Revenue`) so Excel sums totals before dividing.",
        "Use `IFERROR` inside the Calculated Field or Value Field format options to handle zero denominators.",
      ],
      followUpTip:
        "Note that if you load the table into Excel's Data Model (Power Pivot), you can write an even cleaner DAX measure `DIVIDE(SUM(Orders[Profit]), SUM(Orders[Revenue]))`.",
      quickCheck: {
        prompt:
          "After correcting 10 typos in the source Excel Table, why does your PivotTable still show the old numbers?",
        options: [
          "PivotTables are static snapshots and must be refreshed (`Alt + F5` or Refresh All)",
          "PivotTables only read the first 100 rows",
          "You need to delete and recreate the PivotTable",
        ],
        correctIndex: 0,
        explanation:
          "PivotTables read from an internal Pivot Cache; changes to source data appear only after clicking Refresh.",
      },
    },
    {
      id: "iq-ex-11-3",
      question:
        "What is `GETPIVOTDATA`, and why does it sometimes frustrate analysts when dragging formulas next to a PivotTable?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Awareness of how clicking inside a PivotTable generates `GETPIVOTDATA(...)` and when to keep it vs toggle it off.",
      sampleAnswer:
        "When you type `=` and click a PivotTable cell, Excel automatically generates `=GETPIVOTDATA(\"Revenue\", $A$3, \"Region\", \"West\")` instead of `=B5`. If you drag that formula down a column, every row stays locked on `'West'`! You can either turn off 'Generate GetPivotData' under PivotTable Analyze -> Options, OR leverage `GETPIVOTDATA` intentionally on executive summary tabs by replacing the hardcoded `\"West\"` string with a cell reference like `A10` so the lookup stays immune to PivotTable row shifts.",
      keyPoints: [
        "Default `GETPIVOTDATA` hardcodes labels, preventing normal formula dragging.",
        "Replacing hardcoded labels with cell references turns `GETPIVOTDATA` into a layout-safe lookup.",
      ],
    },
  ],

  "excel/pivotcharts": [
    {
      id: "iq-ex-12-1",
      question:
        "How do you make a single Slicer control three different PivotCharts on an Excel dashboard, and when will Excel refuse to link them?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowledge of Slicer -> Report Connections and the requirement that PivotTables must share the same Pivot Cache / data source (unless using Data Model relationships).",
      sampleAnswer:
        "To connect one Slicer to multiple PivotCharts, I right-click the Slicer -> Report Connections and check every PivotTable I want controlled. However, if a PivotTable doesn't appear in that list, it is because it was built from a separate Pivot Cache or different source table. To ensure they all share one cache, I either create the second and third PivotTables by copying and pasting the first PivotTable, or load the tables into Excel's Data Model where relationships allow cross-table Slicer filtering.",
      keyPoints: [
        "Use Right-click Slicer -> Report Connections to sync multiple PivotCharts.",
        "Standard PivotTables must share the same data source / Pivot Cache to share a Slicer.",
        "Copy-pasting an existing PivotTable guarantees a shared cache.",
      ],
      quickCheck: {
        prompt:
          "You created two PivotTables from two different CSV tabs and want one `Region` Slicer to filter both PivotCharts. Why doesn't the second PivotTable show up under Report Connections?",
        options: [
          "Excel only allows one chart per Slicer",
          "The PivotTables use different data sources / Pivot Caches (not linked via the Data Model)",
          "You must hide field buttons first",
        ],
        correctIndex: 1,
        explanation:
          "Report Connections only lists PivotTables sharing the exact same Pivot Cache—or tables connected in Excel's Data Model.",
      },
    },
    {
      id: "iq-ex-12-2",
      question:
        "What formatting steps do you take to make a default Excel PivotChart look clean and executive-ready?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Practical visual hygiene: hiding grey field buttons, removing clutter (excess gridlines/legends), adding clear action titles, and using Timeline/Slicers.",
      sampleAnswer:
        "Default PivotCharts come with clunky grey 'Sum of Sales' and 'Region' field buttons that distract readers when Slicers already handle filtering. First, I right-click any grey button and select 'Hide All Field Buttons on Chart.' Next, I remove redundant legends on single-series charts, soften or remove gridlines, sort bars from largest to smallest so the ranking is effortless to scan, and write a clear descriptive title with units (e.g., 'Monthly Revenue ($K) by Category').",
      keyPoints: [
        "Hide All Field Buttons on Chart when Slicers control interactivity.",
        "Sort bar/column charts by value descending for instant comparison.",
        "Keep titles, axis units, and colour palettes clean and consistent.",
      ],
      quickCheck: {
        prompt:
          "How do you remove the grey interactive filter buttons from a PivotChart without disconnecting it from its PivotTable?",
        options: [
          "Copy and paste the chart as a static PNG image",
          "Right-click a field button -> Hide All Field Buttons on Chart",
          "Delete the Values field from the PivotTable",
        ],
        correctIndex: 1,
        explanation:
          "'Hide All Field Buttons on Chart' removes the visual clutter while keeping the PivotChart 100% live and connected to Slicers.",
      },
    },
  ],

  "excel/power-query-in-excel": [
    {
      id: "iq-ex-13-1",
      question:
        "Describe a repetitive weekly Excel reporting problem you would solve with Power Query instead of formulas or VBA, and explain how Power Query handles new monthly files.",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding of repeatable ETL ('Applied Steps'), the 'From Folder' connector, and zero-code automation benefits over manual copy-paste or fragile VBA.",
      sampleAnswer:
        "Whenever a team receives weekly or monthly CSV exports in the same structure—say 12 regional sales files dropped into a shared folder—manually copying, trimming spaces, fixing date formats, and appending them wastes hours and invites human error. In Power Query, I use Data -> Get Data -> From File -> From Folder to point at the folder once. Every cleaning click—filtering out blank rows, splitting columns, setting data types, and removing duplicates—is recorded in Applied Steps (M code). Next month, someone simply drops the 13th CSV into that folder and clicks Data -> Refresh All, and the entire pipeline reruns cleanly in seconds.",
      keyPoints: [
        "'From Folder' automatically appends new files matching the schema on Refresh.",
        "Applied Steps create an auditable, replayable ETL recipe without VBA.",
        "Skills transfer 1-to-1 into Power BI's Power Query Editor.",
      ],
      quickCheck: {
        prompt:
          "Which Power Query pane stores your sequence of cleaning actions so they replay automatically every time you click Refresh All?",
        options: [
          "Formula Bar",
          "Applied Steps",
          "PivotTable Fields",
          "Conditional Formatting Rules",
        ],
        correctIndex: 1,
        explanation:
          "The Applied Steps pane records each transformation in sequential order as M code to replay on refresh.",
      },
    },
    {
      id: "iq-ex-13-2",
      question:
        "You receive a budget spreadsheet structured with `Product` in column A and `Jan`, `Feb`, `Mar` ... `Dec` as 12 separate columns across the top. Why is that hard to analyze in a PivotTable, and how do you fix it in Power Query?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Recognition of wide vs tall (long) tabular format and the exact 'Unpivot Other Columns' workflow in Power Query.",
      sampleAnswer:
        "A wide table with 12 month columns forces you to drag 12 separate fields into a PivotTable and makes year-over-year filtering or trend charting painful. In Power Query, I select the `Product` column (and any other fixed ID columns), right-click the header, and choose 'Unpivot Other Columns.' That collapses all 12 month columns into just two clean columns—`Attribute` (renamed to `Month`) and `Value` (renamed to `Budget`). Using 'Unpivot Other Columns' rather than selecting Jan–Dec specifically also ensures that if a 13th month column appears later, it unpivots automatically.",
      keyPoints: [
        "PivotTables and BI tools require tall (normalized) tables with one `Date/Month` column and one `Value` column.",
        "'Unpivot Other Columns' is future-proof when new period columns are added.",
      ],
      followUpTip:
        "Mention setting the final `Budget` column to Decimal Number or Currency in Power Query so PivotTables default to `Sum` rather than `Count`.",
      quickCheck: {
        prompt:
          "If a 50-row table has `Product` plus 12 monthly sales columns (`Jan`–`Dec`), how many rows will it have after unpivoting the 12 month columns?",
        options: ["12 rows", "62 rows", "600 rows", "50 rows"],
        correctIndex: 2,
        explanation:
          "Each of the 50 products generates 12 monthly rows (`50 × 12 = 600` rows).",
      },
    },
    {
      id: "iq-ex-13-3",
      question:
        "How does Power Query Merge differ from Excel `XLOOKUP`, and when would you pick one over the other?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding of relational join types (Left, Inner, Anti-join), 1-to-many expansion in Merge vs 1-to-1 return in `XLOOKUP`, and workbook performance.",
      sampleAnswer:
        "`XLOOKUP` lives on the grid and returns a single matching cell per row—great for ad-hoc lookups in smaller sheets. Power Query Merge performs SQL-style joins (Left Outer, Inner, Left Anti, Full Outer) before data even lands on the Excel grid. If you have 200,000 rows, replacing 200,000 `XLOOKUP` formulas with a Power Query Merge dramatically shrinks file size and eliminates recalculation lag. Also, a Left Anti-join in Power Query instantly surfaces orphan records (e.g., orders with missing SKUs), and Merge supports 1-to-many matches cleanly.",
      keyPoints: [
        "Power Query Merge supports full SQL join types including Left Anti-join for exception checks.",
        "Merging upstream avoids hundreds of thousands of volatile grid lookup formulas.",
      ],
    },
  ],

  "excel/dashboard-creation": [
    {
      id: "iq-ex-14-1",
      question:
        "How do you structure tabs in a professional Excel dashboard workbook so it doesn't break when data grows?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Clean 3-tier workbook architecture (`Raw/Clean Data` -> `Calculations/Pivots` -> `Dashboard`) and separation of logic from presentation.",
      sampleAnswer:
        "I always separate the workbook into three clear layers. First, a `Data` tab holding the Power Query output or clean Excel Table—never touched for visual styling. Second, an `Analysis` or `Calculations` tab holding all supporting PivotTables and summary formulas; keeping PivotTables off the Dashboard tab prevents them from overlapping or pushing charts out of alignment when refreshed. Third, the `Dashboard` tab itself: gridlines hidden (`View -> Gridlines`), 3–5 focused KPI cards at the top, PivotCharts below, and connected Slicers on the left or top edge.",
      keyPoints: [
        "Three-layer separation: Data -> Analysis/Pivots -> Dashboard.",
        "Keeping PivotTables on a separate tab prevents layout collisions upon refresh.",
        "Hide gridlines and lock consistent fonts/colours across cards and charts.",
      ],
      quickCheck: {
        prompt:
          "Why is placing PivotTables directly behind or beside charts on the main Dashboard tab risky?",
        options: [
          "PivotCharts only work when on a separate sheet",
          "When data refreshes and a PivotTable expands in rows or columns, it can overwrite or shift dashboard layout",
          "Excel limits dashboards to 2 PivotTables",
        ],
        correctIndex: 1,
        explanation:
          "Expanding PivotTables can collide with adjacent cells, cards, or charts unless isolated on a dedicated Calculations tab.",
      },
    },
    {
      id: "iq-ex-14-2",
      question:
        "How do you create dynamic KPI summary cards on an Excel dashboard that update whenever Slicers are clicked?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Linking shapes/text boxes via the Formula Bar (`=Analysis!B4`) to PivotTable cells or `GETPIVOTDATA` outputs, and formatting for readability.",
      sampleAnswer:
        "I first build a tiny single-value PivotTable on the `Analysis` tab for each headline KPI (like Total Revenue, Order Count, Average Order Value) and connect all of them to the dashboard's Slicers via Report Connections. Next, on the `Dashboard` tab, I insert a clean rounded rectangle or Text Box, click inside the Formula Bar (not inside the box text), and type `=Analysis!B4` (pointing to the PivotTable's Grand Total cell). That lets me resize, bold, and position the KPI freely inside a styled card while staying 100% live with every Slicer click.",
      keyPoints: [
        "Point the Formula Bar of a Shape/Text Box to a single-cell reference (`=Analysis!B4`).",
        "Connect the underlying KPI PivotTables to the same Slicers as the charts.",
      ],
      quickCheck: {
        prompt:
          "When linking a Text Box on a dashboard to cell `Analysis!B4`, where must you type `=Analysis!B4`?",
        options: [
          "Directly inside the text area of the Text Box",
          "In the Excel Formula Bar while the Text Box border is selected",
          "Inside Conditional Formatting",
        ],
        correctIndex: 1,
        explanation:
          "Typing inside the Text Box treats `=Analysis!B4` as literal text; typing in the Formula Bar binds it dynamically to the cell value.",
      },
    },
    {
      id: "iq-ex-14-3",
      question:
        "A VP asks you to fit 14 charts covering every metric in the database onto a single Excel dashboard tab. How do you respond?",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Stakeholder communication, prioritizing decision-driven design over cluttered 'kitchen-sink' dashboards.",
      sampleAnswer:
        "I would ask what 3 to 5 decisions the VP needs to make in their Monday review, then propose a primary executive view with headline KPIs and 4 core charts (trend, category breakdown, regional performance, and top/bottom exceptions), supplemented by Slicers for drilldowns. If secondary operational metrics are still needed by managers, I place them on a second `Detail / Deep Dive` tab rather than cramming 14 unreadable mini-charts onto one screen.",
      keyPoints: [
        "Clarify the core business decisions before building visuals.",
        "Keep executive views to 3–5 charts with white space; move granular metrics to drilldown tabs.",
      ],
    },
  ],

  "excel/practical-business-exercises": [
    {
      id: "iq-ex-15-1",
      question:
        "You have an `Orders` table (`Order_ID`, `SKU`, `Qty`, `Revenue`) and a `Catalog` table (`SKU`, `Category`, `Unit_Cost`). Walk through how you would identify which product categories are losing money.",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "End-to-end synthesis of `XLOOKUP` (with error handling), calculated columns in an Excel Table, and PivotTable aggregation.",
      sampleAnswer:
        "First, I convert both ranges into Excel Tables (`tbl_Orders` and `tbl_Catalog`). In `tbl_Orders`, I add a `Unit_Cost` column using `=XLOOKUP([@SKU], tbl_Catalog[SKU], tbl_Catalog[Unit_Cost], NA())` and a `Category` column similarly—using `NA()` or `\"Unmapped\"` so missing SKUs aren't silently treated as $0 cost! Next, I compute `Total_Cost = [@Unit_Cost]*[@Qty]` and `Profit = [@Revenue]-[@Total_Cost]`. Finally, I insert a PivotTable on a new tab with `Category` in Rows, `Sum of Revenue` and `Sum of Profit` in Values, plus a Calculated Field `=Profit/Revenue` for true Margin %, sorted ascending by Profit to surface loss-making categories immediately.",
      keyPoints: [
        "Pull `Unit_Cost` and `Category` via `XLOOKUP` without defaulting missing SKUs to `$0`.",
        "Compute row-level `Profit`, then summarize via PivotTable.",
        "Use a Calculated Field (`=Profit/Revenue`) rather than averaging row margins.",
      ],
      quickCheck: {
        prompt:
          "If a SKU in `Orders` is missing from `Catalog`, why is defaulting `XLOOKUP`'s `[if_not_found]` to `0` dangerous when calculating Profit?",
        options: [
          "It makes Excel crash",
          "It assumes the item cost $0, artificially inflating Profit to 100% margin",
          "PivotTables cannot sum zeros",
        ],
        correctIndex: 1,
        explanation:
          "Defaulting missing `Unit_Cost` to `0` hides unmapped SKUs and makes loss-making items look 100% profitable.",
      },
    },
    {
      id: "iq-ex-15-2",
      question:
        "In a sales commission workbook, reps earn 3% on sales up to $10,000, 5% on sales from $10,001 to $25,000, and 8% above $25,000 (flat rate on total sales). How would you build this cleanly so Finance can update the rates next quarter without touching formulas?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Parameterizing assumptions in a separate lookup table instead of hardcoding numbers inside formulas.",
      sampleAnswer:
        "Never hardcode `0.03`, `0.05`, `10000`, or `25000` inside an `IFS` formula, because Finance will inevitably change the tiers and forget to update every formula. Instead, I build a small `Commission_Tiers` reference table with `Min_Sales` (`0`, `10000.01`, `25000.01`) and `Rate` (`3%`, `5%`, `8%`) sorted ascending. Then I use `= [@Sales] * XLOOKUP([@Sales], tbl_Tiers[Min_Sales], tbl_Tiers[Rate], , -1)`. The `-1` match mode finds the exact threshold or next smaller tier automatically, and Finance only needs to edit the assumption table.",
      keyPoints: [
        "Separate model assumptions/rates into a dedicated parameter table.",
        "Use `XLOOKUP(..., -1)` for clean, scalable tier lookups.",
      ],
      quickCheck: {
        prompt:
          "Which Excel Table structured reference refers specifically to the `Revenue` cell on the CURRENT row?",
        options: [
          "tbl_Orders[Revenue]",
          "[@Revenue]",
          "[#All, Revenue]",
        ],
        correctIndex: 1,
        explanation:
          "The `@` symbol (`[@Revenue]`) is Excel's implicit intersection operator for 'this row' inside an Excel Table.",
      },
    },
    {
      id: "iq-ex-15-3",
      question:
        "Before sending an Excel analysis to leadership, what 4-step quality-assurance checklist do you run?",
      difficulty: "Beginner",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Professional rigor: reconciliation checks, error scans, formatting consistency, and Pivot/Query refresh discipline.",
      sampleAnswer:
        "First, I run an error check (`Go To Special -> Formulas -> Errors`) to verify zero `#N/A`, `#REF!`, or `#DIV/0!` cells exist anywhere. Second, I click Data -> Refresh All (`Ctrl + Alt + F5`) so every Power Query and PivotTable reflects the latest source data. Third, I reconcile key totals—checking that `SUM` across categories in the PivotTable ties out to the exact penny of the raw `Orders` table. Fourth, I check print/view polish: freeze panes on data tabs, hide gridlines on dashboards, and document assumptions on a Notes/Readme tab.",
      keyPoints: [
        "Scan for formula errors and run `Refresh All` before final delivery.",
        "Cross-foot PivotTable totals against raw data totals to verify zero dropped rows.",
      ],
    },
  ],
};
