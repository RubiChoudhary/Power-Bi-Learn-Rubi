import { Lesson } from "@/utils/types";

export const POWER_BI_LESSONS: Lesson[] = [
  {
    id: "pbi-1",
    slug: "introduction-to-power-bi",
    subjectId: "power-bi",
    title: "Introduction to Power BI",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Microsoft Power BI is a Business Intelligence (BI) platform that connects to your raw data, cleans it automatically, models relationships between tables, and builds interactive dashboards anyone can filter with a click.",
    whyItMatters:
      "Power BI is one of the most in-demand BI tools worldwide. Instead of emailing static Excel screenshots every week, you publish a live dashboard that refreshes automatically.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "A regional manager opens a Power BI report on Monday morning, clicks 'West Region', and instantly sees updated store revenue, margin, and top products.",
    },
    visual: {
      type: "flow",
      title: "The Power BI Workflow",
      caption: "From raw files to shared executive insights.",
      items: [
        { label: "1. Power Query (Get Data)", detail: "Connect & clean CSV, Excel, SQL" },
        { label: "2. Data Model (Star Schema)", detail: "Connect tables with relationships", highlight: true },
        { label: "3. DAX Measures", detail: "Write dynamic KPIs (YTD, YoY)" },
        { label: "4. Report View & Publish", detail: "Design visuals & share to Power BI Service", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Power BI Desktop (Free)", detail: "Where you build models, write DAX, and design reports on Windows." },
      { stepTitle: "Power BI Service (Cloud)", detail: "Where you publish, schedule auto-refresh, and share dashboards securely." },
    ],
    practicalExample: {
      title: "Power BI vs Excel",
      language: "powerbi",
      code: `Excel    : Great for ad-hoc grids, small tables, quick financial models
Power BI : Built for multi-table Star Schemas, millions of rows, interactive cross-filtering, and scheduled cloud sharing`,
      explanation: "They complement each other—many analysts clean in SQL/Excel and visualise in Power BI.",
    },
    commonMistakes: [
      { mistake: "Treating Power BI like a giant Excel sheet and loading one massive flat table without modelling.", fix: "Follow the Power BI workflow: Clean in Power Query -> Model in Star Schema -> Write DAX -> Visualise." },
    ],
    practiceExercise: {
      prompt: "Which component of Power BI is free to download on Windows for building reports?",
      hint: "Desktop vs Service.",
      solution: "Power BI Desktop.",
    },
    interactiveActivity: {
      type: "order-steps",
      title: "Power BI Build Sequence",
      prompt: "Review the 4-stage sequence for building any Power BI report:",
      steps: [
        "Connect & clean data in Power Query Editor",
        "Build relationships in Model View (Star Schema)",
        "Create DAX Measures for KPIs",
        "Design interactive visuals & publish to Service",
      ],
      revealExplanation: "Clean -> Model -> Measure -> Visualise ensures accurate, fast reports.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Where do you share and schedule automatic refreshes for finished Power BI reports?",
        options: ["Power BI Service (Cloud)", "Power Query", "Notepad"],
        correctIndex: 0,
        explanation: "Power BI Service hosts published reports for sharing and scheduled refresh.",
      },
    ],
    keyTakeaways: [
      "Power BI Desktop is where you build; Power BI Service is where you share.",
      "Follow Clean -> Model -> Measure -> Visualise.",
    ],
  },
  {
    id: "pbi-2",
    slug: "power-bi-desktop-interface",
    subjectId: "power-bi",
    title: "Power BI Desktop Interface",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Power BI Desktop has four main workspaces on the left rail: **Report View** (canvas for charts), **Table View** (inspect your data rows), **Model View** (connect tables), and **DAX Query View**.",
    whyItMatters:
      "Knowing where each pane lives—Fields/Data, Visualizations, and Filters—makes building reports smooth and intuitive.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Switching to Model View to link `Sales` to `Products`, then switching to Report View to drag `Category` and `Total Sales` onto a bar chart.",
    },
    visual: {
      type: "comparison",
      title: "The 3 Core Left-Rail Views",
      caption: "Click these icons on the left edge of Power BI Desktop.",
      items: [
        { label: "Report View (Bar Chart icon)", detail: "Build pages, charts, KPI cards, slicers.", highlight: true },
        { label: "Table View (Grid icon)", detail: "Preview rows, check formatting, inspect columns." },
        { label: "Model View (Diagram icon)", detail: "Manage relationships between Fact & Dimension tables.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Left Rail", detail: "Switch between Report, Table, and Model views." },
      { stepTitle: "Right Panes", detail: "Data (your tables/measures), Visualizations (chart picker + formatting paintbrush), Filters." },
    ],
    practicalExample: {
      title: "Format Your Visual Pane",
      language: "powerbi",
      code: `Select Visual -> Visualizations Pane -> Paint Roller ("Format your visual")
-> Toggle Title, Data Labels, Gridlines, and Colours`,
      explanation: "The Format paintbrush is where you turn default charts into clean SaaS-style visuals.",
    },
    commonMistakes: [
      { mistake: "Looking for Power Query inside Report View.", fix: "Click 'Transform data' on the Home ribbon to open the separate Power Query Editor window." },
    ],
    practiceExercise: {
      prompt: "Which view in Power BI Desktop lets you see and draw relationship lines between tables?",
      hint: "Look at the 3 left-rail views.",
      solution: "Model View.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Interface Navigation",
      prompt: "Which button on the Home ribbon opens Power Query Editor?",
      options: ["Transform data", "Publish", "New Page"],
      correctIndex: 0,
      revealExplanation: "'Transform data' launches Power Query Editor.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which pane lets you customise chart colours, titles, and data labels?",
        options: ["Format your visual (Paintbrush) in Visualizations", "Model View", "Filters pane"],
        correctIndex: 0,
        explanation: "The Format visual tab controls all chart styling.",
      },
    ],
    keyTakeaways: [
      "Master the 3 left views: Report, Table, Model.",
      "Use 'Transform data' on the Home ribbon to open Power Query.",
    ],
  },
  {
    id: "pbi-3",
    slug: "importing-excel-csv-database-data",
    subjectId: "power-bi",
    title: "Importing Excel, CSV & Database Data",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "`Get Data` lets Power BI pull tables from Excel workbooks, CSV files, folders, PostgreSQL/SQL Server databases, and web APIs.",
    whyItMatters:
      "Choosing 'Transform Data' instead of clicking 'Load' immediately lets you fix messy headers and data types before data enters your model.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "Connecting to an Excel workbook (`Sales_2026.xlsx`) and a SQL Server `Customers` table inside the same Power BI file.",
    },
    visual: {
      type: "flow",
      title: "Import vs DirectQuery",
      caption: "Import mode loads compressed data into RAM for blazing-fast visuals.",
      items: [
        { label: "Get Data -> Excel / CSV / SQL", detail: "Select source" },
        { label: "Click 'Transform Data'", detail: "Always clean in Power Query first!", highlight: true },
        { label: "Import Mode (Recommended)", detail: "Stores compressed in-memory model for fast DAX" },
      ],
    },
    stepByStep: [
      { stepTitle: "Click Home -> Get Data", detail: "Pick Excel Workbook, Text/CSV, or SQL database." },
      { stepTitle: "Always choose 'Transform Data'", detail: "Never click 'Load' blindly on raw files." },
    ],
    practicalExample: {
      title: "Import vs DirectQuery Rule of Thumb",
      language: "powerbi",
      code: `Import Mode      : Fast, supports all DAX, best for <1GB compressed models (90% of cases)
DirectQuery Mode : Queries live SQL server on every click (for massive real-time tables)`,
      explanation: "Start with Import Mode unless you have strict real-time or multi-billion-row requirements.",
    },
    commonMistakes: [
      { mistake: "Importing an Excel sheet with 5 blank title rows at the top without removing them.", fix: "Use 'Remove Top Rows' + 'Use First Row as Headers' in Power Query." },
    ],
    practiceExercise: {
      prompt: "When previewing a messy CSV in Power BI's Navigator window, should you click 'Load' or 'Transform Data'?",
      hint: "Think about cleaning first.",
      solution: "Click 'Transform Data' to open Power Query Editor and clean it first.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Storage Mode Pick",
      prompt: "Which Power BI storage mode gives the fastest visual interaction and full DAX support for a 500,000-row dataset?",
      options: ["Import Mode", "DirectQuery", "Live Screenshot"],
      correctIndex: 0,
      revealExplanation: "Import Mode compresses data into Power BI's high-speed VertiPaq engine.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should you click 'Transform Data' instead of 'Load' when importing a new CSV?",
        options: [
          "To clean headers, types, and nulls in Power Query before loading into the model",
          "Because 'Load' deletes the CSV",
          "To skip data types",
        ],
        correctIndex: 0,
        explanation: "'Transform Data' opens Power Query Editor so you load clean data.",
      },
    ],
    keyTakeaways: [
      "Always click 'Transform Data' to inspect and clean sources first.",
      "Prefer Import Mode for speed and full DAX capability.",
    ],
  },
  {
    id: "pbi-4",
    slug: "power-query-editor",
    subjectId: "power-bi",
    title: "Power Query Editor",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Power Query Editor is Power BI's built-in data kitchen. You connect raw ingredients, chop and clean them using simple ribbon buttons, and every step is saved in **Applied Steps** so it replays automatically on Refresh.",
    whyItMatters:
      "Every clean Power BI model starts in Power Query. Behind the scenes it writes M code, while you use an intuitive point-and-click interface.",
    realLifeExample: {
      industry: "Operations",
      scenario:
        "Promoting headers, splitting `Full_Name` into `First` and `Last`, and filtering out test orders—all recorded in Applied Steps.",
    },
    visual: {
      type: "flow",
      title: "Inside Power Query Editor",
      caption: "Four key areas of the Power Query window.",
      items: [
        { label: "Queries Pane (Left)", detail: "List of all imported tables" },
        { label: "Data Preview (Centre)", detail: "Live preview of your transformations" },
        { label: "Applied Steps (Right)", detail: "Ordered recipe of every step you took", highlight: true },
        { label: "Close & Apply", detail: "Sends clean tables into the Power BI model" },
      ],
    },
    stepByStep: [
      { stepTitle: "Enable Column Quality & Distribution", detail: "View tab -> check 'Column quality' to see % Valid, Error, and Empty at the top of every column!" },
      { stepTitle: "Rename Applied Steps clearly", detail: "Right-click a step -> Rename if a step does something important." },
    ],
    practicalExample: {
      title: "Column Quality Audit Trick",
      language: "powerbi",
      code: `View Tab -> Check:
  [x] Column quality       (Shows % Valid / Error / Empty)
  [x] Column distribution  (Shows Distinct & Unique counts)`,
      explanation: "Instantly reveals hidden errors and duplicate keys right inside Power Query.",
    },
    commonMistakes: [
      { mistake: "Forgetting to click 'Close & Apply' after making edits in Power Query.", fix: "Always click Home -> Close & Apply so changes load into your report." },
    ],
    practiceExercise: {
      prompt: "Where do you click in Power Query if you accidentally filtered out the wrong category and want to undo it?",
      hint: "Look at the right-hand pane.",
      solution: "Click the `X` next to that step in the **Applied Steps** pane.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Power Query Feature",
      prompt: "Which View setting in Power Query shows the percentage of Empty and Error cells at the top of each column?",
      options: ["Column quality", "Formula Bar", "Manage Parameters"],
      correctIndex: 0,
      revealExplanation: "'Column quality' displays Valid, Error, and Empty percentages per column.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What happens when you click 'Refresh' in Power BI Desktop?",
        options: [
          "Power Query re-fetches source data and replays all Applied Steps automatically",
          "It deletes your Applied Steps",
          "It only updates chart colours",
        ],
        correctIndex: 0,
        explanation: "Applied Steps replay from top to bottom on every refresh.",
      },
    ],
    keyTakeaways: [
      "Applied Steps records every cleaning action for one-click refresh.",
      "Turn on 'Column quality' in the View tab to spot errors immediately.",
    ],
  },
  {
    id: "pbi-5",
    slug: "transforming-data",
    subjectId: "power-bi",
    title: "Transforming Data in Power Query",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Transforming data means reshaping messy columns into clean, analysis-ready fields—such as splitting columns, trimming spaces, replacing values, adding conditional columns, and unpivoting wide tables.",
    whyItMatters:
      "Clean transformations in Power Query mean simpler DAX formulas and faster, bug-free visuals.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Using 'Unpivot Other Columns' to turn 12 monthly columns (`Jan`–`Dec`) into `Month` and `Sales`, then adding a Conditional Column for `Region_Group`.",
    },
    visual: {
      type: "comparison",
      title: "Top 5 Power Query Transformations",
      caption: "Master these 5 buttons to handle 90% of messy files.",
      items: [
        { label: "Use First Row as Headers", detail: "Promotes row 1 into column names." },
        { label: "Split Column by Delimiter", detail: "Splits `'Austin, TX'` into City & State." },
        { label: "Unpivot Columns", detail: "Turns wide month columns into tidy rows.", highlight: true },
        { label: "Format -> Trim / Capitalise", detail: "Cleans whitespace and casing." },
        { label: "Add Column -> Conditional Column", detail: "Point-and-click IF/ELSE builder.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Transform vs Add Column", detail: "'Transform' modifies the existing column; 'Add Column' creates a new one." },
      { stepTitle: "Unpivot wide date headers", detail: "Select fixed ID columns -> Right-click -> 'Unpivot Other Columns'." },
    ],
    practicalExample: {
      title: "Creating a Price Tier Without Code",
      language: "powerbi",
      code: `Add Column -> Conditional Column:
  If Price >= 100 Then "Premium"
  Else If Price >= 30 Then "Standard"
  Else "Budget"`,
      explanation: "Power Query generates the underlying M formula automatically.",
    },
    commonMistakes: [
      { mistake: "Using 'Unpivot Columns' on the 12 months directly—if Month 13 appears later, it gets missed!", fix: "Select the static columns (`Product`, `Region`) and choose **Unpivot Other Columns** so new months unpivot automatically!" },
    ],
    practiceExercise: {
      prompt: "Why is 'Unpivot Other Columns' safer than selecting `Jan`–`Dec` and clicking 'Unpivot Columns'?",
      hint: "What happens next year when `Jan_2027` is added?",
      solution: "'Unpivot Other Columns' automatically unpivots any new month columns added in future exports.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Transform vs Add Column",
      prompt: "You want to keep `Order_Date` AND create a separate `Order_Year` column. Which ribbon tab should you use?",
      options: ["Add Column", "Transform", "View"],
      correctIndex: 0,
      revealExplanation: "'Add Column' preserves the original column and adds a new derived column.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which transformation converts wide `Jan, Feb, Mar` columns into `Month` and `Value` rows?",
        options: ["Unpivot Other Columns", "Split Column", "Transpose"],
        correctIndex: 0,
        explanation: "Unpivoting turns wide column headers into tidy row values.",
      },
    ],
    keyTakeaways: [
      "Use 'Unpivot Other Columns' to make wide spreadsheets BI-ready.",
      "Use 'Transform' to edit in place and 'Add Column' to create new fields.",
    ],
  },
  {
    id: "pbi-6",
    slug: "append-vs-merge",
    subjectId: "power-bi",
    title: "Append vs Merge in Power Query",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "**Append** stacks tables vertically on top of each other (like combining `Sales_2025` and `Sales_2026` into one long table). **Merge** joins two tables side-by-side using a matching key (like SQL `JOIN` or Excel `XLOOKUP`).",
    whyItMatters:
      "Confusing Append and Merge is a classic beginner mistake. Knowing which to use lets you combine multi-year files and enrich tables cleanly.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Appending Q1, Q2, Q3, and Q4 CSVs into `All_Sales`, then Merging `Products` onto `All_Sales` by `Product_ID` (or keeping them separate in a Star Schema!).",
    },
    visual: {
      type: "comparison",
      title: "Append (Vertical Stack) vs Merge (Horizontal Join)",
      caption: "Think: Append adds ROWS; Merge adds COLUMNS.",
      items: [
        { label: "Append Queries (UNION ALL)", detail: "Stacks tables with matching columns vertically. More rows!", highlight: true },
        { label: "Merge Queries (SQL JOIN)", detail: "Matches rows by a key column to bring columns side-by-side.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "For Append", detail: "Ensure column names match (`Sales_2025` and `Sales_2026` both have `Order_ID`, `Amount`)." },
      { stepTitle: "For Merge", detail: "Pick Left table, Right table, matching key column(s), and Join Kind (usually Left Outer)." },
    ],
    practicalExample: {
      title: "When NOT to Merge in Power Query",
      language: "powerbi",
      code: `Instead of Merging 10 Product columns into a 1M-row Sales table:
-> Keep Sales (Fact) and Products (Dimension) separate!
-> Connect them with a Relationship in Model View (Star Schema).`,
      explanation: "Keeping Fact and Dimension tables separate makes your Power BI file smaller and faster.",
    },
    commonMistakes: [
      { mistake: "Appending two tables where one has `Amount` and the other has `Sales_Amount`—creating two separate half-empty columns!", fix: "Rename columns to match identically before Appending." },
    ],
    practiceExercise: {
      prompt: "You have `Orders_Jan.csv` and `Orders_Feb.csv` with identical columns. Should you Append or Merge them?",
      hint: "You want more rows stacked together.",
      solution: "**Append** (vertical stack).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Append vs Merge",
      prompt: "Which operation adds COLUMNS from another table based on a matching `Customer_ID`?",
      options: ["Append Queries", "Merge Queries", "Unpivot"],
      correctIndex: 1,
      revealExplanation: "Merge joins tables horizontally by a matching key.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does 'Append Queries' do?",
        options: [
          "Stacks rows from two or more tables vertically",
          "Joins columns side-by-side",
          "Deletes duplicate columns",
        ],
        correctIndex: 0,
        explanation: "Append stacks tables with similar schemas vertically.",
      },
    ],
    keyTakeaways: [
      "Append = stack rows vertically; Merge = join columns horizontally.",
      "In Power BI, prefer Relationships over Merging large dimension tables into facts.",
    ],
  },
  {
    id: "pbi-7",
    slug: "data-types-power-query",
    subjectId: "power-bi",
    title: "Data Types in Power Query",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Power Query shows a small icon next to every column header (`123` Whole Number, `1.2` Decimal, `ABC` Text, Calendar `Date`). Setting the right type enables math, sorting, and relationships.",
    whyItMatters:
      "Wrong data types cause failed relationships, broken `SUM` measures, and dates that refuse to group by Month.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Changing `Order_Date` from `ABC` (Text) to `Date`, and keeping `Postal_Code` as `ABC` (Text) so leading zeros stay intact.",
    },
    visual: {
      type: "comparison",
      title: "Power Query Type Icons",
      caption: "Click the icon on the left of any column header to change its type.",
      items: [
        { label: "123 / 1.2 / $", detail: "Whole Number, Decimal, Fixed Decimal (Currency)." },
        { label: "Calendar", detail: "Date or Date/Time.", highlight: true },
        { label: "ABC", detail: "Text (use for names, categories, IDs, ZIP codes)." },
      ],
    },
    stepByStep: [
      { stepTitle: "Verify auto-detected 'Changed Type' step", detail: "Power Query guesses types on import—always double check!" },
      { stepTitle: "Use 'Using Locale' for international dates", detail: "Right-click header -> Change Type -> Using Locale (e.g., English UK for `DD/MM/YYYY`)." },
    ],
    practicalExample: {
      title: "Fixing UK Dates on a US Computer",
      language: "powerbi",
      code: `Click Date icon -> "Using Locale..." -> Data Type: Date -> Locale: English (United Kingdom)`,
      explanation: "Prevents `05/01/2026` (Jan 5) from turning into May 1.",
    },
    commonMistakes: [
      { mistake: "Leaving `ABC 123` (Any) type on numeric columns.", fix: "Always assign explicit Decimal, Whole Number, Date, or Text types." },
    ],
    practiceExercise: {
      prompt: "If a column header shows `ABC 123`, what does that mean in Power Query?",
      hint: "It hasn't been assigned a specific type yet.",
      solution: "It means 'Any' (untyped)—you should explicitly set it to Text, Number, or Date.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Locale Date Fix",
      prompt: "Your CSV has `28/02/2026` (`DD/MM/YYYY`), but your PC is US-English (`MM/DD/YYYY`). How do you parse it in Power Query?",
      options: [
        "Change Type -> Using Locale -> English (United Kingdom)",
        "Delete the column",
        "Set it to Whole Number",
      ],
      correctIndex: 0,
      revealExplanation: "'Using Locale' parses international date formats cleanly without errors.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which Power Query data type is best for financial currency amounts requiring exact rounding?",
        options: ["Fixed decimal number ($)", "Text", "True/False"],
        correctIndex: 0,
        explanation: "Fixed decimal number avoids floating-point rounding drift in currency.",
      },
    ],
    keyTakeaways: [
      "Always inspect and set explicit column types in Power Query.",
      "Use 'Using Locale' for non-local date formats.",
    ],
  },
  {
    id: "pbi-8",
    slug: "removing-duplicates-power-query",
    subjectId: "power-bi",
    title: "Removing Duplicates in Power Query",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "In Power BI, Dimension tables (like `Customers` or `Products`) MUST have unique IDs to form valid 1-to-Many relationships. Power Query's `Remove Duplicates` enforces uniqueness.",
    whyItMatters:
      "Even ONE duplicate `Product_ID` in your `Products` table will block Power BI from creating a clean 1-to-Many relationship!",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "A `Products` table had `SKU-404` listed twice with slightly different casing. Cleaning text first (`TRIM` + `UPPER`) and then clicking `Remove Duplicates` fixed the 1-to-Many relationship.",
    },
    visual: {
      type: "flow",
      title: "Safe Deduplication Order in Power Query",
      caption: "Power Query is case-sensitive! Clean casing BEFORE removing duplicates.",
      items: [
        { label: "1. Trim & Standardise Case", detail: "'abc ' and 'ABC' must match first" },
        { label: "2. Select Key Column(s)", detail: "Click `Product_ID`" },
        { label: "3. Remove Duplicates", detail: "Home -> Remove Rows -> Remove Duplicates", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Trim & Uppercase key text first", detail: "Power Query treats `'a1'` and `'A1'` as different until standardised." },
      { stepTitle: "Remove Duplicates on the ID column", detail: "Right-click `Product_ID` -> Remove Duplicates." },
    ],
    practicalExample: {
      title: "Keeping the Latest Record When Deduplicating",
      language: "powerbi",
      code: `1. Sort Updated_Date Descending
2. Apply Table.Buffer (or Add Index)
3. Remove Duplicates on Customer_ID`,
      explanation: "Sorting newest-first ensures Power Query keeps the most up-to-date customer row.",
    },
    commonMistakes: [
      { mistake: "Running Remove Duplicates on a Fact table's `Customer_ID` instead of `Order_ID`.", fix: "Never deduplicate a Fact table on a foreign key—only on its true primary key!" },
    ],
    practiceExercise: {
      prompt: "Why does `'sku-1'` and `'SKU-1'` fail to deduplicate in Power Query unless you uppercase/lowercase first?",
      hint: "Case sensitivity!",
      solution: "Power Query's M engine is case-sensitive, so `'sku-1'` and `'SKU-1'` look different.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Relationship Blocker",
      prompt: "Power BI refuses to create a `1-to-Many` relationship between `Customers` and `Orders`. What is the #1 cause?",
      options: [
        "`Customers` contains duplicate `Customer_ID` values (or blanks)",
        "The font is too small",
        "Orders has too many rows",
      ],
      correctIndex: 0,
      revealExplanation: "The '1' side of a 1-to-Many relationship must have 100% unique IDs.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Is Power Query case-sensitive when checking for duplicates?",
        options: ["Yes—'NY' and 'ny' are treated as different", "No", "Only on Mondays"],
        correctIndex: 0,
        explanation: "Always standardise casing before deduplicating in Power Query.",
      },
    ],
    keyTakeaways: [
      "Dimension key columns must be 100% unique for 1-to-Many relationships.",
      "Trim and standardise casing BEFORE clicking Remove Duplicates.",
    ],
  },
  {
    id: "pbi-9",
    slug: "handling-null-values-power-query",
    subjectId: "power-bi",
    title: "Handling Null Values in Power Query",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "In Power Query, empty cells appear as italic `null`. Handling them cleanly—replacing missing categories with `'Unknown'`, using `Fill Down` for grouped exports, or filtering blank rows—keeps slicers and charts tidy.",
    whyItMatters:
      "Leaving `(Blank)` in Power BI slicers and bar charts confuses users and looks unfinished.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "An Excel export only printed the `Region` name on the first row of each block, leaving `null` below it. Power Query's **Transform -> Fill -> Down** filled all blanks in 1 click!",
    },
    visual: {
      type: "table-transform",
      title: "Fill Down for Grouped Excel Exports",
      caption: "Transform -> Fill -> Down copies the value above into null cells.",
      beforeTable: { headers: ["Region", "Sales"], rows: [["North", "500"], ["null", "300"], ["South", "700"]] },
      afterTable: { headers: ["Region", "Sales"], rows: [["North", "500"], ["North", "300"], ["South", "700"]] },
    },
    stepByStep: [
      { stepTitle: "Replace `null` with `'Unknown'`", detail: "Right-click column -> Replace Values -> `null` to `Unknown`." },
      { stepTitle: "Use Fill Down", detail: "Great when Excel exports leave repeated group labels blank." },
      { stepTitle: "Remove Blank Rows", detail: "Home -> Remove Rows -> Remove Blank Rows clears empty spacer rows." },
    ],
    practicalExample: {
      title: "Eliminating `(Blank)` in Slicers",
      language: "powerbi",
      code: `Select Category column -> Replace Values -> Value To Find: null -> Replace With: "Uncategorised"`,
      explanation: "Users see a clear `'Uncategorised'` label instead of `(Blank)`.",
    },
    commonMistakes: [
      { mistake: "Replacing `null` with `0` in a Rating or Price column.", fix: "Keep numeric measurements as `null` when unknown so `AVERAGE()` isn't skewed." },
    ],
    practiceExercise: {
      prompt: "Which Power Query feature fixes an Excel report where `Department` is only written once at the top of a 20-row block?",
      hint: "Transform -> Fill...",
      solution: "**Fill Down** (`Transform -> Fill -> Down`).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Slicer Cleanup",
      prompt: "Your Power BI Slicer shows `(Blank)` as an option. How do you replace it with `'Other'`?",
      options: [
        "Replace `null` with `'Other'` in Power Query (or fix unmatched keys)",
        "Hide the slicer",
        "Delete all rows",
      ],
      correctIndex: 0,
      revealExplanation: "Replacing `null` in Power Query removes `(Blank)` cleanly.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does 'Fill Down' do in Power Query?",
        options: [
          "Copies the last non-null value downward into consecutive `null` cells",
          "Fills cells with 0",
          "Deletes all null rows",
        ],
        correctIndex: 0,
        explanation: "Fill Down propagates values down into null cells.",
      },
    ],
    keyTakeaways: [
      "Use 'Fill Down' for grouped Excel exports.",
      "Replace `null` categories with `'Unknown'` to avoid `(Blank)` in slicers.",
    ],
  },
  {
    id: "pbi-10",
    slug: "relationships",
    subjectId: "power-bi",
    title: "Relationships in Power BI",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "Relationships in Power BI's Model View connect your tables (like `Products` and `Sales`) so clicking a Product Category in one chart automatically filters Sales in every other chart.",
    whyItMatters:
      "Without relationships, visuals cannot talk to each other. With clean relationships, your entire report becomes interactively cross-filtered.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Linking `Products[Product_ID]` to `Sales[Product_ID]` lets you put `Products[Category]` on a Slicer and `SUM(Sales[Revenue])` on a Card.",
    },
    visual: {
      type: "schema",
      title: "How Filter Propagation Flows",
      caption: "Filters flow from the '1' side (Dimension) down the arrow to the '*' side (Fact).",
      items: [
        { label: "Products (1)", detail: "User clicks 'Electronics' ->", highlight: true },
        { label: "Sales (*)", detail: "Sales table filters to only Electronics orders!" },
      ],
    },
    stepByStep: [
      { stepTitle: "Open Model View", detail: "Drag `Product_ID` from `Products` onto `Product_ID` in `Sales`." },
      { stepTitle: "Follow the arrow direction", detail: "Keep Single-direction filtering (`Products -> Sales`)." },
    ],
    practicalExample: {
      title: "Checking a Relationship",
      language: "powerbi",
      code: `Products[Product_ID] (1)  --->  (*) Sales[Product_ID]
Cross filter direction: Single
Make this relationship active: Checked`,
      explanation: "Single-direction filtering is fast, predictable, and avoids circular ambiguity.",
    },
    commonMistakes: [
      { mistake: "Turning on 'Both' (bi-directional) cross-filtering everywhere.", fix: "Keep Cross-filter direction set to **Single** unless you have a very specific reason." },
    ],
    practiceExercise: {
      prompt: "In a `1 -> *` relationship from `Customers` to `Orders`, if you filter `Customers[City] = 'Austin'`, does `Orders` get filtered?",
      hint: "Filters flow in the direction of the arrow (`1 -> *`).",
      solution: "Yes! Filters flow from `Customers` (1) down to `Orders` (*).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Filter Direction",
      prompt: "In a Single-direction `Products (1) -> Sales (*)` relationship, if you filter `Sales`, does it automatically filter `Products`?",
      options: ["Yes", "No—filters only flow with the arrow (Products -> Sales)", "Only on pie charts"],
      correctIndex: 1,
      revealExplanation: "Single-direction filters only flow from the `1` side to the `*` side.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is the recommended default Cross-filter direction in Power BI?",
        options: ["Single", "Both", "None"],
        correctIndex: 0,
        explanation: "Single-direction filtering prevents ambiguity and keeps models fast.",
      },
    ],
    keyTakeaways: [
      "Drag matching key columns in Model View to create relationships.",
      "Filters flow from the `1` side to the `*` side along the arrow.",
    ],
  },
  {
    id: "pbi-11",
    slug: "cardinality",
    subjectId: "power-bi",
    title: "Cardinality",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Cardinality describes how many rows match between two related tables: **One-to-Many (1:*)** (one customer, many orders), **One-to-One (1:1)**, or **Many-to-Many (*:*)**.",
    whyItMatters:
      "**One-to-Many (1:*)** is the golden standard in Power BI. Seeing Many-to-Many (`*:*`) usually warns you of duplicate keys or missing bridge tables.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "One `Product` (1) appears in thousands of `Sales` (*) rows—that is a healthy `1:*` relationship.",
    },
    visual: {
      type: "comparison",
      title: "Cardinality Types",
      caption: "Aim for 1-to-Many (`1:*`) on every relationship.",
      items: [
        { label: "One-to-Many (1:*)", detail: "Dimension (1) -> Fact (*). Ideal!", highlight: true },
        { label: "One-to-One (1:1)", detail: "Usually better combined into one table." },
        { label: "Many-to-Many (*:*)", detail: "Avoid if possible—use a unique Dimension bridge table instead." },
      ],
    },
    stepByStep: [
      { stepTitle: "Check the `1` and `*` symbols", detail: "Ensure `1` sits on your Dimension table (`Products`, `Customers`, `Date`)." },
      { stepTitle: "Fix accidental `*:*`", detail: "Remove duplicates from your Dimension key column." },
    ],
    practicalExample: {
      title: "Fixing a Many-to-Many Warning",
      language: "powerbi",
      code: `Problem : Power BI shows (* : *) between Customers and Orders
Cause   : Customers has duplicate Customer_IDs or blank rows
Fix     : Deduplicate & remove nulls in Customers[Customer_ID] -> becomes (1 : *)`,
      explanation: "Almost every accidental `*:*` is caused by duplicate IDs in the lookup table.",
    },
    commonMistakes: [
      { mistake: "Accepting a Many-to-Many (`*:*`) relationship without checking why.", fix: "Always investigate duplicates on the Dimension side first." },
    ],
    practiceExercise: {
      prompt: "What cardinality should exist between `Calendar_Date` and `Orders`?",
      hint: "Each calendar date appears once in `Calendar_Date`, and many times in `Orders`.",
      solution: "One-to-Many (`1:*`) from `Calendar_Date` to `Orders`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Spot the Ideal Cardinality",
      prompt: "Which cardinality is the foundation of a clean Power BI model?",
      options: ["One-to-Many (1:*)", "Many-to-Many (*:*)", "No relationships"],
      correctIndex: 0,
      revealExplanation: "One-to-Many (`1:*`) is fast, unambiguous, and DAX-friendly.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "If Power BI defaults to Many-to-Many (`*:*`) when linking `Products` to `Sales`, what should you check?",
        options: [
          "Whether `Products` has duplicate or null `Product_ID`s",
          "Whether `Sales` has too many rows",
          "Whether your screen brightness is too low",
        ],
        correctIndex: 0,
        explanation: "Duplicates on the lookup side force `*:*` cardinality.",
      },
    ],
    keyTakeaways: [
      "Aim for One-to-Many (`1:*`) relationships everywhere.",
      "Unexpected `*:*` usually means duplicate keys in a Dimension table.",
    ],
  },
  {
    id: "pbi-12",
    slug: "star-schema",
    subjectId: "power-bi",
    title: "Star Schema",
    level: "Intermediate",
    estimatedMinutes: 9,
    simpleIntro:
      "A **Star Schema** organises your Power BI model like a star: one central **Fact table** (holding numbers/events like Sales) surrounded by **Dimension tables** (holding descriptive attributes like Customers, Products, and Dates).",
    whyItMatters:
      "Star Schema is Microsoft's #1 recommended modelling pattern. It makes reports dramatically faster, prevents DAX bugs, and keeps your model easy to understand.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Instead of one giant 45-column flat Excel table, you have `Fact_Sales` in the centre connected to `Dim_Date`, `Dim_Product`, `Dim_Customer`, and `Dim_Store`.",
    },
    visual: {
      type: "schema",
      title: "Star Schema Layout",
      caption: "Dimensions filter the central Fact table.",
      items: [
        { label: "Dim_Date (1) -> Fact_Sales (*)", detail: "Filter by Year, Quarter, Month" },
        { label: "Dim_Product (1) -> Fact_Sales (*)", detail: "Filter by Category, Brand", highlight: true },
        { label: "Dim_Customer (1) -> Fact_Sales (*)", detail: "Filter by Segment, City" },
      ],
    },
    stepByStep: [
      { stepTitle: "Put Dimensions on top, Facts below", detail: "Visualising a 'waterfall' in Model View makes filter flow obvious." },
      { stepTitle: "Avoid Snowflake chains when possible", detail: "Merge `Subcategory` and `Category` into one `Dim_Product` table." },
    ],
    practicalExample: {
      title: "Flat Table vs Star Schema",
      language: "powerbi",
      code: `Flat Table  : Repeats "Electronics, Sony, Headphones" 1,000,000 times -> huge RAM, slow DAX
Star Schema : Stores "Product_ID = 42" in Fact_Sales, and "Electronics, Sony..." ONCE in Dim_Product`,
      explanation: "Star Schemas compress far better in Power BI's VertiPaq engine.",
    },
    commonMistakes: [
      { mistake: "Connecting `Fact_Sales` directly to `Fact_Budget` without shared Dimensions.", fix: "Connect BOTH Fact tables to shared `Dim_Date` and `Dim_Product` tables!" },
    ],
    practiceExercise: {
      prompt: "In a Star Schema, should `Order_Amount` and `Quantity` live in a Fact table or a Dimension table?",
      hint: "Numbers you sum/aggregate belong in the centre.",
      solution: "In the **Fact table** (`Fact_Sales`).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Star Schema Design",
      prompt: "You have `Fact_Sales` and `Fact_Targets` (both by Month and Category). How should you connect them?",
      options: [
        "Connect both to shared `Dim_Date` and `Dim_Category` tables",
        "Create a Many-to-Many link directly between the two Fact tables",
        "Delete `Fact_Targets`",
      ],
      correctIndex: 0,
      revealExplanation: "Shared (conformed) Dimension tables filter both Fact tables cleanly!",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why is Star Schema preferred over one giant flat table in Power BI?",
        options: [
          "Faster performance, smaller file size, and simpler, bug-free DAX",
          "Flat tables cannot have charts",
          "Star Schema removes the need for Power Query",
        ],
        correctIndex: 0,
        explanation: "Power BI's engine is specifically optimised for Star Schemas.",
      },
    ],
    keyTakeaways: [
      "Centre = Fact table (events/numbers); Outer points = Dimension tables (who, what, where, when).",
      "Connect multiple Fact tables through shared Dimension tables.",
    ],
  },
  {
    id: "pbi-13",
    slug: "fact-and-dimension-tables",
    subjectId: "power-bi",
    title: "Fact & Dimension Tables",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "**Dimension tables** describe the things in your business (Who, What, Where, When—like `Customers`, `Products`, `Stores`). **Fact tables** record the measurable events (Sales, Shipments, Logins).",
    whyItMatters:
      "Knowing which columns belong in Fact vs Dimension keeps your model clean and tells you which columns go into Slicers (Dimensions) vs Values (Facts).",
    realLifeExample: {
      industry: "HR Analytics",
      scenario:
        "`Dim_Employees` holds Name, Department, Hire_Date. `Fact_Attendance` holds Date, Employee_ID, Hours_Worked.",
    },
    visual: {
      type: "comparison",
      title: "Fact vs Dimension Characteristics",
      caption: "Facts are tall & narrow; Dimensions are shorter & descriptive.",
      items: [
        { label: "Fact Table", detail: "Many rows (millions), numeric measures (Sales, Qty), foreign keys.", highlight: true },
        { label: "Dimension Table", detail: "Fewer rows, unique Primary Key, descriptive text for Slicers & Axes.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Hide Foreign Keys in Fact tables", detail: "Right-click `Fact_Sales[Product_ID]` -> Hide in report view so users slice using `Dim_Product` instead!" },
      { stepTitle: "Use Dimensions on chart axes", detail: "Always drag `Dim_Product[Category]` onto charts, not `Fact_Sales`." },
    ],
    practicalExample: {
      title: "Naming Convention",
      language: "powerbi",
      code: `Dim_Date, Dim_Customer, Dim_Product, Dim_Store
Fact_Sales, Fact_Returns, Fact_Budget`,
      explanation: "Prefixing `Dim_` and `Fact_` makes any model instantly readable.",
    },
    commonMistakes: [
      { mistake: "Slicing a report using `Fact_Sales[Product_ID]` instead of `Dim_Product[Product_Name]`.", fix: "Hide foreign keys on Fact tables so report builders always use Dimensions." },
    ],
    practiceExercise: {
      prompt: "Classify `Dim_Store` and `Fact_Invoices`: which holds `Store_City` and which holds `Invoice_Amount`?",
      hint: "Descriptive attribute vs measurable number.",
      solution: "`Store_City` -> `Dim_Store`; `Invoice_Amount` -> `Fact_Invoices`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Fact or Dimension?",
      prompt: "A `Dim_Customer` table has 5,000 rows, while `Fact_Orders` has 2,000,000 rows. Which table sits on the `1` side of the relationship?",
      options: ["Dim_Customer (1)", "Fact_Orders (1)", "Neither"],
      correctIndex: 0,
      revealExplanation: "Dimension tables hold unique keys and sit on the `1` side.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Where do Slicers and Chart Axis categories come from in a well-built Power BI model?",
        options: ["Dimension tables", "Fact table foreign keys", "Power Query logs"],
        correctIndex: 0,
        explanation: "Dimension tables provide clean descriptive attributes for slicing and grouping.",
      },
    ],
    keyTakeaways: [
      "Facts = events & numbers (`SUM`); Dimensions = descriptive attributes (Slicers & Axes).",
      "Hide foreign keys in Fact tables to guide report builders.",
    ],
  },
  {
    id: "pbi-14",
    slug: "date-tables",
    subjectId: "power-bi",
    title: "Date Tables (Calendar Dimension)",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "A dedicated **Date Table** (`Dim_Date`) contains every single calendar day without gaps (Jan 1 to Dec 31), plus helper columns like Year, Quarter, Month Name, and Weekday.",
    whyItMatters:
      "Power BI's Time Intelligence DAX functions (`TOTALYTD`, `SAMEPERIODLASTYEAR`) REQUIRE a continuous, gap-free Date table marked as a Date Table.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Even if your store was closed on Sundays (zero sales rows), `Dim_Date` still includes every Sunday so Time Intelligence never breaks.",
    },
    visual: {
      type: "flow",
      title: "Building & Marking a Date Table",
      caption: "Create once in DAX or Power Query, then Mark as Date Table.",
      items: [
        { label: "1. Generate continuous dates", detail: "CALENDARAUTO() or CALENDAR(MIN, MAX)" },
        { label: "2. Add Year, MonthNum, MonthName", detail: "Sort MonthName by MonthNum!", highlight: true },
        { label: "3. Mark as Date Table", detail: "Table tools -> Mark as date table" },
      ],
    },
    stepByStep: [
      { stepTitle: "Create `Dim_Date` in DAX", detail: "Use `CALENDAR(DATE(2024,1,1), DATE(2026,12,31))`." },
      { stepTitle: "Fix alphabetical month sorting", detail: "Select `Month_Name` -> Sort by column -> `Month_Number` (so Jan comes before Feb, not Apr!)." },
      { stepTitle: "Mark as Date Table", detail: "Connect `Dim_Date[Date]` (1) to `Fact_Sales[Order_Date]` (*)." },
    ],
    practicalExample: {
      title: "Clean DAX Date Table Starter",
      language: "dax",
      code: `Dim_Date =
ADDCOLUMNS (
    CALENDAR ( DATE(2024, 1, 1), DATE(2026, 12, 31) ),
    "Year", YEAR ( [Date] ),
    "MonthNum", MONTH ( [Date] ),
    "Month", FORMAT ( [Date], "mmm" ),
    "Quarter", "Q" & FORMAT ( [Date], "Q" )
)`,
      explanation: "Creates a complete, gap-free calendar table in seconds.",
    },
    commonMistakes: [
      { mistake: "Months sorting alphabetically (`Apr, Aug, Dec, Feb`) on charts.", fix: "Select `Month` -> Column tools -> Sort by column -> `MonthNum`." },
    ],
    practiceExercise: {
      prompt: "Why shouldn't you rely on Power BI's hidden 'Auto Date/Time' instead of a dedicated `Dim_Date` table?",
      hint: "Think about multiple Fact tables and file bloat.",
      solution: "Auto Date/Time creates hidden bloated tables for every date column and cannot filter two Fact tables (like Sales & Budget) together.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Fix Month Sorting",
      prompt: "Your line chart shows `April, August, December, February...` along the X-axis. How do you fix it?",
      options: [
        "Use 'Sort by column' to sort `Month` by `MonthNum` (1–12)",
        "Rename April to Z-April",
        "Delete the Date table",
      ],
      correctIndex: 0,
      revealExplanation: "'Sort by column' tells Power BI to order text month names by their numeric month index.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What rule must a Date Table follow for DAX Time Intelligence to work reliably?",
        options: [
          "Every day in the year must be present with no gaps and no duplicates",
          "It must only contain Mondays",
          "It must be stored as Text",
        ],
        correctIndex: 0,
        explanation: "Time Intelligence requires a continuous, unique daily calendar.",
      },
    ],
    keyTakeaways: [
      "Always build a dedicated `Dim_Date` table and Mark as Date Table.",
      "Sort `Month` name by `MonthNum` so charts order chronologically.",
    ],
  },
  {
    id: "pbi-15",
    slug: "report-view",
    subjectId: "power-bi",
    title: "Report View",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Report View is your design canvas in Power BI Desktop—where you arrange KPI cards, charts, slicers, and text titles across one or more report pages.",
    whyItMatters:
      "Report View is the only part your stakeholders ever see. A clean, aligned layout builds immediate trust.",
    realLifeExample: {
      industry: "Executive Reporting",
      scenario:
        "Creating a 3-page report: `1. Executive Overview`, `2. Product & Margin`, and `3. Customer Insights`.",
    },
    visual: {
      type: "comparison",
      title: "Report View Canvas Tools",
      caption: "Use View tab helpers for pixel-perfect alignment.",
      items: [
        { label: "Gridlines & Snap to Grid", detail: "Align cards cleanly without guessing." },
        { label: "Format -> Align -> Distribute", detail: "Space 4 KPI cards evenly in 2 clicks.", highlight: true },
        { label: "Mobile Layout", detail: "View -> Mobile layout for phone-friendly dashboards." },
      ],
    },
    stepByStep: [
      { stepTitle: "Set canvas background", detail: "Use a soft grey (`#F8FAFC`) canvas with pure white (`#FFFFFF`) visual cards for a modern SaaS look." },
      { stepTitle: "Use consistent padding", detail: "Turn on subtle shadows or crisp 1px borders on cards." },
    ],
    practicalExample: {
      title: "Quick Alignment Shortcut",
      language: "powerbi",
      code: `Select 4 KPI Cards (Ctrl+Click) -> Format Ribbon -> Align -> Align Top -> Distribute Horizontally`,
      explanation: "Guarantees symmetrical spacing across your dashboard header.",
    },
    commonMistakes: [
      { mistake: "Cramming 10 charts onto a single 1280×720 page.", fix: "Split into focused pages (max 4–6 visuals per page)." },
    ],
    practiceExercise: {
      prompt: "How do you evenly space 4 KPI cards across the top of your Report View?",
      hint: "Format -> Align...",
      solution: "Select all 4 cards -> Format -> Align -> Distribute Horizontally.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "SaaS Visual Polish",
      prompt: "Which background + card colour pairing creates clean modern depth in Report View?",
      options: [
        "Soft light-grey canvas (`#F8FAFC`) with white visual cards (`#FFFFFF`)",
        "Bright neon yellow canvas with red cards",
        "Dark black text on dark navy cards",
      ],
      correctIndex: 0,
      revealExplanation: "Soft grey canvas + crisp white cards is the classic SaaS dashboard aesthetic.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "How many main visuals should a clean Power BI report page typically contain?",
        options: ["3 to 6 focused visuals + KPI cards", "20+ tiny charts", "1 giant raw table only"],
        correctIndex: 0,
        explanation: "3–6 visuals keeps pages readable and fast.",
      },
    ],
    keyTakeaways: [
      "Use Align & Distribute tools for crisp card grids.",
      "Keep 3–6 visuals per page on a soft grey canvas.",
    ],
  },
  {
    id: "pbi-16",
    slug: "visualisations",
    subjectId: "power-bi",
    title: "Visualisations in Power BI",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Power BI includes built-in visuals for every analytical job: **Cards** for headline KPIs, **Line charts** for trends, **Bar/Column charts** for comparisons, and **Matrix** for PivotTable-style grids.",
    whyItMatters:
      "Choosing the right visual lets users read the insight in 3 seconds instead of squinting at numbers.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Using a Multi-row/New Card visual for `Revenue`, `Profit`, and `Margin %`, a Line Chart for Monthly Trend, and a Horizontal Bar Chart for Top 10 Products.",
    },
    visual: {
      type: "comparison",
      title: "Core Power BI Visuals",
      caption: "Start with these 5 workhorse visuals.",
      items: [
        { label: "Card / KPI Visual", detail: "Headline metrics at top of page.", highlight: true },
        { label: "Line / Area Chart", detail: "Trends over time (Months, Quarters)." },
        { label: "Clustered Bar Chart", detail: "Compare categories (horizontal fits long names!).", highlight: true },
        { label: "Matrix", detail: "Expandable rows + columns with conditional formatting." },
      ],
    },
    stepByStep: [
      { stepTitle: "Use Horizontal Bar for long labels", detail: "Product names read cleanly horizontally without tilted text." },
      { stepTitle: "Turn on Data Labels & turn off redundant axes", detail: "If bars show exact numbers, you can hide the noisy axis ticks." },
    ],
    practicalExample: {
      title: "Top N Visual Filter",
      language: "powerbi",
      code: `Select Bar Chart -> Filters Pane -> Expand Product_Name -> Filter type: Top N -> Show Top 10 By [Total Sales]`,
      explanation: "Keeps bar charts focused on the top performers without clutter.",
    },
    commonMistakes: [
      { mistake: "Using a Pie Chart with 15 tiny slices.", fix: "Use a Horizontal Bar Chart whenever you have more than 3–4 categories." },
    ],
    practiceExercise: {
      prompt: "Which Power BI visual works just like an Excel PivotTable with expandable +/- rows?",
      hint: "Table vs Matrix.",
      solution: "The **Matrix** visual.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Visual Picker",
      prompt: "You need to compare sales across 12 product subcategories with long names. Which chart is best?",
      options: ["Horizontal Clustered Bar Chart", "Pie Chart", "Gauge"],
      correctIndex: 0,
      revealExplanation: "Horizontal bar charts give long category names plenty of room to read.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "How can you limit a Bar Chart to show only the Top 5 Customers without writing DAX?",
        options: [
          "Use the 'Top N' filter in the Filters pane",
          "Delete other customers from SQL",
          "Use a Pie Chart",
        ],
        correctIndex: 0,
        explanation: "The Filters pane has a built-in Top N filter.",
      },
    ],
    keyTakeaways: [
      "Use Cards for KPIs, Line for time, Horizontal Bar for categories, Matrix for grids.",
      "Use the Filters pane 'Top N' to keep category charts focused.",
    ],
  },
  {
    id: "pbi-17",
    slug: "slicers-and-filters",
    subjectId: "power-bi",
    title: "Slicers & Filters",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "**Slicers** are visible interactive buttons/dropdowns on the report page (like Year or Region) for your users. The **Filters pane** lets you set background filters at the Visual, Page, or All-Pages level.",
    whyItMatters:
      "Slicers empower managers to answer their own follow-up questions ('What about just Q3 in Canada?') without asking you for a new report.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Putting `Year`, `Region`, and `Category` Slicers in a clean header bar, while using the Filters pane to exclude `'Cancelled'` orders across all pages.",
    },
    visual: {
      type: "comparison",
      title: "3 Filter Scopes + Slicers",
      caption: "Place permanent rules in Filters pane; user choices in Slicers.",
      items: [
        { label: "Slicers (On Canvas)", detail: "User-facing dropdowns, tiles, or date sliders.", highlight: true },
        { label: "Filters on this visual", detail: "Affects 1 chart only (e.g., Top 5)." },
        { label: "Filters on all pages", detail: "Global rules (e.g., Status != 'Cancelled').", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Use Dropdown or Tile slicers to save space", detail: "Format -> Slicer settings -> Style: Dropdown." },
      { stepTitle: "Sync Slicers across pages", detail: "View -> Sync slicers lets a Year selection carry over to Page 2 and Page 3." },
    ],
    practicalExample: {
      title: "Controlling Which Charts a Slicer Affects",
      language: "powerbi",
      code: `Select Slicer -> Format Ribbon -> Edit Interactions
-> Click the "None" (circle-slash) icon on any KPI card you don't want filtered!`,
      explanation: "'Edit Interactions' lets you keep a Company Benchmark Card static while other charts filter.",
    },
    commonMistakes: [
      { mistake: "Putting 8 huge vertical list slicers on the page, eating 40% of the canvas.", fix: "Use compact Dropdown slicers in a clean top bar or collapsible slicer panel." },
    ],
    practiceExercise: {
      prompt: "How do you make a `Year` slicer on Page 1 automatically filter Page 2 as well?",
      hint: "View tab -> ...",
      solution: "Use **View -> Sync slicers**.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Slicer vs Filter Pane",
      prompt: "Where should you put `Order_Status <> 'Test'` so end-users never accidentally turn it off?",
      options: [
        "Filters on all pages (locked/hidden in Filters pane)",
        "A giant Slicer in the middle of the page",
        "In the report title",
      ],
      correctIndex: 0,
      revealExplanation: "Permanent data exclusions belong in the Filters pane (and can be locked).",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which feature lets you stop a Slicer from filtering one specific visual on the same page?",
        options: ["Edit Interactions", "Sync Slicers", "Drill-through"],
        correctIndex: 0,
        explanation: "'Edit Interactions' controls how each visual filters or highlights others.",
      },
    ],
    keyTakeaways: [
      "Use Slicers for user exploration and Filters pane for permanent rules.",
      "Use Sync Slicers across pages and Edit Interactions for fine control.",
    ],
  },
  {
    id: "pbi-18",
    slug: "drill-through",
    subjectId: "power-bi",
    title: "Drill-Through",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Drill-through lets a user right-click a summary item (like `'Laptops'` or `'Customer #402'`) on Page 1 and jump to a dedicated **Detail Page** pre-filtered for just that item!",
    whyItMatters:
      "It keeps your main dashboard clean while still giving curious users deep row-level details on demand.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Right-clicking `'West Region'` on the Executive Overview jumps to a `Region Deep-Dive` page showing every store and top SKU in the West.",
    },
    visual: {
      type: "flow",
      title: "How Drill-Through Works",
      caption: "Overview Page -> Right-click -> Detail Page.",
      items: [
        { label: "1. Create Detail Page", detail: "Build visuals for a single Category or Customer" },
        { label: "2. Add Drill-through Field", detail: "Drag `Category` into the 'Drill through' well", highlight: true },
        { label: "3. Auto Back Button", detail: "Power BI adds a Back arrow automatically!" },
      ],
    },
    stepByStep: [
      { stepTitle: "Build the destination page", detail: "Design a clean page (e.g., `Product Details`)." },
      { stepTitle: "Drag field to Drill-through well", detail: "Visualizations pane -> 'Add drill-through fields here'." },
    ],
    practicalExample: {
      title: "Dynamic Title on Drill-Through Page",
      language: "dax",
      code: `Selected Category Title = "Details for: " & SELECTEDVALUE(Dim_Product[Category], "All")`,
      explanation: "Bind this measure to the page title so users always know which item they drilled into.",
    },
    commonMistakes: [
      { mistake: "Forgetting to hide the Drill-through page tab if users shouldn't open it unfiltered.", fix: "Right-click the detail page tab -> Hide Page (drill-through still works!)." },
    ],
    practiceExercise: {
      prompt: "What happens when you drag `Customer_Name` into the 'Add drill-through fields here' well on a Detail page?",
      hint: "Power BI adds something to the top-left corner.",
      solution: "Any visual using `Customer_Name` on other pages gains a right-click 'Drill through -> Detail Page' option, and Power BI adds a Back button.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Hiding Detail Pages",
      prompt: "If you Hide a Drill-through page tab, can users still right-click to drill through to it?",
      options: ["Yes—it keeps navigation clean while drill-through still works", "No—hiding disables it", "Only in Excel"],
      correctIndex: 0,
      revealExplanation: "Hiding drill-through pages is a best practice so users don't view them unfiltered.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is the main benefit of Drill-through?",
        options: [
          "Keeping overview dashboards uncluttered while offering deep-dive detail pages on demand",
          "Exporting to Python",
          "Deleting duplicate rows",
        ],
        correctIndex: 0,
        explanation: "Drill-through separates high-level KPIs from granular details.",
      },
    ],
    keyTakeaways: [
      "Add a field to the 'Drill through' well on a hidden detail page.",
      "Use a dynamic `SELECTEDVALUE` title so users see what they selected.",
    ],
  },
  {
    id: "pbi-19",
    slug: "bookmarks",
    subjectId: "power-bi",
    title: "Bookmarks & Selection Pane",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "**Bookmarks** save a snapshot of a report page's current state (active filters, visible/hidden visuals). Combined with Buttons, they let you build app-like toggles (e.g., 'Chart View vs Table View' or 'Reset Filters').",
    whyItMatters:
      "Bookmarks turn static reports into interactive web-app experiences without writing any code.",
    realLifeExample: {
      industry: "Executive Dashboard",
      scenario:
        "A 'Reset All Filters' button in the top-right corner, plus a toggle button switching between Revenue Trend and Profit Trend on the same space.",
    },
    visual: {
      type: "flow",
      title: "Building a 'Reset Filters' Button",
      caption: "View -> Bookmarks + Buttons.",
      items: [
        { label: "1. Clear all Slicers", detail: "Set page to clean default state" },
        { label: "2. Add Bookmark", detail: "Name it 'Reset_Default'", highlight: true },
        { label: "3. Insert Button", detail: "Action: Bookmark -> 'Reset_Default'" },
      ],
    },
    stepByStep: [
      { stepTitle: "Open Bookmarks & Selection panes", detail: "View tab -> check Bookmarks and Selection." },
      { stepTitle: "Uncheck 'Data' if toggling visuals only", detail: "Click the `...` on a bookmark -> uncheck 'Data' so switching views doesn't wipe the user's Year slicer!" },
    ],
    practicalExample: {
      title: "Toggle Visuals Without Resetting Slicers",
      language: "powerbi",
      code: `Bookmark Settings (...):
  [ ] Data     (Unchecked -> preserves user's active Slicers!)
  [x] Display  (Checked -> remembers which visual is hidden/shown)`,
      explanation: "Unchecking 'Data' is the pro trick for view-switcher tabs.",
    },
    commonMistakes: [
      { mistake: "Leaving 'Data' checked on a Chart/Table toggle bookmark, accidentally resetting the user's slicers!", fix: "Uncheck 'Data' when a bookmark is only meant to show/hide visuals." },
    ],
    practiceExercise: {
      prompt: "For a 'Reset All Filters' button, should 'Data' be checked or unchecked on the Bookmark?",
      hint: "You WANT it to reset slicers to default.",
      solution: "**Checked**—because resetting filters requires restoring the saved Data/filter state.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Bookmark Pro Setting",
      prompt: "Which pane lets you hide or show specific visuals before saving a Bookmark?",
      options: ["Selection Pane", "Model View", "Power Query"],
      correctIndex: 0,
      revealExplanation: "The Selection Pane lists every object on the page with an eye icon to show/hide it.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What do you attach a Bookmark to so users can click it on the canvas?",
        options: ["A Button (or Image/Shape) Action", "A CSV file", "A SQL table"],
        correctIndex: 0,
        explanation: "Set a Button's Action type to 'Bookmark'.",
      },
    ],
    keyTakeaways: [
      "Use Bookmarks + Buttons for 'Reset Filters' and 'Chart/Table Toggle' UX.",
      "Uncheck 'Data' on visual-toggle bookmarks so user slicers stay intact.",
    ],
  },
  {
    id: "pbi-20",
    slug: "tooltips",
    subjectId: "power-bi",
    title: "Tooltips & Report Page Tooltips",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "A **Tooltip** is the small popup box that appears when you hover over a bar or data point. Beyond default numbers, Power BI lets you design an entire mini **Report Page Tooltip** with charts inside the hover popup!",
    whyItMatters:
      "Tooltips give users extra context on hover without crowding the main dashboard.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Hovering over `'North Region'` on a bar chart pops up a mini trend sparkline and Top 3 Products for North—all inside the tooltip!",
    },
    visual: {
      type: "flow",
      title: "Creating a Report Page Tooltip",
      caption: "3 quick steps to build rich hover popups.",
      items: [
        { label: "1. New Page -> Page Info", detail: "Allow use as tooltip = ON; Canvas = Tooltip (320×240)" },
        { label: "2. Add 1–2 mini visuals", detail: "Keep it simple & fast to read", highlight: true },
        { label: "3. Link on main chart", detail: "Format -> General -> Tooltips -> Type: Report page" },
      ],
    },
    stepByStep: [
      { stepTitle: "Add extra measures to default Tooltips", detail: "Drag `Profit Margin %` into a Bar Chart's 'Tooltips' field well for instant extra hover info." },
      { stepTitle: "Hide the Tooltip page tab", detail: "Right-click tab -> Hide Page so users only see it on hover." },
    ],
    practicalExample: {
      title: "Quick Tooltip Enrichment",
      language: "powerbi",
      code: `Bar Chart Wells:
  Y-axis   : Category
  X-axis   : [Total Revenue]
  Tooltips : [Total Profit], [Profit Margin %], [Order Count]`,
      explanation: "Even without a custom page, dragging extra measures into Tooltips adds huge value.",
    },
    commonMistakes: [
      { mistake: "Packing 5 tiny unreadable charts into a 320×240 tooltip page.", fix: "Limit custom tooltips to 1–2 crisp KPIs or 1 small chart." },
    ],
    practiceExercise: {
      prompt: "What is the fastest way to show `Order Count` when hovering over a `Revenue by Category` bar chart?",
      hint: "Look at the chart's field wells.",
      solution: "Drag `[Order Count]` into the **Tooltips** field well of that bar chart.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Tooltip Setup",
      prompt: "Which Page Information toggle turns a Power BI page into a hoverable Report Page Tooltip?",
      options: ["Allow use as tooltip = ON", "Show gridlines", "Sync slicers"],
      correctIndex: 0,
      revealExplanation: "Turning on 'Allow use as tooltip' (and setting Canvas size to Tooltip) enables it.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why are Report Page Tooltips useful?",
        options: [
          "They display rich mini-charts on hover without cluttering the main page",
          "They replace the Star Schema",
          "They export data to SQL",
        ],
        correctIndex: 0,
        explanation: "Tooltips reveal secondary context only when the user hovers.",
      },
    ],
    keyTakeaways: [
      "Drag extra measures into the Tooltips field well for instant context.",
      "Use Report Page Tooltips (1–2 mini visuals) for rich hover insights.",
    ],
  },
  {
    id: "pbi-21",
    slug: "dashboard-design-power-bi",
    subjectId: "power-bi",
    title: "Dashboard Design in Power BI",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "Great Power BI design follows the **Z-Pattern** and **Inverted Pyramid**: most important KPIs at the top, key trend/breakdown charts in the middle, and detailed tables at the bottom or on drill-through pages.",
    whyItMatters:
      "Executives judge a report's credibility in seconds. Clean typography, restrained colours, and clear titles make your work look like a custom SaaS product.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Using a Theme JSON file (Navy `#0B1F3A`, Emerald `#10B981`, Soft Grey `#F8FAFC`) so every page shares identical fonts and colours.",
    },
    visual: {
      type: "pyramid",
      title: "The Inverted Pyramid Dashboard Layout",
      caption: "Top = Summary KPIs; Middle = Trends & Drivers; Bottom = Granular Detail.",
      items: [
        { label: "Top Row: 4 KPI Cards", detail: "Revenue, Profit, Margin %, Orders (with vs-Prior-Year)", highlight: true },
        { label: "Middle: 2–3 Visuals", detail: "Monthly Trend (Line) + Top Categories (Bar)" },
        { label: "Bottom / Drill-through", detail: "Detailed Matrix or Transaction Table" },
      ],
    },
    stepByStep: [
      { stepTitle: "Write action-oriented titles", detail: "Instead of `'Sales by Month'`, write `'Monthly Revenue Grew 14% YoY'`." },
      { stepTitle: "Use 2–3 colours max", detail: "Primary Navy + Green for positive + Red/Amber only for alerts." },
    ],
    practicalExample: {
      title: "Consistent Card Styling",
      language: "powerbi",
      code: `Canvas Background : #F8FAFC (Soft Grey)
Card Background   : #FFFFFF (White) with 1px #E2E8F0 border & 12px rounded corners
Font              : Segoe UI / DIN (16pt titles, 28pt KPI values)`,
      explanation: "Rounded white cards on a soft grey canvas create effortless visual separation.",
    },
    commonMistakes: [
      { mistake: "Using 10 bright rainbow colours where colours have no meaning.", fix: "Use one neutral colour for all bars, and highlight only the top/target bar in Green or Navy." },
    ],
    practiceExercise: {
      prompt: "Where should headline KPI Cards sit on a Power BI dashboard?",
      hint: "Think about how eyes scan a page.",
      solution: "At the **top** (top-left to top-right), where users look first.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Title Upgrade",
      prompt: "Which chart title communicates an insight better to a busy executive?",
      options: [
        "Revenue by Region",
        "West Region Leads Growth (+22% YoY)",
        "Chart 1",
      ],
      correctIndex: 1,
      revealExplanation: "Descriptive insight titles tell the reader the takeaway immediately.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should you limit a dashboard to 2–3 main colours?",
        options: [
          "It reduces visual clutter and makes alerts (green/red) stand out",
          "Power BI only allows 3 colours",
          "It shrinks the CSV file",
        ],
        correctIndex: 0,
        explanation: "Restrained colour palettes create clarity and highlight true anomalies.",
      },
    ],
    keyTakeaways: [
      "Follow the Inverted Pyramid: KPIs -> Trends/Drivers -> Details.",
      "Use soft grey canvas, white rounded cards, and 2–3 purposeful colours.",
    ],
  },
  {
    id: "pbi-22",
    slug: "publishing-reports",
    subjectId: "power-bi",
    title: "Publishing & Sharing Reports",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Once your `.pbix` report is ready in Power BI Desktop, clicking **Publish** uploads it to **Power BI Service** (`app.powerbi.com`), where teammates view it in their browser and schedules keep data fresh automatically.",
    whyItMatters:
      "Never email `.pbix` files around as attachments! Publishing to a Workspace gives everyone one single source of truth.",
    realLifeExample: {
      industry: "Enterprise",
      scenario:
        "Publishing to a `'Sales Analytics'` Workspace, setting a daily 6:00 AM Scheduled Refresh, and sharing a clean Power BI App link.",
    },
    visual: {
      type: "flow",
      title: "Desktop to Cloud Publishing",
      caption: "From local `.pbix` to live web dashboard.",
      items: [
        { label: "1. Publish from Desktop", detail: "Home -> Publish -> Select Workspace" },
        { label: "2. Semantic Model + Report", detail: "Both upload to Power BI Service", highlight: true },
        { label: "3. Schedule Refresh / Share", detail: "Set daily refresh & share App link" },
      ],
    },
    stepByStep: [
      { stepTitle: "Publish to a Workspace", detail: "Avoid 'My Workspace' for team reports—use a shared team Workspace." },
      { stepTitle: "Configure Gateway (if local files)", detail: "On-premises files/SQL need a Data Gateway for cloud scheduled refresh." },
    ],
    practicalExample: {
      title: "Pre-Publish Checklist",
      language: "powerbi",
      code: `[x] All unused columns & test pages hidden/removed
[x] Slicers reset to default state before saving
[x] Refresh timestamp measure visible on header
[x] Mobile layout checked`,
      explanation: "A 60-second pre-publish check guarantees a polished stakeholder experience.",
    },
    commonMistakes: [
      { mistake: "Publishing with a specific Month filter still selected on a Slicer.", fix: "Reset slicers to your intended default before saving and publishing." },
    ],
    practiceExercise: {
      prompt: "What two items get created in Power BI Service when you publish a `.pbix` file?",
      hint: "Data + Visuals.",
      solution: "A **Semantic Model** (dataset) and a **Report**.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Sharing Best Practice",
      prompt: "What is the best way to share a finished dashboard with 50 managers?",
      options: [
        "Publish to a Workspace and share via Power BI Service / App",
        "Email the 80MB .pbix file to everyone",
        "Take screenshots and paste into Word",
      ],
      correctIndex: 0,
      revealExplanation: "Power BI Service provides live interactive filtering, security, and scheduled refresh.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why should you reset slicers before clicking Publish?",
        options: [
          "So every viewer opens the report in its clean default unfiltered state",
          "Because Power BI won't publish otherwise",
          "To delete old data",
        ],
        correctIndex: 0,
        explanation: "Power BI Service opens reports with whatever slicer state was saved when published.",
      },
    ],
    keyTakeaways: [
      "Publish from Desktop to a shared Workspace in Power BI Service.",
      "Always reset slicers and check your pre-publish checklist.",
    ],
  },
];
