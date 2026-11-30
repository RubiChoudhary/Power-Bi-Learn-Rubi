import { Lesson } from "@/utils/types";

export const EXCEL_LESSONS: Lesson[] = [
  {
    id: "ex-1",
    slug: "excel-interface-and-fundamentals",
    subjectId: "excel",
    title: "Excel Interface & Fundamentals",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Microsoft Excel is a digital grid of rows (numbers 1, 2, 3...) and columns (letters A, B, C...). Each box is called a cell (like `B2`). Learning how to navigate, select ranges, and use Excel Tables makes everything faster.",
    whyItMatters:
      "Excel is the universal language of business. Almost every dataset you receive from Finance, HR, or Sales will start as an Excel or CSV file.",
    realLifeExample: {
      industry: "Sales Operations",
      scenario:
        "A sales coordinator receives a 5,000-row price list and uses `Ctrl + T` to turn it into an Excel Table, automatically adding filters and dynamic formula expansion.",
    },
    visual: {
      type: "flow",
      title: "Anatomy of an Excel Workbook",
      caption: "From cell references to structured Excel Tables.",
      items: [
        { label: "Cell (e.g., B4)", detail: "Intersection of Column B and Row 4" },
        { label: "Range (B4:D10)", detail: "A rectangular block of cells" },
        { label: "Excel Table (Ctrl + T)", detail: "Structured table with auto-filters & dynamic names", highlight: true },
        { label: "Workbook (.xlsx)", detail: "Collection of multiple worksheets (tabs)" },
      ],
    },
    stepByStep: [
      { stepTitle: "Use keyboard navigation", detail: "`Ctrl + Arrow` jumps to the edge of data; `Ctrl + Shift + Arrow` selects the entire column." },
      { stepTitle: "Always convert raw ranges to Excel Tables (`Ctrl + T`)", detail: "Tables automatically copy formulas down and expand when new rows are added." },
      { stepTitle: "Understand relative (`A2`) vs absolute (`$A$2`) references", detail: "The `$` locks a row or column so it doesn't shift when you drag a formula." },
    ],
    practicalExample: {
      title: "Locking a Tax Rate with Absolute Reference (`$B$1`)",
      language: "excel",
      code: `=A2 * $B$1   // Tax rate in B1 stays locked when dragged down!`,
      explanation: "Without `$`, dragging down changes `B1` to `B2`, `B3`, causing wrong calculations.",
    },
    commonMistakes: [
      { mistake: "Forgetting `$` when multiplying a column by a single cell like Tax Rate.", fix: "Press `F4` (or `Fn+F4`) after clicking the cell to add `$B$1`." },
    ],
    practiceExercise: {
      prompt: "If cell `C2` has `=B2*$E$1` and you drag it down to `C3`, what does the formula become?",
      hint: "Only the unlocked reference shifts.",
      solution: "`=B3*$E$1` (`B2` shifts to `B3`, while `$E$1` stays locked).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Shortcut Check",
      prompt: "Which shortcut turns a plain data range into a structured Excel Table?",
      options: ["Ctrl + T", "Ctrl + Z", "Alt + F4"],
      correctIndex: 0,
      revealExplanation: "`Ctrl + T` creates an Excel Table with filters, banded rows, and dynamic ranges.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does the `$` symbol do in `$B$1`?",
        options: [
          "Formats the cell as US Dollars",
          "Locks the column B and row 1 so it does not shift when copied",
          "Deletes the cell value",
        ],
        correctIndex: 1,
        explanation: "`$` creates an absolute cell reference.",
      },
    ],
    keyTakeaways: [
      "Convert data ranges to Excel Tables (`Ctrl + T`) immediately.",
      "Use `$` (F4) to lock fixed cells like tax rates or targets.",
    ],
  },
  {
    id: "ex-2",
    slug: "data-formatting-and-organisation",
    subjectId: "excel",
    title: "Data Formatting & Organisation",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Formatting in Excel is not just about pretty colours—it is about structuring numbers, currencies, percentages, and headers so both humans and formulas read them accurately.",
    whyItMatters:
      "Well-organised sheets prevent misreading `0.15` as `15` or confusing text-formatted numbers that refuse to sum.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "An expense sheet had dates aligned left (stored as text) and amounts missing currency decimals. Standardising number formats and freezing the top header row made monthly audits twice as fast.",
    },
    visual: {
      type: "comparison",
      title: "Spreadsheet Layout Rules",
      caption: "Design sheets for analysis, not merged-cell chaos.",
      items: [
        { label: "One header row, no merged cells", detail: "Merged cells break sorting, filters, and PivotTables.", highlight: true },
        { label: "Consistent number formats", detail: "Currency ($1,250.00), Percentage (14.5%), ISO Dates." },
        { label: "Freeze Top Row", detail: "View -> Freeze Panes keeps headers visible while scrolling." },
      ],
    },
    stepByStep: [
      { stepTitle: "Check alignment clues", detail: "By default, Excel aligns numbers right and text left. Left-aligned numbers are actually text!" },
      { stepTitle: "Apply proper Number Formats", detail: "Use `Ctrl + Shift + 1` (Number), `Ctrl + Shift + 4` (Currency), `Ctrl + Shift + 5` (Percent)." },
    ],
    practicalExample: {
      title: "Spot Text-Stored Numbers",
      language: "excel",
      code: `=ISNUMBER(A2)   // Returns FALSE if A2 is text pretending to be a number!
=VALUE(A2)      // Converts numeric text "125.50" into a real number`,
      explanation: "Quickly test and convert imported text numbers.",
    },
    commonMistakes: [
      { mistake: "Merging header cells across multiple columns.", fix: "Use 'Center Across Selection' or keep single-column headers." },
    ],
    practiceExercise: {
      prompt: "You import a column of prices and `=SUM(B2:B50)` returns `0`, even though you see numbers. Why?",
      hint: "Think about Excel alignment!",
      solution: "The prices are stored as Text (likely with extra spaces or currency text). Convert them to Numbers using `VALUE()` or Text-to-Columns.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Format Detective",
      prompt: "In Excel, cell `A2` shows `450` aligned to the LEFT edge of the cell. What does that usually mean?",
      options: ["It is stored as Text, not a real number", "It is a negative number", "It is a PivotTable"],
      correctIndex: 0,
      revealExplanation: "Default Excel alignment puts Text on the left and Numbers on the right.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should you avoid merged cells in raw data tables?",
        options: [
          "They break sorting, filtering, and PivotTables",
          "They make the file unable to print",
          "They turn numbers into percentages",
        ],
        correctIndex: 0,
        explanation: "Merged cells disrupt grid coordinates required by sorting and PivotTables.",
      },
    ],
    keyTakeaways: [
      "Left-aligned numbers in Excel are usually stored as text.",
      "Avoid merged cells in data tables and freeze header rows.",
    ],
  },
  {
    id: "ex-3",
    slug: "important-formulas",
    subjectId: "excel",
    title: "Important Excel Formulas",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Formulas always start with an equals sign `=`. Core aggregation formulas—`SUM`, `AVERAGE`, `COUNT`, `COUNTA`, `MIN`, `MAX`, and conditional `SUMIFS`/`COUNTIFS`—answer 70% of everyday business questions.",
    whyItMatters:
      "Conditional formulas like `SUMIFS` and `COUNTIFS` let you build instant summary tables without manual filtering.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "A store manager uses `=SUMIFS(Sales, Region, \"West\", Category, \"Electronics\")` to calculate Electronics revenue in the West region in one cell.",
    },
    visual: {
      type: "comparison",
      title: "COUNT vs COUNTA vs COUNTBLANK",
      caption: "Choosing the right counting function avoids silent undercounts.",
      items: [
        { label: "COUNT(range)", detail: "Counts ONLY numeric cells (ignores text and blanks)." },
        { label: "COUNTA(range)", detail: "Counts ALL non-empty cells (numbers AND text).", highlight: true },
        { label: "COUNTIFS(r1, c1, ...)", detail: "Counts rows matching multiple conditions.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Master `SUMIFS` argument order", detail: "First the column to sum, then pairs of `(criteria_range, criteria)`." },
      { stepTitle: "Use `ROUND(value, 2)` for clean reporting", detail: "Prevents tiny floating-point rounding mismatches." },
    ],
    practicalExample: {
      title: "Multi-Condition Revenue with `SUMIFS`",
      language: "excel",
      code: `=SUMIFS(D2:D100, B2:B100, "North", C2:C100, ">50")`,
      inputPreview: {
        headers: ["Order", "Region", "Qty", "Revenue"],
        rows: [
          ["#1", "North", 60, "$600"],
          ["#2", "South", 80, "$800"],
          ["#3", "North", 20, "$200"],
        ],
      },
      outputPreview: {
        headers: ["Formula Result"],
        rows: [["$600 (Only Order #1 matches North AND Qty > 50)"]],
      },
      explanation: "Order #1 matches both Region='North' and Qty>50.",
    },
    commonMistakes: [
      { mistake: "Using `COUNT` on a column of names or Order IDs like `'ORD-101'`.", fix: "Use `COUNTA` for text columns, `COUNT` only for pure numbers." },
    ],
    practiceExercise: {
      prompt: "Write a formula to count how many orders in `B2:B50` are from `'East'` AND have revenue in `D2:D50` over `100`.",
      hint: "Use `COUNTIFS`.",
      solution: `=COUNTIFS(B2:B50, "East", D2:D50, ">100")`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "COUNT vs COUNTA",
      prompt: "Cells A1:A4 contain: `['Apple', 10, '', 'Banana']`. What does `=COUNT(A1:A4)` return?",
      options: ["4", "3", "1"],
      correctIndex: 2,
      revealExplanation: "`COUNT` only counts numeric cells—only `10` is a number, so it returns `1`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In `SUMIFS`, what is the VERY FIRST argument?",
        options: [
          "The range of cells you want to sum",
          "The criteria text",
          "The criteria range",
        ],
        correctIndex: 0,
        explanation: "`SUMIFS(sum_range, criteria_range1, criteria1, ...)` always takes `sum_range` first.",
      },
    ],
    keyTakeaways: [
      "Use `COUNTA` for text and `COUNT` for numbers.",
      "`SUMIFS` and `COUNTIFS` handle multiple conditions cleanly.",
    ],
  },
  {
    id: "ex-4",
    slug: "logical-functions",
    subjectId: "excel",
    title: "Logical Functions (IF, AND, OR, IFS)",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Logical functions let Excel make decisions—like labelling an order 'High Value' if it is over \$100, and 'Standard' otherwise.",
    whyItMatters:
      "Analysts constantly create flags and tiers (Pass/Fail, On-Time/Late, VIP/Regular) to segment data in PivotTables.",
    realLifeExample: {
      industry: "HR & Operations",
      scenario:
        "An analyst flags shipments as `'Late'` if `Delivery_Days > 3 AND Region = \"Local\"`.",
    },
    visual: {
      type: "flow",
      title: "How `IF(condition, true_val, false_val)` Evaluates",
      caption: "Every IF statement branches into two paths.",
      items: [
        { label: "Condition: Sales >= 1000", detail: "Is the test TRUE or FALSE?" },
        { label: "If TRUE -> \"Bonus\"", detail: "Returns the second argument", highlight: true },
        { label: "If FALSE -> \"No Bonus\"", detail: "Returns the third argument" },
      ],
    },
    stepByStep: [
      { stepTitle: "Start with simple `IF`", detail: "`=IF(A2>=50, \"Pass\", \"Fail\")`." },
      { stepTitle: "Combine tests with `AND` / `OR`", detail: "`=IF(AND(A2>100, B2=\"Paid\"), \"Ship\", \"Hold\")`." },
      { stepTitle: "Use `IFS` for multiple tiers", detail: "Avoid messy nested IFs with `=IFS(A2>=90,\"A\", A2>=80,\"B\", TRUE,\"C\")`." },
    ],
    practicalExample: {
      title: "Customer Tier Classification with `IFS`",
      language: "excel",
      code: `=IFS(B2>=5000, "Platinum", B2>=1000, "Gold", TRUE, "Silver")`,
      explanation: "The final `TRUE, \"Silver\"` acts as a catch-all fallback.",
    },
    commonMistakes: [
      { mistake: "Writing `=IF(A2>10, \"Yes\", IF(...))` with mismatched parentheses.", fix: "Use `IFS` instead of deeply nested `IF`s, and wrap lookups in `IFERROR(..., 0)`." },
    ],
    practiceExercise: {
      prompt: "Write an `IF` formula that returns `'Discount'` if `Quantity` (`A2`) is at least `10` OR `VIP` (`B2`) is `'Yes'`, otherwise `'Standard'`.",
      hint: "Put `OR(A2>=10, B2=\"Yes\")` inside `IF`.",
      solution: `=IF(OR(A2>=10, B2="Yes"), "Discount", "Standard")`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Evaluate the Formula",
      prompt: "If `A2 = 85` and `B2 = \"No\"`, what does `=IF(AND(A2>=80, B2=\"Yes\"), \"Approved\", \"Review\")` return?",
      options: ["Approved", "Review", "TRUE"],
      correctIndex: 1,
      revealExplanation: "`AND` requires BOTH conditions to be true. Since `B2` is 'No', it returns `'Review'`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does `IFERROR(A2/B2, 0)` do when `B2` is `0`?",
        options: [
          "Shows `#DIV/0!`",
          "Returns `0` cleanly instead of an error",
          "Deletes row 2",
        ],
        correctIndex: 1,
        explanation: "`IFERROR` catches formula errors and returns your fallback value.",
      },
    ],
    keyTakeaways: [
      "Use `IF` for two outcomes and `IFS` for multiple tiers.",
      "`IFERROR` keeps dashboards clean from `#DIV/0!` or `#N/A`.",
    ],
  },
  {
    id: "ex-5",
    slug: "text-functions",
    subjectId: "excel",
    title: "Text Functions",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Text functions let you clean, split, and combine words inside Excel—like extracting a domain from an email address or removing messy extra spaces.",
    whyItMatters:
      "Raw exports frequently pack multiple pieces of info into one cell (`'US-2026-0041'`). Text functions extract the exact piece you need.",
    realLifeExample: {
      industry: "Marketing",
      scenario:
        "Extracting the first name from `'sara.khan@acme.com'` or pulling the country code `'US'` from SKU `'US-SHOE-42'`.",
    },
    visual: {
      type: "table-transform",
      title: "Essential Excel Text Toolkit",
      caption: "Transforming messy strings into clean fields.",
      beforeTable: {
        headers: ["Raw SKU", "Raw Name"],
        rows: [["US-104-XL", "  john doe "]],
      },
      afterTable: {
        headers: ["Country (LEFT 2)", "Clean Name (PROPER+TRIM)"],
        rows: [["US", "John Doe"]],
      },
    },
    stepByStep: [
      { stepTitle: "`TRIM` & `PROPER`", detail: "Clean spaces and capitalise words." },
      { stepTitle: "`LEFT`, `RIGHT`, `MID`", detail: "Extract characters from the start, end, or middle." },
      { stepTitle: "`TEXTSPLIT` / `CONCAT`", detail: "Split by a delimiter like `-`, or join First + Last name with `A2 & \" \" & B2`." },
    ],
    practicalExample: {
      title: "Extracting Country & Joining Full Name",
      language: "excel",
      code: `=LEFT(A2, 2)                 // First 2 chars of "US-104-XL" -> "US"
=PROPER(TRIM(B2))            // "  john doe " -> "John Doe"
=B2 & " " & C2               // Joins First and Last name`,
      explanation: "Simple text formulas save hours of manual retyping.",
    },
    commonMistakes: [
      { mistake: "Using `LEFT` without `TRIM` first.", fix: "A leading space makes `LEFT(\" US\", 2)` return `' U'` instead of `'US'`!" },
    ],
    practiceExercise: {
      prompt: "Cell `A2` contains `'INV-2026-091'`. Write a formula to extract the last 3 digits (`'091'`).",
      hint: "Use `RIGHT`.",
      solution: `=RIGHT(A2, 3)`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "MID Function Check",
      prompt: "What does `=MID(\"PRD-2026-99\", 5, 4)` return?",
      options: ["PRD-", "2026", "6-99"],
      correctIndex: 1,
      revealExplanation: "Starting at character 5 (`2`) and taking 4 characters returns `'2026'`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which function joins two text cells together cleanly?",
        options: ["CONCAT or &", "TRIM", "LEN"],
        correctIndex: 0,
        explanation: "`CONCAT` or the `&` operator joins text values.",
      },
    ],
    keyTakeaways: [
      "`TRIM` + `PROPER` cleans messy names.",
      "`LEFT`, `RIGHT`, `MID`, and `TEXTSPLIT` extract structured codes.",
    ],
  },
  {
    id: "ex-6",
    slug: "date-and-time-functions",
    subjectId: "excel",
    title: "Date and Time Functions",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Excel stores dates as sequential numbers (1 = Jan 1, 1900), which means you can subtract two dates to find how many days passed, or extract the Month and Year automatically.",
    whyItMatters:
      "Analysts use date math constantly to calculate delivery lead times, invoice age, employee tenure, and monthly cohorts.",
    realLifeExample: {
      industry: "Logistics",
      scenario:
        "Subtracting `Order_Date` from `Delivered_Date` calculates exact shipping days; `EOMONTH` finds invoice due dates.",
    },
    visual: {
      type: "flow",
      title: "How Excel Date Math Works",
      caption: "Dates are numbers under the hood, making arithmetic effortless.",
      items: [
        { label: "Order_Date: 2026-05-01", detail: "Stored as serial number 46143" },
        { label: "Ship_Date: 2026-05-04", detail: "Stored as serial number 46146" },
        { label: "Ship_Date - Order_Date", detail: "Returns 3 (days)", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Extract parts", detail: "`YEAR(A2)`, `MONTH(A2)`, `DAY(A2)`, and `TEXT(A2, \"mmm yyyy\")`." },
      { stepTitle: "Calculate elapsed days", detail: "Simply subtract `End_Date - Start_Date`, or use `NETWORKDAYS(Start, End)` for business days." },
      { stepTitle: "Dynamic today", detail: "`=TODAY()` updates automatically each day." },
    ],
    practicalExample: {
      title: "Business Days & Month Label",
      language: "excel",
      code: `=NETWORKDAYS(A2, B2)        // Excludes Sat & Sun!
=TEXT(A2, "yyyy-mm")        // Formats 2026-05-14 as "2026-05"`,
      explanation: "`NETWORKDAYS` is ideal for SLA and HR leave calculations.",
    },
    commonMistakes: [
      { mistake: "Subtracting two dates and seeing a date like `1900-01-04` instead of `4`.", fix: "Change the result cell's format from Date to General/Number." },
    ],
    practiceExercise: {
      prompt: "If `A2` is `2026-06-10` and `B2` is `2026-06-15`, what does `=B2-A2` return?",
      hint: "Simple subtraction of days.",
      solution: "`5` days.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Month Name Formula",
      prompt: "What does `=TEXT(DATE(2026, 11, 30), \"mmmm\")` display?",
      options: ["11", "Nov", "November"],
      correctIndex: 2,
      revealExplanation: "Four `m`s (`\"mmmm\"`) spells out the full month name: `November`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which function counts working days (excluding weekends) between two dates?",
        options: ["NETWORKDAYS", "WEEKDAY", "TODAY"],
        correctIndex: 0,
        explanation: "`NETWORKDAYS(start_date, end_date)` excludes Saturdays and Sundays.",
      },
    ],
    keyTakeaways: [
      "Subtract dates for total days; use `NETWORKDAYS` for business days.",
      "Use `TEXT(date, \"yyyy-mm\")` for clean sortable month labels.",
    ],
  },
  {
    id: "ex-7",
    slug: "lookup-functions",
    subjectId: "excel",
    title: "Lookup Functions: VLOOKUP, HLOOKUP, XLOOKUP & INDEX-MATCH",
    level: "Intermediate",
    estimatedMinutes: 10,
    simpleIntro:
      "Lookup functions let you connect two Excel tables—for example, pulling a Product's Price from a Products sheet into an Orders sheet using `Product_ID`.",
    whyItMatters:
      "Lookups are the #1 most tested Excel skill in Data Analyst interviews. Mastering `XLOOKUP` and `INDEX-MATCH` eliminates manual copy-pasting.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "An Orders sheet has `Product_ID` and `Quantity`, while a separate `Catalog` sheet has `Product_ID` and `Unit_Price`. `XLOOKUP` pulls `Unit_Price` automatically for all 10,000 orders.",
    },
    visual: {
      type: "comparison",
      title: "VLOOKUP vs INDEX-MATCH vs XLOOKUP",
      caption: "Why XLOOKUP is the modern gold standard.",
      items: [
        { label: "VLOOKUP", detail: "Older; can only look right; breaks if columns are inserted; must set FALSE for exact match." },
        { label: "INDEX-MATCH", detail: "Works in all Excel versions; looks left or right; safe when columns move." },
        { label: "XLOOKUP", detail: "Modern, clean, looks anywhere, defaults to exact match, built-in not-found message!", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "VLOOKUP syntax", detail: "`=VLOOKUP(lookup_val, table_array, col_index, FALSE)` — always use `FALSE` (0) for exact match!" },
      { stepTitle: "INDEX-MATCH syntax", detail: "`=INDEX(return_col, MATCH(lookup_val, lookup_col, 0))`." },
      { stepTitle: "XLOOKUP syntax", detail: "`=XLOOKUP(lookup_val, lookup_col, return_col, \"Not Found\")`." },
    ],
    practicalExample: {
      title: "Pulling Product Price with XLOOKUP",
      language: "excel",
      code: `=XLOOKUP(A2, Products!A:A, Products!C:C, "Missing SKU")`,
      inputPreview: {
        headers: ["Order_SKU (A2)", "Products!A (SKU)", "Products!C (Price)"],
        rows: [["SKU-202", "SKU-202", "$29.99"]],
      },
      outputPreview: {
        headers: ["Returned Price"],
        rows: [["$29.99"]],
      },
      explanation: "If `SKU-202` isn't in `Products`, it cleanly displays `'Missing SKU'` instead of `#N/A`.",
    },
    commonMistakes: [
      { mistake: "Forgetting `FALSE` (or `0`) in `VLOOKUP`, causing wrong approximate matches.", fix: "Always pass `FALSE` in `VLOOKUP`, or switch to `XLOOKUP`." },
    ],
    practiceExercise: {
      prompt: "You need to look up `Employee_ID` (`A2`) in `Staff!C:C` and return their `Department` from `Staff!A:A` (to the LEFT). Can `VLOOKUP` do this?",
      hint: "VLOOKUP only searches the leftmost column and looks right.",
      solution: "No, `VLOOKUP` cannot look left! Use `=XLOOKUP(A2, Staff!C:C, Staff!A:A)` or `=INDEX(Staff!A:A, MATCH(A2, Staff!C:C, 0))`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Choose the Best Lookup",
      prompt: "Which lookup function defaults to an Exact Match and includes a built-in 'if not found' parameter?",
      options: ["VLOOKUP", "HLOOKUP", "XLOOKUP"],
      correctIndex: 2,
      revealExplanation: "`XLOOKUP` defaults to exact match and lets you specify a custom fallback string.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In `VLOOKUP(A2, D2:F50, 3, FALSE)`, what does `3` mean?",
        options: [
          "Return the value from the 3rd column of D2:F50 (column F)",
          "Return the 3rd row",
          "Multiply by 3",
        ],
        correctIndex: 0,
        explanation: "The third argument is the column index number within the selected table array.",
      },
    ],
    keyTakeaways: [
      "Prefer `XLOOKUP` for modern Excel; use `INDEX-MATCH` for older workbooks.",
      "Always use exact match (`FALSE` / `0`) in `VLOOKUP` and `MATCH`.",
    ],
  },
  {
    id: "ex-8",
    slug: "conditional-formatting",
    subjectId: "excel",
    title: "Conditional Formatting",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Conditional Formatting automatically colours cells based on their values—like turning negative profits red, top 10% sales green, or adding mini data bars inside cells.",
    whyItMatters:
      "It turns a wall of numbers into an instant visual heatmap so managers spot problems in 2 seconds.",
    realLifeExample: {
      industry: "Inventory",
      scenario:
        "A warehouse sheet highlights any SKU with `Stock < Reorder_Level` in soft red so buyers reorder before running out.",
    },
    visual: {
      type: "comparison",
      title: "Best Conditional Formatting Styles",
      caption: "Use colour with restraint so the signal stands out.",
      items: [
        { label: "Data Bars", detail: "Great for comparing magnitudes inside a table column.", highlight: true },
        { label: "Highlight Rules (< 0, > Target)", detail: "Red/Green alerts for KPIs." },
        { label: "Duplicate Values", detail: "Instantly spots repeated IDs in red." },
      ],
    },
    stepByStep: [
      { stepTitle: "Select the data column", detail: "Go to Home -> Conditional Formatting." },
      { stepTitle: "Pick a purposeful rule", detail: "Use subtle fills (soft green/red) rather than neon backgrounds." },
    ],
    practicalExample: {
      title: "Custom Formula Rule for Entire Row Highlight",
      language: "excel",
      code: `=$D2="Late"   // Locks column D so the whole row turns red when Status is Late`,
      explanation: "Locking the column with `$D2` highlights the entire row, not just one cell.",
    },
    commonMistakes: [
      { mistake: "Applying 5 different rainbow colour scales to every column.", fix: "Highlight only the 1 or 2 columns that require action." },
    ],
    practiceExercise: {
      prompt: "How can you visually spot duplicate Invoice IDs in column A in 3 clicks?",
      hint: "Check Highlight Cells Rules.",
      solution: "Select Column A -> Conditional Formatting -> Highlight Cells Rules -> Duplicate Values.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Row Highlight Trick",
      prompt: "To highlight an entire row based on the Status in column E, which formula reference is right?",
      options: ["=E2=\"Late\"", "=$E2=\"Late\"", "=$E$2=\"Late\""],
      correctIndex: 1,
      revealExplanation: "`$E2` locks column E while allowing the row number `2` to adjust down the table.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What are 'Data Bars' in Conditional Formatting?",
        options: [
          "Horizontal bars drawn inside cells proportional to their values",
          "A separate bar chart sheet",
          "Database connections",
        ],
        correctIndex: 0,
        explanation: "Data Bars act like mini horizontal bar charts directly inside table cells.",
      },
    ],
    keyTakeaways: [
      "Use Conditional Formatting to surface alerts, duplicates, and trends visually.",
      "Keep colours subtle and purposeful.",
    ],
  },
  {
    id: "ex-9",
    slug: "data-validation",
    subjectId: "excel",
    title: "Data Validation in Excel",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Data Validation restricts what users can type into a cell—for example, creating a dropdown list of approved regions (`North`, `South`, `East`, `West`) so nobody types `'Nroth'`.",
    whyItMatters:
      "Preventing messy data at entry time saves hours of cleaning later.",
    realLifeExample: {
      industry: "HR",
      scenario:
        "An onboarding tracker uses a dropdown list for `Department` and restricts `Start_Date` to valid dates, eliminating typos across 12 hiring managers.",
    },
    visual: {
      type: "flow",
      title: "Prevention Beats Cleanup",
      caption: "Data -> Data Validation -> List.",
      items: [
        { label: "User clicks cell", detail: "Dropdown arrow appears" },
        { label: "Picks 'Marketing'", detail: "Consistent spelling guaranteed", highlight: true },
        { label: "Types 'Mktg'", detail: "Blocked with helpful error message" },
      ],
    },
    stepByStep: [
      { stepTitle: "Select target cells", detail: "Click Data -> Data Validation." },
      { stepTitle: "Choose 'List'", detail: "Point Source to a clean range like `=$G$2:$G$6`." },
    ],
    practicalExample: {
      title: "Dropdown Source Best Practice",
      language: "excel",
      code: `Allow: List
Source: =Lists!$A$2:$A$5   // Store dropdown options on a dedicated 'Lists' tab`,
      explanation: "Storing dropdown options in a table makes updates automatic.",
    },
    commonMistakes: [
      { mistake: "Hardcoding comma-separated lists when options change frequently.", fix: "Reference a dedicated Table/Range on a `Lists` sheet." },
    ],
    practiceExercise: {
      prompt: "Where in Excel's ribbon do you create a cell dropdown menu?",
      hint: "Look under the Data tab.",
      solution: "Data tab -> Data Tools -> Data Validation -> Allow: List.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Validation Benefit",
      prompt: "Which problem does a Data Validation dropdown solve best?",
      options: [
        "Slow internet speed",
        "Inconsistent spelling like 'USA', 'U.S.A.', 'usa'",
        "Missing Excel license",
      ],
      correctIndex: 1,
      revealExplanation: "Dropdowns enforce a single consistent spelling for categories.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which Data Validation setting creates a dropdown menu in a cell?",
        options: ["Allow: List", "Allow: Whole Number", "Allow: Text Length"],
        correctIndex: 0,
        explanation: "'Allow: List' renders an in-cell dropdown from your source values.",
      },
    ],
    keyTakeaways: [
      "Use dropdown lists (`Allow: List`) for all categorical input columns.",
      "Store list options on a clean reference sheet.",
    ],
  },
  {
    id: "ex-10",
    slug: "sorting-and-filtering",
    subjectId: "excel",
    title: "Sorting and Filtering",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Sorting puts rows in order (highest sales first, or A to Z). Filtering temporarily hides rows you do not want to see—like viewing only Q4 orders from California.",
    whyItMatters:
      "Fast sorting and multi-level filtering let you explore raw tables in seconds before building PivotTables.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Sorting by `Profit` ascending immediately surfaces the 10 products losing the most money.",
    },
    visual: {
      type: "comparison",
      title: "Classic Filters vs Dynamic `FILTER()` Function",
      caption: "Modern Excel lets you filter with formulas too!",
      items: [
        { label: "Table Filter (Ctrl+Shift+L)", detail: "Interactive dropdowns in column headers." },
        { label: "=FILTER() Function", detail: "Spills matching rows dynamically into a new area!", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Sort by multiple levels", detail: "Data -> Sort: Sort by `Region` (A-Z), then by `Sales` (Largest to Smallest)." },
      { stepTitle: "Use `SUBTOTAL(9, range)`", detail: "Unlike `SUM`, `SUBTOTAL(9, ...)` only sums VISIBLE filtered rows!" },
    ],
    practicalExample: {
      title: "Summing Only Filtered Rows with `SUBTOTAL`",
      language: "excel",
      code: `=SUBTOTAL(9, D2:D500)   // Function 9 = SUM visible rows only
=FILTER(A2:D100, B2:B100="West")`,
      explanation: "`SUBTOTAL` updates automatically as you change header filters.",
    },
    commonMistakes: [
      { mistake: "Sorting just ONE column without expanding the selection—scrambling rows!", fix: "Convert your range to an Excel Table (`Ctrl+T`) so all columns always sort together." },
    ],
    practiceExercise: {
      prompt: "You filter a sales table to `'North'` only. Why does `=SUM(D2:D100)` still show the grand total for ALL regions?",
      hint: "SUM ignores filter visibility.",
      solution: "`SUM` includes hidden rows. Use `=SUBTOTAL(9, D2:D100)` to sum only visible filtered rows.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "The Scrambled Table Trap",
      prompt: "An analyst highlights only Column B and clicks Sort A-Z, choosing 'Continue with current selection'. What happens?",
      options: [
        "Column B sorts, mismatching names from their actual sales in Column C!",
        "The entire table sorts safely",
        "Nothing happens",
      ],
      correctIndex: 0,
      revealExplanation: "Sorting one column alone detaches it from neighbouring columns. Always sort the full table.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which function sums ONLY the visible rows after applying a filter?",
        options: ["SUBTOTAL(9, range)", "SUM(range)", "COUNT(range)"],
        correctIndex: 0,
        explanation: "`SUBTOTAL(9, ...)` respects active filters and ignores hidden rows.",
      },
    ],
    keyTakeaways: [
      "Always use Excel Tables (`Ctrl+T`) so sorting never scrambles rows.",
      "Use `SUBTOTAL(9, ...)` when summing filtered tables.",
    ],
  },
  {
    id: "ex-11",
    slug: "pivottables",
    subjectId: "excel",
    title: "PivotTables",
    level: "Intermediate",
    estimatedMinutes: 9,
    simpleIntro:
      "A PivotTable is Excel's fastest drag-and-drop summary engine. Without writing a single formula, you can group 100,000 sales rows by Region, Month, and Category in 10 seconds.",
    whyItMatters:
      "PivotTables are the single biggest productivity multiplier in Excel. Analysts use them daily for ad-hoc exploration and executive summaries.",
    realLifeExample: {
      industry: "Supermarket",
      scenario:
        "Dragging `Category` to Rows, `Quarter` to Columns, and `Revenue` to Values instantly produces a quarterly category matrix.",
    },
    visual: {
      type: "flow",
      title: "The 4 PivotTable Areas",
      caption: "Drag columns into these four boxes to build any summary.",
      items: [
        { label: "Rows", detail: "Categories down the left (e.g., Product Category)" },
        { label: "Columns", detail: "Categories across the top (e.g., Year or Region)" },
        { label: "Values", detail: "Numbers to Sum, Count, or Average (e.g., Sales)", highlight: true },
        { label: "Filters / Slicers", detail: "Interactive page-level filters (e.g., Country)" },
      ],
    },
    stepByStep: [
      { stepTitle: "Click inside your Excel Table", detail: "Insert -> PivotTable -> New Worksheet." },
      { stepTitle: "Drag fields into Rows and Values", detail: "Right-click a Value -> 'Show Values As -> % of Grand Total' for instant share analysis." },
      { stepTitle: "Add Slicers", detail: "PivotTable Analyze -> Insert Slicer for clickable filter buttons." },
    ],
    practicalExample: {
      title: "Grouping Dates by Year & Month",
      language: "concept",
      code: `1. Drag Order_Date into Rows
2. Right-click any date -> Group -> Select Months & Years
3. Drag Revenue into Values -> Format as Currency`,
      explanation: "PivotTables automatically roll daily dates up into clean Months and Quarters.",
    },
    commonMistakes: [
      { mistake: "Forgetting to click 'Refresh' after editing the source table.", fix: "Right-click the PivotTable -> Refresh (or `Alt + F5`) whenever source data changes." },
    ],
    practiceExercise: {
      prompt: "You want to see Average Order Value by City in a PivotTable, but Excel defaulted to `Sum of Sales`. How do you change it?",
      hint: "Check Value Field Settings.",
      solution: "Click the field in Values -> Value Field Settings -> Choose `Average`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "PivotTable Refresh",
      prompt: "You fixed a typo in row 15 of your source data, but the PivotTable still shows the old total. Why?",
      options: [
        "PivotTables do not auto-update until you click Refresh",
        "PivotTables only work once",
        "You need to delete the PivotTable",
      ],
      correctIndex: 0,
      revealExplanation: "Unlike formulas, PivotTables cache data until you click Refresh (`Alt + F5`).",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which PivotTable area holds the numeric fields you want to Sum, Count, or Average?",
        options: ["Values", "Rows", "Filters"],
        correctIndex: 0,
        explanation: "The Values area performs aggregations (Sum, Count, Average, Min, Max).",
      },
    ],
    keyTakeaways: [
      "PivotTables summarise massive tables without manual formulas.",
      "Always Refresh (`Alt + F5`) after updating source data.",
    ],
  },
  {
    id: "ex-12",
    slug: "pivotcharts",
    subjectId: "excel",
    title: "PivotCharts",
    level: "Intermediate",
    estimatedMinutes: 6,
    simpleIntro:
      "A PivotChart is a chart linked directly to a PivotTable. When you filter the PivotTable or click a Slicer, the PivotChart updates automatically.",
    whyItMatters:
      "PivotCharts let you build interactive Excel dashboards in minutes without manually updating chart ranges.",
    realLifeExample: {
      industry: "Marketing",
      scenario:
        "A monthly campaign PivotChart linked to a Channel Slicer lets the Marketing Director click 'Instagram' or 'Email' and watch the trend chart update live.",
    },
    visual: {
      type: "flow",
      title: "Linked Interactivity",
      caption: "One Slicer can control multiple PivotTables and PivotCharts at once.",
      items: [
        { label: "Slicer Click ('2026')", detail: "User selects a filter" },
        { label: "PivotTable Updates", detail: "Numbers recalculate" },
        { label: "PivotChart Redraws", detail: "Visuals update instantly", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Insert PivotChart", detail: "Click inside PivotTable -> PivotTable Analyze -> PivotChart." },
      { stepTitle: "Hide grey field buttons", detail: "Right-click a grey button on the chart -> 'Hide All Field Buttons on Chart' for a clean look." },
    ],
    practicalExample: {
      title: "Connecting One Slicer to Multiple Charts",
      language: "concept",
      code: `Right-click Slicer -> Report Connections -> Check all PivotTables you want controlled!`,
      explanation: "Report Connections synchronises your entire Excel dashboard.",
    },
    commonMistakes: [
      { mistake: "Leaving clunky grey field buttons cluttering the chart.", fix: "Always hide field buttons on final dashboard PivotCharts." },
    ],
    practiceExercise: {
      prompt: "How do you make one Year Slicer filter three different PivotCharts on your dashboard?",
      hint: "Look at Slicer settings.",
      solution: "Right-click the Slicer -> Report Connections -> check all three PivotTables.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Clean Chart Design",
      prompt: "Why do analysts hide field buttons on PivotCharts before presenting?",
      options: [
        "To remove visual clutter and make the chart look executive-ready",
        "Because Excel deletes the data otherwise",
        "To disable Slicers",
      ],
      correctIndex: 0,
      revealExplanation: "Hiding field buttons gives a clean SaaS-like visual while Slicers handle interactivity.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What happens to a PivotChart when you filter its connected Slicer?",
        options: [
          "The PivotChart updates automatically",
          "The PivotChart breaks",
          "You must rebuild the chart",
        ],
        correctIndex: 0,
        explanation: "PivotCharts are dynamically bound to their PivotTable.",
      },
    ],
    keyTakeaways: [
      "PivotCharts update dynamically with PivotTables and Slicers.",
      "Use Report Connections to link one Slicer to multiple visuals.",
    ],
  },
  {
    id: "ex-13",
    slug: "power-query-in-excel",
    subjectId: "excel",
    title: "Power Query in Excel",
    level: "Intermediate",
    estimatedMinutes: 9,
    simpleIntro:
      "Power Query (Get & Transform Data) is Excel's built-in automation robot for cleaning data. Every step you click—removing blanks, splitting columns, combining 12 monthly CSVs—is recorded and can be re-run with one click.",
    whyItMatters:
      "If you clean the same weekly report manually every Monday, Power Query turns a 45-minute chore into a 2-second Refresh. Plus, it is the exact same engine used inside Power BI!",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "A store exports 12 separate monthly CSVs into a folder. Power Query's 'From Folder' connector combines and cleans all 12 files automatically—and automatically includes Month 13 next month.",
    },
    visual: {
      type: "flow",
      title: "Power Query Repeatable Pipeline",
      caption: "Record cleaning steps once, refresh forever.",
      items: [
        { label: "Connect (CSV / Folder / Web)", detail: "Data -> Get Data" },
        { label: "Transform (Applied Steps)", detail: "Trim, Unpivot, Remove Nulls, Change Types", highlight: true },
        { label: "Close & Load", detail: "Outputs clean Excel Table or PivotTable" },
      ],
    },
    stepByStep: [
      { stepTitle: "Open Power Query", detail: "Data -> Get Data -> From File / From Table." },
      { stepTitle: "Apply transformations", detail: "Use Transform -> Trim, Split Column, Unpivot Columns, and Replace Values." },
      { stepTitle: "Close & Load", detail: "Next week, drop the new file in and click Data -> Refresh All." },
    ],
    practicalExample: {
      title: "Unpivoting Wide Monthly Columns in Power Query",
      language: "concept",
      code: `1. Select Region column -> Right-click -> "Unpivot Other Columns"
2. Rename 'Attribute' to 'Month' and 'Value' to 'Sales'
3. Set Sales type to Decimal Number`,
      explanation: "This converts any wide monthly spreadsheet into a clean database-ready table.",
    },
    commonMistakes: [
      { mistake: "Hardcoding file paths on your personal Desktop when sharing the workbook.", fix: "Use relative folder parameters or SharePoint links when collaborating." },
    ],
    practiceExercise: {
      prompt: "How does learning Power Query in Excel help you with Microsoft Power BI?",
      hint: "Think about the tool name.",
      solution: "Power BI uses the exact same Power Query Editor (and M language) for importing and cleaning data!",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Power Query Advantage",
      prompt: "You have 24 monthly CSV files in a folder with identical columns. What is the fastest way to combine them?",
      options: [
        "Copy and paste each file 24 times",
        "Data -> Get Data -> From File -> From Folder in Power Query",
        "Use VLOOKUP 24 times",
      ],
      correctIndex: 1,
      revealExplanation: "Power Query's 'From Folder' combines all files automatically and stays refreshable.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does the 'Applied Steps' pane in Power Query do?",
        options: [
          "Records every cleaning step in order so it can replay on Refresh",
          "Shows Excel keyboard shortcuts",
          "Prints the spreadsheet",
        ],
        correctIndex: 0,
        explanation: "Applied Steps is a replayable recipe of your transformations.",
      },
    ],
    keyTakeaways: [
      "Power Query automates repetitive data cleaning with zero VBA macros.",
      "Skills learned in Excel Power Query transfer 100% to Power BI.",
    ],
  },
  {
    id: "ex-14",
    slug: "dashboard-creation",
    subjectId: "excel",
    title: "Excel Dashboard Creation",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "An Excel Dashboard brings together KPI cards, PivotCharts, and Slicers onto a single clean sheet so a manager can see performance at a glance without scrolling through raw data.",
    whyItMatters:
      "Even if your company hasn't adopted Power BI yet, an interactive Excel dashboard immediately sets you apart as a high-impact analyst.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "A 3-sheet workbook: `Raw_Data` (hidden/clean), `Calculations` (PivotTables), and `Dashboard` (4 KPI cards at top, 2 trend/category charts below, and Slicers on the left).",
    },
    visual: {
      type: "comparison",
      title: "3-Layer Excel Dashboard Architecture",
      caption: "Never mix raw data and presentation visuals on the same tab.",
      items: [
        { label: "Tab 1: Raw / Clean Data", detail: "Power Query output table." },
        { label: "Tab 2: Analysis / Pivots", detail: "Hidden PivotTables powering the charts." },
        { label: "Tab 3: Executive Dashboard", detail: "KPI cards, PivotCharts, Slicers, gridlines turned off.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Turn off Gridlines", detail: "View -> uncheck Gridlines for a crisp canvas." },
      { stepTitle: "Place KPI cards at the top", detail: "Link text boxes or styled cells (`=Calculations!B4`) to show Total Sales, Profit, Orders." },
      { stepTitle: "Align charts and Slicers cleanly", detail: "Use consistent colours (Navy + Emerald) and connect Slicers to all charts." },
    ],
    practicalExample: {
      title: "Dynamic KPI Card Linking",
      language: "excel",
      code: `1. Insert -> Text Box
2. Click the Formula Bar (not inside the box)
3. Type =Calculations!B4 and press Enter`,
      explanation: "Linking a Text Box to a PivotTable total lets you resize and style KPI numbers freely.",
    },
    commonMistakes: [
      { mistake: "Putting 12 tiny pie charts on one sheet.", fix: "Limit dashboards to 3–5 clear visuals with breathing room." },
    ],
    practiceExercise: {
      prompt: "Why should PivotTables live on a separate `Calculations` tab instead of directly behind your Dashboard charts?",
      hint: "Think about what happens when a PivotTable expands.",
      solution: "When a PivotTable refreshes and adds rows, it can overlap or shift dashboard elements. Keeping Pivots on a separate tab prevents layout breakage.",
    },
    interactiveActivity: {
      type: "order-steps",
      title: "Dashboard Build Order",
      prompt: "Review the clean 4-step order for building an Excel dashboard:",
      steps: [
        "Clean data with Power Query on Tab 1",
        "Build summary PivotTables on Tab 2",
        "Insert PivotCharts & Slicers onto Tab 3 (Dashboard)",
        "Hide gridlines, align KPIs, and test Slicer connections",
      ],
      revealExplanation: "Data -> Pivots -> Visuals -> Polish is the cleanest workflow.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which View setting instantly gives an Excel dashboard a cleaner, app-like background?",
        options: ["Unchecking Gridlines", "Zooming to 400%", "Adding 3D borders"],
        correctIndex: 0,
        explanation: "Turning off Gridlines removes visual noise and lets cards stand out.",
      },
    ],
    keyTakeaways: [
      "Separate Data, Calculations, and Dashboard into 3 tabs.",
      "Turn off gridlines, limit to 3–5 charts, and connect Slicers.",
    ],
  },
  {
    id: "ex-15",
    slug: "practical-business-exercises",
    subjectId: "excel",
    title: "Practical Excel Business Exercises",
    level: "Intermediate",
    estimatedMinutes: 10,
    simpleIntro:
      "The best way to lock in Excel skills is combining formulas, lookups, and PivotTables on realistic business scenarios—like reconciling orders, calculating commissions, and spotting top products.",
    whyItMatters:
      "Real analyst tasks never say 'Use XLOOKUP here.' You have to decide which combination of tools solves the business problem.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Combine `XLOOKUP` (to fetch product cost), `IF` (to flag orders with negative margin), and a PivotTable (to summarise total margin by Category).",
    },
    visual: {
      type: "flow",
      title: "Multi-Skill Business Workflow",
      caption: "Combining 3 Excel skills to solve one real problem.",
      items: [
        { label: "1. XLOOKUP Unit Cost", detail: "Pull cost from Product Catalog" },
        { label: "2. Calculate Profit & Margin %", detail: "(Revenue - Cost) / Revenue" },
        { label: "3. PivotTable Summary", detail: "Rank categories by Margin %", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Step 1: Pull missing attributes", detail: "Use `XLOOKUP` to bring Product Category and Cost into Orders." },
      { stepTitle: "Step 2: Add calculated columns", detail: "Compute `Profit = Revenue - (Cost * Qty)` and `Margin = Profit / Revenue`." },
      { stepTitle: "Step 3: Summarise", detail: "Build a PivotTable showing Profit by Category and Month." },
    ],
    practicalExample: {
      title: "Commission Tier + Margin Check",
      language: "excel",
      code: `Unit_Cost = XLOOKUP([@SKU], Catalog[SKU], Catalog[Cost], 0)
Profit    = [@Revenue] - ([@Unit_Cost] * [@Qty])
Alert     = IF([@Profit]<0, "Loss", "OK")`,
      explanation: "Using Excel Table column names (`[@SKU]`) makes formulas self-documenting.",
    },
    commonMistakes: [
      { mistake: "Averaging a `Margin %` column in a PivotTable instead of using a Calculated Field (`SUM(Profit)/SUM(Revenue)`).", fix: "Weighted ratios must be summed first, then divided!" },
    ],
    practiceExercise: {
      prompt: "Order A has Revenue \$100 and Profit \$10 (10%). Order B has Revenue \$1,000 and Profit \$500 (50%). Why is the true overall margin NOT `(10% + 50%)/2 = 30%`?",
      hint: "Calculate Total Profit / Total Revenue.",
      solution: "Total Profit = \$510, Total Revenue = \$1,100. True Margin = `510 / 1100 = 46.4%`! Averaging percentages ignores order size.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Weighted Margin Trap",
      prompt: "In a PivotTable, how should you calculate overall Profit Margin %?",
      options: [
        "Average the Margin % column",
        "Create a Calculated Field: `= Profit / Revenue`",
        "Sum the Margin % column",
      ],
      correctIndex: 1,
      revealExplanation: "A Calculated Field divides Total Profit by Total Revenue accurately.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why do Excel Tables use syntax like `[@Revenue]`?",
        options: [
          "Structured references automatically refer to the current row in that column",
          "It means email address",
          "It is a syntax error",
        ],
        correctIndex: 0,
        explanation: "Structured references make Excel Table formulas readable and auto-expanding.",
      },
    ],
    keyTakeaways: [
      "Combine `XLOOKUP`, `IF`, and PivotTables to solve end-to-end tasks.",
      "Never average percentages—always divide Total Profit by Total Revenue.",
    ],
  },
];
