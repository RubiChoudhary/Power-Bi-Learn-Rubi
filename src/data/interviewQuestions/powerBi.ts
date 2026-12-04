import { InterviewQuestion } from "@/utils/types";

export const POWER_BI_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "power-bi/introduction-to-power-bi": [
    {
      id: "iq-pbi-1-1",
      question: "How do Power BI Desktop and Power BI Service differ, and how do they work together in an end-to-end BI workflow?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Clear understanding of the authoring environment vs. the cloud distribution/governance layer, and awareness of the full Clean -> Model -> Measure -> Visualise -> Publish lifecycle.",
      sampleAnswer: "Power BI Desktop is the free Windows authoring tool where analysts connect to sources, clean and shape data in Power Query, build a Star Schema data model, write DAX measures, and design report pages. Power BI Service (app.powerbi.com) is the cloud platform where `.pbix` files are published into Workspaces. In the Service, we configure scheduled refreshes (via a Data Gateway if sources are on-premises), set Row-Level Security (RLS) role assignments, build Apps for stakeholders, and manage permissions.",
      keyPoints: [
        "Desktop = authoring (Power Query, Data Model, DAX, Report design).",
        "Service = cloud hosting, scheduled refresh, collaboration, Apps, and security.",
        "Never email raw `.pbix` files—publish to a shared Workspace as a single source of truth."
      ],
      followUpTip: "Mention Power BI Report Builder or Power BI Apps if asked how reports are packaged for large executive audiences.",
      quickCheck: {
        prompt: "Where do you configure scheduled automatic data refreshes and share Power BI Apps with stakeholders?",
        options: [
          "Power BI Desktop",
          "Power BI Service",
          "Power Query Editor",
          "Model View"
        ],
        correctIndex: 1,
        explanation: "Power BI Desktop is for authoring; Power BI Service handles cloud hosting, scheduled refreshes, and sharing."
      }
    },
    {
      id: "iq-pbi-1-2",
      question: "A stakeholder asks why we shouldn't just keep sending weekly Excel pivot reports instead of building a Power BI dashboard. How do you explain the value of Power BI?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Ability to translate technical features (VertiPaq compression, automated ETL, Star Schema, self-service filtering) into business value like time saved, accuracy, and scale.",
      sampleAnswer: "Excel is fantastic for ad-hoc grids and financial modelling, but weekly manual spreadsheets break down as data grows past a few hundred thousand rows or requires combining multiple tables. Power BI automates data prep with Power Query's Applied Steps, compresses millions of rows in memory via the VertiPaq engine, connects multiple tables cleanly in a Star Schema without fragile VLOOKUPs, and gives executives an interactive, auto-refreshed web dashboard where everyone sees the exact same numbers.",
      keyPoints: [
        "Eliminates manual weekly copy-paste errors via repeatable Power Query steps.",
        "Handles millions of rows and multi-table relationships without slow VLOOKUPs.",
        "Provides one governed, auto-refreshed source of truth in Power BI Service."
      ],
      followUpTip: "Emphasize that Excel and Power BI complement each other—analysts can even connect Excel directly to a published Power BI Semantic Model via 'Analyze in Excel'."
    },
    {
      id: "iq-pbi-1-3",
      question: "Walk me through the four core stages you follow whenever you build a new Power BI report from scratch.",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor: "Structured BI engineering discipline rather than jumping straight into dragging charts onto a canvas.",
      sampleAnswer: "I follow a 4-stage pipeline: (1) Extract & Transform in Power Query—connect to sources, fix headers/types, handle nulls, and shape clean Dimension and Fact queries; (2) Data Modelling—build a Star Schema in Model View with 1-to-Many single-direction relationships and a dedicated `Dim_Date` table; (3) Business Logic in DAX—create explicit measures like `[Total Revenue]` and `[YoY Growth %]` in a dedicated `_Measures` table; (4) Report Design & Publish—build clean, aligned pages, reset default slicers, and publish to a Workspace.",
      keyPoints: [
        "Stage 1: Power Query (clean & shape).",
        "Stage 2: Star Schema modelling (1:* relationships).",
        "Stage 3 & 4: Explicit DAX measures -> visual design -> publish."
      ],
      quickCheck: {
        prompt: "What is the recommended sequence before creating charts in Power BI?",
        options: [
          "Build charts first, then fix data types later",
          "Clean in Power Query -> Model Star Schema -> Write DAX Measures -> Visualise",
          "Write DAX measures before importing any tables",
          "Load one uncleaned flat CSV and hide broken columns"
        ],
        correctIndex: 1,
        explanation: "Cleaning data, modelling relationships, and defining measures first prevents rework and inaccurate visuals."
      }
    }
  ],

  "power-bi/power-bi-desktop-interface": [
    {
      id: "iq-pbi-2-1",
      question: "Explain the purpose of the main views on the left rail of Power BI Desktop and when you switch between them.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Practical familiarity with Power BI Desktop navigation and knowing the separation between Report, Table, Model, and DAX Query views.",
      sampleAnswer: "On the left rail, Report View is the visual canvas where we add charts, KPI cards, and slicers using the Data, Visualizations, and Filters panes. Table View lets us inspect actual rows, verify column formatting (such as currency or percentage), and set 'Sort by column' rules. Model View shows the entity-relationship diagram where we create and manage 1-to-Many relationships, set single-direction filtering, and hide foreign keys. Modern Desktop also includes DAX Query View for testing `EVALUATE` queries without creating permanent measures.",
      keyPoints: [
        "Report View: build visuals, configure formatting, and set page/visual filters.",
        "Table View: inspect loaded data, set formatting, and configure Sort by column.",
        "Model View: manage table relationships, cardinality, and field visibility."
      ],
      quickCheck: {
        prompt: "Which left-rail view in Power BI Desktop is used to create relationships between Fact and Dimension tables and hide foreign key columns?",
        options: [
          "Report View",
          "Table View",
          "Model View",
          "Power Query Editor"
        ],
        correctIndex: 2,
        explanation: "Model View displays the table diagram where relationships, cardinality, and column visibility are managed."
      }
    },
    {
      id: "iq-pbi-2-2",
      question: "A junior analyst tells you they cannot find 'Remove Duplicates' or 'Split Column' anywhere in Report View or Table View. Where should you guide them?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Distinguishing the Power BI Desktop data model interface from the separate Power Query Editor window.",
      sampleAnswer: "Those ETL transformations live in Power Query Editor, which is a separate window launched by clicking 'Transform data' on the Home ribbon in Power BI Desktop. Once inside Power Query, they can split columns, remove duplicates, and verify data types—and then click 'Close & Apply' so the cleaned tables load into the Desktop model.",
      keyPoints: [
        "Data shaping happens in Power Query Editor ('Transform data' on the Home ribbon).",
        "Report/Table/Model views work on data that has already been loaded.",
        "Always click 'Close & Apply' to commit Power Query changes to the model."
      ],
      followUpTip: "Note that the Visualizations pane has two distinct tabs: 'Build visual' (field wells) and 'Format your visual' (the paintbrush for styling).",
      quickCheck: {
        prompt: "Which Home ribbon button launches Power Query Editor from Power BI Desktop?",
        options: [
          "New Visual",
          "Transform data",
          "Manage relationships",
          "Publish"
        ],
        correctIndex: 1,
        explanation: "'Transform data' opens Power Query Editor so you can clean and shape queries before loading."
      }
    }
  ],

  "power-bi/importing-excel-csv-database-data": [
    {
      id: "iq-pbi-3-1",
      question: "Compare Import Mode and DirectQuery in Power BI. When would you choose each?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Understanding of the VertiPaq in-memory engine, query latency, DAX limitations in DirectQuery, and realistic architectural trade-offs.",
      sampleAnswer: "Import Mode loads and compresses data into Power BI's in-memory VertiPaq engine. It delivers sub-second visual interactions, supports the full DAX language and Power Query transformations, and is the best choice for roughly 90% of analytics use cases (models well under capacity memory limits, refreshed on a schedule). DirectQuery leaves data in the source database (e.g., SQL Server, Snowflake) and sends live SQL queries whenever a user clicks a visual. I only use DirectQuery when data changes in near real-time or the dataset is multi-billion-row scale that cannot fit in memory—and even then, a Composite Model with Aggregations is often better.",
      keyPoints: [
        "Import Mode: compressed in-memory (VertiPaq), fastest visuals, full DAX & Power Query support.",
        "DirectQuery: live queries sent to source on every interaction; slower and restricts some DAX/Power Query steps.",
        "Hybrid/Composite models can keep summary tables Imported and detail tables in DirectQuery."
      ],
      followUpTip: "Be ready to explain that Import Mode data freshness depends on Scheduled Refresh (up to 8/day on Pro, 48/day on Premium).",
      quickCheck: {
        prompt: "Why is Import Mode preferred over DirectQuery for most standard Power BI dashboards?",
        options: [
          "Import Mode compresses data into the VertiPaq in-memory engine for fast visuals and full DAX support",
          "DirectQuery cannot connect to SQL Server",
          "Import Mode refreshes every millisecond automatically",
          "DirectQuery does not allow relationships"
        ],
        correctIndex: 0,
        explanation: "Import Mode stores compressed data in RAM via VertiPaq, enabling fast interactivity and unrestricted DAX."
      }
    },
    {
      id: "iq-pbi-3-2",
      question: "When importing a new Excel or CSV file in Power BI's Navigator window, why is clicking 'Transform Data' strongly preferred over clicking 'Load'?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Data hygiene mindset—catching header issues, auto-typed mistakes, and junk rows before they pollute the model.",
      sampleAnswer: "Raw Excel and CSV files frequently contain report title rows at the top, trailing summary/total rows at the bottom, misdetected data types (like leading-zero ZIP codes turned into integers), or blank spacer rows. Clicking 'Transform Data' opens Power Query Editor immediately so we can remove top/bottom junk rows, promote headers, verify explicit column types, and filter out invalid records before VertiPaq loads and indexes the table.",
      keyPoints: [
        "'Load' accepts raw data and Power BI's guessed types blindly.",
        "'Transform Data' opens Power Query Editor to inspect Column Quality and fix types/headers first.",
        "Prevents broken relationships and skewed aggregations downstream."
      ]
    },
    {
      id: "iq-pbi-3-3",
      question: "Your team drops a new monthly CSV (`Sales_2026_01.csv`, `Sales_2026_02.csv`, etc.) into a shared folder every month. How do you import this without manually updating the `.pbix` file each month?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Knowledge of the Folder connector and automated file combining in Power Query.",
      sampleAnswer: "Instead of connecting to individual CSV files, I use `Get Data -> Folder`, point to the directory, filter `Extension = \".csv\"` (and optionally filename prefix like `Sales_`), and use Power Query's 'Combine Files' workflow. Power Query uses a Sample File transformation function to apply the same cleaning steps to every matching file and automatically appends them. When `Sales_2026_03.csv` arrives next month, a simple Refresh picks it up automatically.",
      keyPoints: [
        "Use the Folder connector instead of hardcoded single-file paths.",
        "Filter by file extension or naming pattern before combining to avoid hidden temp files (`~$`).",
        "Ensure all incoming CSVs share consistent column names."
      ],
      quickCheck: {
        prompt: "Which Power BI connector lets you automatically combine and refresh new monthly CSV files dropped into a directory?",
        options: [
          "Text/CSV connector",
          "Folder connector with Combine Files",
          "Enter Data",
          "PDF connector"
        ],
        correctIndex: 1,
        explanation: "The Folder connector reads all matching files in a directory and replays the combine transformation on every refresh."
      }
    }
  ],

  "power-bi/power-query-editor": [
    {
      id: "iq-pbi-4-1",
      question: "What are 'Applied Steps' in Power Query Editor, and why are they important for performance and maintainability?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Understanding that Power Query is a repeatable, ordered M-code pipeline, plus awareness of step ordering and Query Folding.",
      sampleAnswer: "Applied Steps is the ordered recipe on the right-hand pane of Power Query that records every transformation as an M expression (`let ... in`). Whenever the dataset refreshes, Power Query replays those steps from top to bottom against the source data. Step order matters: filtering rows and removing unnecessary columns early reduces memory usage and—when connected to a SQL database—preserves Query Folding so the database engine does the heavy lifting before data reaches Power BI.",
      keyPoints: [
        "Records every cleaning action as a repeatable, auditable M-language pipeline.",
        "Order matters: filter rows and drop unused columns as early as possible.",
        "Renaming complex steps documents the logic for teammates."
      ],
      followUpTip: "Mention checking 'View Native Query' (right-click a step) to verify whether a step is still folding back to a SQL source.",
      quickCheck: {
        prompt: "What happens if you delete an intermediate step in Power Query's Applied Steps pane?",
        options: [
          "Only that step is removed, and subsequent steps remain unaffected even if they reference a renamed column",
          "Subsequent steps that depend on columns changed in that step may break",
          "It permanently deletes the source Excel file",
          "It turns off Import Mode"
        ],
        correctIndex: 1,
        explanation: "Because Applied Steps run sequentially, removing an earlier step can break downstream steps that reference its output."
      }
    },
    {
      id: "iq-pbi-4-2",
      question: "How do you quickly audit a brand-new 50,000-row table inside Power Query Editor to spot hidden nulls, errors, or non-unique keys?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor: "Practical use of Power Query's View tab profiling tools and awareness of the 1,000-row default profiling limit.",
      sampleAnswer: "I go to the `View` tab in Power Query Editor and turn on **Column quality**, **Column distribution**, and **Column profile**. Column quality immediately highlights `% Valid`, `% Error`, and `% Empty` above every column. Column distribution displays `Distinct` vs `Unique` counts—which instantly tells me if a Dimension ID column has duplicates. Crucially, Power Query profiles only the top 1,000 rows by default, so for a 50,000-row table I click 'Column profiling based on top 1000 rows' in the bottom-left status bar and switch it to **Column profiling based on entire data set**.",
      keyPoints: [
        "Enable Column quality (% Valid/Error/Empty) and Column distribution (Distinct/Unique).",
        "Switch the bottom-left status bar setting from 'top 1000 rows' to 'entire data set'.",
        "Check Column profile for min/max outliers and value frequency distribution."
      ],
      quickCheck: {
        prompt: "By default, Power Query's Column Quality and Column Profile statistics are calculated over how many rows?",
        options: [
          "The entire dataset",
          "The top 100 rows",
          "The top 1,000 rows",
          "The bottom 1,000 rows"
        ],
        correctIndex: 2,
        explanation: "Power Query defaults to the top 1,000 rows for speed; you can switch the bottom-left status bar to profile the entire dataset."
      }
    },
    {
      id: "iq-pbi-4-3",
      question: "Tell me about a time a scheduled Power BI refresh failed because of a Power Query issue, and how you diagnosed and fixed it.",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor: "Real-world troubleshooting skills: reading error details, isolating the failing Applied Step, and hardening the query against upstream schema drift.",
      sampleAnswer: "In a previous report, a daily refresh failed with 'The column `Net_Sales` of the table wasn't found' after Finance renamed the column to `Net_Revenue` in an Excel export. I opened Power Query, clicked through Applied Steps from top to bottom until the error appeared at the `Changed Type` step, and updated the source reference. To prevent brittle breaks in the future, I avoided hardcoding unnecessary column names in `Table.TransformColumnTypes` early in the query and used `Select Columns` or explicit renaming right after `Promoted Headers`.",
      keyPoints: [
        "Step through Applied Steps top-to-bottom to isolate the exact failing step.",
        "Common culprits: renamed source columns, locale date parse errors, or missing gateway credentials.",
        "Harden queries by keeping only required columns early and documenting assumptions."
      ]
    }
  ],

  "power-bi/transforming-data": [
    {
      id: "iq-pbi-5-1",
      question: "You receive a budget spreadsheet with `Department` in column A and 12 monthly columns (`Jan_2026` through `Dec_2026`) across the top. Why is this problematic for Power BI, and how do you fix it?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Understanding tidy/long data for Star Schema modelling and knowing why 'Unpivot Other Columns' is safer than 'Unpivot Columns'.",
      sampleAnswer: "Wide cross-tab tables cannot connect cleanly to a `Dim_Date` table, and you'd be forced to write 12 separate DAX measures (`Jan Budget`, `Feb Budget`...). To fix it in Power Query, I select the static key column(s) (`Department`), right-click, and choose **Unpivot Other Columns** (`Table.UnpivotOtherColumns`). That turns the 12 month headers into an `Attribute` (renamed `Month_Label`) column and a `Value` (renamed `Budget_Amount`) column. Choosing 'Unpivot Other Columns' ensures that when `Jan_2027` is added next year, Power Query unpivots it automatically without breaking.",
      keyPoints: [
        "Wide date columns break Star Schema relationships with `Dim_Date`.",
        "Use `Unpivot Other Columns` on static ID columns so future period columns unpivot automatically.",
        "Rename `Attribute` and `Value`, then parse the period label into a proper Date key."
      ],
      quickCheck: {
        prompt: "Why is 'Unpivot Other Columns' preferred over selecting `Jan`–`Dec` and clicking 'Unpivot Columns'?",
        options: [
          "It automatically unpivots any new month columns added in future file refreshes",
          "It deletes null rows automatically",
          "It converts text columns into Whole Numbers",
          "It creates a Star Schema relationship automatically"
        ],
        correctIndex: 0,
        explanation: "Selecting static columns and using 'Unpivot Other Columns' dynamically handles new period columns added later."
      }
    },
    {
      id: "iq-pbi-5-2",
      question: "When should you use the 'Transform' ribbon vs. the 'Add Column' ribbon in Power Query, and when should a derived column live in Power Query vs. DAX?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Clarity on in-place vs. new-column transformations, plus Roche's Maxim (transform as far upstream as possible).",
      sampleAnswer: "In Power Query, `Transform` modifies the selected column in place (e.g., `Trim`, `Clean`, `Uppercase`), whereas `Add Column` preserves the original column and appends a new derived column (e.g., `Conditional Column` for a `Price_Tier` or extracting `Year` from `Order_Date`). More broadly, following Roche's Maxim, row-level categorizations or text splits should be created upstream in Power Query rather than as DAX Calculated Columns, because Power Query columns compress better in VertiPaq during refresh and keep the DAX layer focused on dynamic Measures.",
      keyPoints: [
        "Transform = modify existing column in place; Add Column = keep original and create new column.",
        "Use Conditional Column for clean, no-code IF/ELSE bucketing.",
        "Prefer Power Query columns over DAX Calculated Columns for static row attributes."
      ],
      quickCheck: {
        prompt: "You want to keep `Full_Address` intact while creating a new `Postal_Code` column from the last 5 characters. Which Power Query ribbon tab do you use?",
        options: [
          "Transform",
          "Add Column",
          "View",
          "Tools"
        ],
        correctIndex: 1,
        explanation: "'Add Column' preserves the original column and outputs the extracted value in a separate column."
      }
    }
  ],

  "power-bi/append-vs-merge": [
    {
      id: "iq-pbi-6-1",
      question: "What is the difference between Append Queries and Merge Queries in Power Query, and how do they map to SQL concepts?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Clear distinction between vertical stacking (`UNION ALL`) and horizontal key-based joining (`JOIN`).",
      sampleAnswer: "**Append Queries** stacks two or more tables vertically to add more rows—equivalent to SQL `UNION ALL` (it does not remove duplicates). Column names and types must match cleanly across tables, otherwise Power Query creates extra partially-null columns. **Merge Queries** joins two tables horizontally side-by-side based on one or more matching key columns—equivalent to a SQL `JOIN` (supporting Left Outer, Inner, Right Outer, Full Outer, Left Anti, and Right Anti join kinds).",
      keyPoints: [
        "Append = vertical stack (more rows, like SQL `UNION ALL`).",
        "Merge = horizontal join on a key column (more columns, like SQL `JOIN`).",
        "Always standardize column names before Appending to avoid mismatched columns."
      ],
      quickCheck: {
        prompt: "You have `Orders_2025` and `Orders_2026` with identical schemas and want one combined transactions table. Which Power Query operation should you use?",
        options: [
          "Merge Queries (Inner Join)",
          "Append Queries",
          "Unpivot Columns",
          "Group By"
        ],
        correctIndex: 1,
        explanation: "Append stacks tables with matching columns vertically to combine rows across periods."
      }
    },
    {
      id: "iq-pbi-6-2",
      question: "Suppose you have a 3-million-row `Fact_Sales` table and a 2,000-row `Dim_Product` table. Should you Merge `Dim_Product` columns into `Fact_Sales` in Power Query, or leave them separate?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Architectural judgment—knowing when NOT to flatten Dimension attributes into a Fact table.",
      sampleAnswer: "I should keep them separate and link them via a 1-to-Many relationship in Model View (Star Schema) rather than merging them into one wide flat table. Repeating text strings like `Category` and `Product_Name` across 3 million Fact rows bloats the `.pbix` file size, slows down refreshes, and breaks clean Star Schema filtering. I only use Merge in Power Query when flattening a Snowflake dimension (e.g., merging `Dim_Subcategory` into `Dim_Product`) or looking up a small surrogate key during ETL.",
      keyPoints: [
        "Avoid merging large Dimension attributes into Fact tables—keep a Star Schema.",
        "Use Merge to flatten Snowflake lookup tables (e.g., `Category` into `Dim_Product`).",
        "Left Anti Join in Merge is also great for finding orphan Fact keys missing from Dimensions."
      ],
      followUpTip: "Mention that 'Merge as New' with a Left Anti Join is a fast way to audit orphan `Product_ID`s in `Fact_Sales` that don't exist in `Dim_Product`.",
      quickCheck: {
        prompt: "Which Merge Join Kind in Power Query returns only rows from the left table that have NO match in the right table (useful for finding orphan keys)?",
        options: [
          "Left Outer",
          "Inner",
          "Left Anti",
          "Full Outer"
        ],
        correctIndex: 2,
        explanation: "Left Anti returns unmatched rows from the first table, making it ideal for auditing orphan foreign keys."
      }
    }
  ],

  "power-bi/data-types-power-query": [
    {
      id: "iq-pbi-7-1",
      question: "A CSV export from a European office has dates formatted as `DD/MM/YYYY` (e.g., `25/12/2026`), but your Power BI Desktop machine uses US locale (`MM/DD/YYYY`), causing `Error` cells. How do you fix this reliably?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Exact knowledge of 'Change Type -> Using Locale' rather than fragile text-splitting workarounds.",
      sampleAnswer: "First, I remove Power Query's auto-generated `Changed Type` step if it already produced errors. Then I click the type icon on the date column header, choose **Using Locale...**, select **Data Type: Date**, and set **Locale: English (United Kingdom)** (or the source region's `DD/MM/YYYY` locale). Power Query generates `Table.TransformColumnTypes(..., {{\"Order_Date\", type date}}, \"en-GB\")`, which parses `25/12/2026` cleanly regardless of whose PC refreshes the file later.",
      keyPoints: [
        "Use `Change Type -> Using Locale` instead of default `Change Type` for cross-region dates/decimals.",
        "Remove any faulty auto-detected `Changed Type` step first so valid dates aren't silently swapped (e.g., `04/05/2026`).",
        "Works for European comma decimals (e.g., `1.250,50` via German/French locale) too."
      ],
      quickCheck: {
        prompt: "What happens if `05/02/2026` (Feb 5 in UK format) is parsed with a US locale instead of 'Using Locale -> English (United Kingdom)'?",
        options: [
          "It throws a syntax error immediately",
          "It silently misparses as May 2, 2026 without raising an error",
          "It converts the column to Whole Number",
          "It deletes the row"
        ],
        correctIndex: 1,
        explanation: "Ambiguous dates like `05/02/2026` won't throw an error—they silently flip month and day, corrupting your time series!"
      }
    },
    {
      id: "iq-pbi-7-2",
      question: "Why should IDs and Postal Codes be typed as Text (`ABC`), and when should you choose Fixed Decimal Number (`$`) over Decimal Number (`1.2`)?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Understanding of leading-zero preservation, VertiPaq storage, and floating-point precision in financial reporting.",
      sampleAnswer: "IDs (`Customer_ID`, `Order_ID`) and Postal/ZIP codes (`02139`) should be stored as Text (`ABC`) when they can contain leading zeros or hyphens, and so users don't accidentally drag them into a chart and sum them. For numeric money columns, **Decimal Number** uses IEEE floating-point arithmetic, which can introduce tiny rounding discrepancies (e.g., `0.000000001`) across millions of financial rows. **Fixed Decimal Number** (`Currency`) stores exact 4-decimal-place precision (scaled 64-bit integer), making it faster to aggregate and exact for accounting totals.",
      keyPoints: [
        "Text (`ABC`) preserves leading zeros in ZIP codes/SKUs and prevents accidental `SUM()`.",
        "Fixed Decimal Number (`$`) guarantees exact 4-decimal precision for financial/currency values.",
        "Never leave columns as untyped `Any` (`ABC 123`)—assign explicit types before closing Power Query."
      ],
      quickCheck: {
        prompt: "Which Power Query data type avoids floating-point rounding drift for financial currency amounts?",
        options: [
          "Decimal Number (1.2)",
          "Whole Number (123)",
          "Fixed Decimal Number ($)",
          "Text (ABC)"
        ],
        correctIndex: 2,
        explanation: "Fixed Decimal Number uses exact 4-decimal scaled integer precision, preventing floating-point rounding drift."
      }
    }
  ],

  "power-bi/removing-duplicates-power-query": [
    {
      id: "iq-pbi-8-1",
      question: "You ran 'Remove Duplicates' on a `Dim_Customer` table in Power Query, yet Model View still forces a Many-to-Many (`*:*`) relationship with `Fact_Sales`. What two Power Query quirks commonly cause this?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Deep knowledge of Power Query (M) case sensitivity vs. DAX/VertiPaq case insensitivity, plus trailing whitespace and nulls.",
      sampleAnswer: "Power Query (M) is **case-sensitive**, whereas the Power BI VertiPaq data model is **case-insensitive**! So Power Query treats `'cust-101'` and `'CUST-101'` as two distinct rows and keeps both—but when loaded into Model View, VertiPaq sees them as duplicates and blocks a `1:*` relationship. Trailing spaces (`'C101 '` vs `'C101'`) or non-printable characters cause the same mismatch. The fix is to apply **Transform -> Format -> Trim, Clean, and Uppercase** on the key column *before* running `Remove Duplicates` (and filter out `null` keys).",
      keyPoints: [
        "Power Query is case-sensitive; the Power BI Data Model (VertiPaq) is case-insensitive.",
        "Always Trim, Clean, and standardize case (Upper/Lower) BEFORE clicking Remove Duplicates.",
        "Also filter out `null`/blank keys on the '1' side if unexpected blanks exist."
      ],
      followUpTip: "This Power Query vs. VertiPaq case-sensitivity mismatch is a classic senior BI interview question!",
      quickCheck: {
        prompt: "Why can `'sku-01'` and `'SKU-01'` pass `Remove Duplicates` in Power Query yet fail a 1-to-Many relationship in Model View?",
        options: [
          "Power Query is case-sensitive while the Power BI Data Model (VertiPaq) is case-insensitive",
          "Model View only accepts integer keys",
          "Remove Duplicates only checks the first 100 rows",
          "Power Query automatically deletes lowercase rows"
        ],
        correctIndex: 0,
        explanation: "M treats `'sku-01'` and `'SKU-01'` as distinct, while VertiPaq collapses them as duplicates."
      }
    },
    {
      id: "iq-pbi-8-2",
      question: "A `Customers` export has multiple rows per `Customer_ID` because each address update created a new row with an `Updated_At` timestamp. How do you deduplicate in Power Query while guaranteeing you keep the latest row?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Awareness of Power Query lazy evaluation (`Table.Sort` optimization) and `Table.Buffer` (or `Table.Group` with `Table.Max`) for deterministic deduplication.",
      sampleAnswer: "If you simply sort `Updated_At` descending and click `Remove Duplicates`, Power Query's streaming optimizer can sometimes ignore the sort order during `Table.Distinct`! To guarantee the newest row is kept, either: (1) Sort `Updated_At` descending, wrap the sorted table in `Table.Buffer(...)` (or add an Index column right after sorting), and then apply `Remove Duplicates` on `Customer_ID`; or (2) Use **Group By** on `Customer_ID` with `All Rows` and extract the row with the maximum `Updated_At` (`Table.Max`).",
      keyPoints: [
        "Sorting alone before `Remove Duplicates` isn't guaranteed deterministic without buffering or indexing.",
        "Use `Table.Buffer(SortedTable)` before `Table.Distinct`—or use `Group By` + `Table.Max`.",
        "Never run `Remove Duplicates` on a Fact table's foreign key—only deduplicate Dimension primary keys or true Fact primary keys."
      ],
      quickCheck: {
        prompt: "Why do analysts add `Table.Buffer` (or an Index column) after sorting descending and before `Remove Duplicates`?",
        options: [
          "To force Power Query to preserve the sort order in memory so the newest record is kept",
          "To export the table to CSV",
          "To enable DirectQuery mode",
          "To convert dates to text"
        ],
        correctIndex: 0,
        explanation: "Without buffering or materializing the sort order, Power Query's streaming engine may not honor the sort during `Table.Distinct`."
      }
    }
  ],

  "power-bi/handling-null-values-power-query": [
    {
      id: "iq-pbi-9-1",
      question: "Users complain that `(Blank)` appears in a Power BI Slicer and bar chart. What are the two root causes, and how do you fix each?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Knowing BOTH Power Query `null` values AND referential integrity mismatches (orphan foreign keys in Fact tables) that generate virtual `(Blank)` rows.",
      sampleAnswer: "There are two distinct causes of `(Blank)` in Power BI visuals: (1) Actual `null` or empty strings inside a Dimension attribute column—fixed in Power Query via `Replace Values` (replacing `null` and `\"\"` with `\"Unknown\"` or `\"Uncategorised\"`). (2) Broken referential integrity—a `Product_ID` exists in `Fact_Sales` that is missing from `Dim_Product`. Power BI automatically creates a hidden virtual blank row in `Dim_Product` to account for those Fact rows. That is fixed by auditing unmatched keys with a Left Anti Merge and adding the missing keys (or an `'Unknown'` surrogate row) to the Dimension.",
      keyPoints: [
        "Cause 1: `null` or empty strings in Dimension columns -> replace in Power Query.",
        "Cause 2: Orphan foreign keys in the Fact table missing from the Dimension table -> fix referential integrity.",
        "Always check empty strings (`\"\"`) as well as italic `null` in Power Query."
      ],
      followUpTip: "Mentioning orphan Fact keys (referential integrity) as a cause of `(Blank)` in Dimension slicers immediately signals real-world Power BI experience.",
      quickCheck: {
        prompt: "Your `Dim_Product` table has zero `null` values, yet a `Dim_Product[Category]` bar chart still shows `(Blank)`. What is the most likely cause?",
        options: [
          "Orphan `Product_ID`s exist in `Fact_Sales` that have no matching row in `Dim_Product`",
          "The visual needs a Pie Chart instead",
          "Fixed Decimal data type was used",
          "Sync Slicers is turned off"
        ],
        correctIndex: 0,
        explanation: "When Fact rows reference a key missing from the Dimension table, Power BI generates a virtual `(Blank)` row to preserve Fact totals."
      }
    },
    {
      id: "iq-pbi-9-2",
      question: "When should you replace `null` with `0` vs. keeping `null` vs. using Fill Down in Power Query?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor: "Analytical judgment about how `0` vs `null` affects `AVERAGE()`, `MIN()`, and grouped Excel exports.",
      sampleAnswer: "Use **Fill Down** (`Transform -> Fill -> Down`) when importing grouped Excel reports where a header like `Region` or `Department` only appears on the first row of each section and cells below are `null`. Replace `null` with `0` ONLY when `null` truly means zero activity (such as `Discount_Amount = 0`). Keep `null` as `null` for missing measurements like `Customer_Rating` or `Unit_Price`, because replacing missing ratings with `0` artificially drags down `AVERAGE()` and `MIN()`.",
      keyPoints: [
        "Fill Down: fixes grouped/merged-cell Excel exports where labels only appear on row 1 of each block.",
        "Replace `null` with `0`: only when missing literally means zero.",
        "Keep `null` on ratings/prices/metrics so `AVERAGE()` ignores missing values properly."
      ],
      quickCheck: {
        prompt: "You import an Excel report where `Region` is listed only on the first row of each block with `null` cells underneath. Which Power Query tool fixes this?",
        options: [
          "Replace Values (`null` -> `0`)",
          "Transform -> Fill -> Down",
          "Remove Blank Rows",
          "Pivot Column"
        ],
        correctIndex: 1,
        explanation: "Fill Down copies the last non-null value downward into consecutive `null` cells."
      }
    }
  ],

  "power-bi/relationships": [
    {
      id: "iq-pbi-10-1",
      question: "Why does Power BI recommend Single-direction cross-filtering over Bi-directional ('Both') filtering on relationships?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Understanding of filter propagation (`1 -> *`), model ambiguity (circular paths), and query performance penalties of bi-directional filtering.",
      sampleAnswer: "In a Star Schema, filters naturally flow from the `'1'` side (Dimension) down the arrow to the `'*'` side (Fact). Enabling Bi-directional ('Both') filtering everywhere forces filters to travel upward from Fact to Dimension and across to other tables, which can create ambiguous filter paths (forcing Power BI to deactivate relationships or return unexpected totals) and degrades DAX query performance. Instead, keep relationships **Single** direction, and if a specific visual or measure genuinely needs cross-filtering between two dimensions through a fact table, use `CROSSFILTER(..., BOTH)` inside a targeted `CALCULATE` measure.",
      keyPoints: [
        "Single direction (`Dim 1 -> * Fact`) is fast, deterministic, and prevents ambiguous paths.",
        "Avoid turning on 'Both' across the model; it hurts performance and creates circular ambiguity.",
        "Use `CALCULATE(..., CROSSFILTER(col1, col2, BOTH))` in DAX for isolated needs."
      ],
      followUpTip: "Mention that 'Sync Slicers' or placing a measure visual filter (`[Total Sales] > 0`) often solves 'slicer shows items with no sales' without needing bi-directional filtering!",
      quickCheck: {
        prompt: "In a Single-direction `Dim_Product (1) -> (*) Fact_Sales` relationship, what happens when you filter `Fact_Sales[Store_ID]`?",
        options: [
          "`Dim_Product` automatically filters down to only products sold in that store",
          "Filters flow from `Dim_Product` to `Fact_Sales`, so `Dim_Product` itself is NOT filtered",
          "Power BI deletes unmatched rows in `Dim_Product`",
          "The relationship becomes inactive"
        ],
        correctIndex: 1,
        explanation: "In a Single-direction relationship, filters travel only in the direction of the arrow (`1 -> *`)."
      }
    },
    {
      id: "iq-pbi-10-2",
      question: "Your `Fact_Orders` table has both `Order_Date` and `Ship_Date`. How do you model this with a single `Dim_Date` table?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Knowledge of Active vs. Inactive relationships (solid vs. dashed lines) and `USERELATIONSHIP` in DAX.",
      sampleAnswer: "Power BI allows only **one active** relationship path between two tables. I create an **active** `1:*` relationship from `Dim_Date[Date]` to `Fact_Orders[Order_Date]` (solid line), and a second **inactive** `1:*` relationship from `Dim_Date[Date]` to `Fact_Orders[Ship_Date]` (dashed line). All standard measures aggregate by Order Date automatically, and for shipping metrics I write a DAX measure using `USERELATIONSHIP`: `Shipped Revenue = CALCULATE([Total Revenue], USERELATIONSHIP(Dim_Date[Date], Fact_Orders[Ship_Date]))`.",
      keyPoints: [
        "Only one relationship between two tables can be active at a time (solid line).",
        "Create inactive relationships (dashed lines) for secondary date columns like `Ship_Date`.",
        "Activate them per measure using `CALCULATE(..., USERELATIONSHIP(...))`."
      ],
      quickCheck: {
        prompt: "Which DAX function temporarily activates a dashed (inactive) relationship inside a `CALCULATE` measure?",
        options: [
          "RELATED",
          "USERELATIONSHIP",
          "ALLEXCEPT",
          "SUMX"
        ],
        correctIndex: 1,
        explanation: "`USERELATIONSHIP(col1, col2)` activates an inactive relationship for the duration of that `CALCULATE` evaluation."
      }
    }
  ],

  "power-bi/cardinality": [
    {
      id: "iq-pbi-11-1",
      question: "What are the relationship cardinalities in Power BI, and why should you treat an unexpected Many-to-Many (`*:*`) relationship as a red flag?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor: "Fluency in `1:*`, `1:1`, and `*:*`, and knowing how to resolve accidental `*:*` via deduplication or bridge tables.",
      sampleAnswer: "Power BI supports One-to-Many (`1:*` / `*:1`), One-to-One (`1:1`), and Many-to-Many (`*:*`). A healthy Star Schema uses **`1:*`** from every Dimension (`1`) to Fact (`*`). When Power BI defaults to `*:*`, it usually warns that your Dimension table has duplicate keys or blank rows—which can cause double-counting or ambiguous filter propagation. If it's truly a many-to-many business scenario (like a Salesperson sharing multiple Regions, or Customers with multiple Tags), the best practice is to insert a unique **Dimension / Bridge table** between them so both sides connect via clean `1:*` relationships.",
      keyPoints: [
        "`1:*` (Dimension to Fact) is the gold standard in Power BI.",
        "Accidental `*:*` usually means duplicate keys or nulls on the lookup side.",
        "True many-to-many scenarios are cleanly solved with a Bridge table (`Dim 1 -> * Bridge * <- 1 Fact`)."
      ],
      quickCheck: {
        prompt: "You link `Dim_Customer[Customer_ID]` to `Fact_Sales[Customer_ID]`, and Power BI proposes Many-to-Many (`*:*`) cardinality. What is the first thing to inspect?",
        options: [
          "Whether `Dim_Customer[Customer_ID]` contains duplicate or null values",
          "Whether `Fact_Sales` has more than 10,000 rows",
          "Whether Report View has too many slicers",
          "Whether `Fact_Sales[Amount]` is a Decimal"
        ],
        correctIndex: 0,
        explanation: "The `'1'` side of a `1:*` relationship requires 100% unique, non-blank keys in `Dim_Customer`."
      }
    },
    {
      id: "iq-pbi-11-2",
      question: "You have two tables with a One-to-One (`1:1`) relationship, such as `Employees` and `Employee_Payroll_Details`. What is the recommended modelling approach?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Knowing that unnecessary `1:1` tables should usually be merged into one Dimension unless separated for security (RLS/OLS).",
      sampleAnswer: "In most cases, a `1:1` relationship between two descriptive tables should be **merged into a single unified Dimension table** in Power Query, because it simplifies the model, reduces relationship overhead, and makes fields easier for report builders to find. The main exception is security or refresh cadence—for example, keeping sensitive salary columns in a separate table restricted via Object-Level Security (OLS) or separate workspace permissions.",
      keyPoints: [
        "Merge `1:1` tables into one Dimension table in Power Query to simplify the Star Schema.",
        "Exception: keep separate when sensitive fields need different security (OLS) or refresh schedules."
      ]
    }
  ],

  "power-bi/star-schema": [
    {
      id: "iq-pbi-12-1",
      question: "Why does Microsoft strongly recommend a Star Schema over a single wide flat table or a multi-level Snowflake schema in Power BI?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor: "Understanding VertiPaq dictionary/RLE compression, DAX simplicity, and conformed dimensions across multiple Fact tables.",
      sampleAnswer: "A **Star Schema** places narrow numeric **Fact tables** at the center surrounded by descriptive **Dimension tables** (`1:*`). Compared to a giant flat table, Star Schema avoids repeating long text attributes across millions of rows, which dramatically improves VertiPaq compression and cuts RAM/file size. It also prevents subtle DAX bugs (like `ALL()` or `COUNTROWS()` behaving unexpectedly when dimensions and facts are mixed). Compared to a deeply normalized Snowflake schema (`Product -> Subcategory -> Category`), flattening related lookup levels into a single `Dim_Product` eliminates extra relationship hops, speeds up queries, and keeps the model intuitive.",
      keyPoints: [
        "Smaller `.pbix` size and faster VertiPaq compression than a wide flat table.",
        "Eliminates extra join hops compared to Snowflake schemas.",
        "Simplifies DAX (`ALL(Dim_Product)` works cleanly without affecting other dimensions)."
      ],
      quickCheck: {
        prompt: "What happens if you flatten `Dim_Product` (`Category`, `Subcategory`) into a single `Dim_Product` table instead of keeping 3 chained Snowflake tables?",
        options: [
          "Relationships break in Model View",
          "You get a cleaner Star Schema with fewer relationship hops and faster queries",
          "DAX Time Intelligence stops working",
          "You can no longer use Slicers"
        ],
        correctIndex: 1,
        explanation: "Denormalizing Dimension hierarchies (Category + Subcategory) into one `Dim_Product` table creates a true Star Schema."
      }
    },
    {
      id: "iq-pbi-12-2",
      question: "You need to compare `Fact_Sales` (daily grain) against `Fact_Monthly_Budget` (monthly grain by Category). How do you model both in Power BI without creating a Many-to-Many link between the two Fact tables?",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor: "Conformed Dimensions pattern and handling mixed-granularity Fact tables cleanly.",
      sampleAnswer: "Never link two Fact tables directly. Instead, connect **both** `Fact_Sales` and `Fact_Monthly_Budget` to shared (**conformed**) Dimension tables: `Dim_Date` and `Dim_Product_Category` (or link `Fact_Monthly_Budget` to the 1st of each month in `Dim_Date`). Then both Fact tables sit at the bottom of the Star Schema and receive filters cleanly from `Dim_Date` and `Dim_Category`. For `Fact_Monthly_Budget`, I also guard DAX measures with `ISFILTERED(Dim_Date[Date])` or show Budget only at the Month/Quarter/Year level so daily visuals don't misrepresent a monthly target.",
      keyPoints: [
        "Never link Fact-to-Fact directly; connect both to shared conformed Dimensions (`Dim_Date`, `Dim_Category`).",
        "Map monthly budgets to the first day of the month (e.g., `2026-03-01`) to join `Dim_Date[Date]` via `1:*`.",
        "Guard budget measures against daily grain slicing if budget is only defined monthly."
      ],
      followUpTip: "Using conformed Dimensions for Sales vs. Budget is one of the highest-signal modelling patterns in BI interviews.",
      quickCheck: {
        prompt: "How should `Fact_Sales` and `Fact_Targets` be connected in a Power BI data model?",
        options: [
          "Directly to each other with a Many-to-Many relationship",
          "Through shared conformed Dimension tables like `Dim_Date` and `Dim_Category`",
          "By Appending `Fact_Targets` rows directly into `Fact_Sales`",
          "Using Bookmarks"
        ],
        correctIndex: 1,
        explanation: "Conformed Dimension tables sit at the `1` side and filter both Fact tables simultaneously without Fact-to-Fact links."
      }
    }
  ],

  "power-bi/fact-and-dimension-tables": [
    {
      id: "iq-pbi-13-1",
      question: "How do you decide whether a column belongs in a Fact table or a Dimension table, and what best practices do you apply to Fact table columns?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Clear separation of measurable events/metrics (Facts) vs. descriptive context (Dimensions), plus model hygiene like hiding foreign keys.",
      sampleAnswer: "**Fact tables** store business events or transactions at a consistent grain (one row per order line, invoice, or click). They are tall and narrow, containing mostly numeric measures (`Quantity`, `Net_Revenue`, `Discount`) and foreign keys (`Date_Key`, `Product_ID`, `Customer_ID`). **Dimension tables** describe the 'Who, What, Where, When' (`Dim_Customer`, `Dim_Product`, `Dim_Store`, `Dim_Date`), holding unique primary keys and descriptive text attributes used on Slicers and Chart Axes. Best practice: **hide all foreign keys** in Fact tables (and even numeric base columns once wrapped in explicit DAX measures) so report builders always slice from Dimensions.",
      keyPoints: [
        "Facts = measurable events/numbers (`SUM`, `COUNTROWS`); Dimensions = descriptive attributes (Slicers & Axes).",
        "Hide Fact foreign keys (`Fact_Sales[Product_ID]`) in Model View to guide users to `Dim_Product`.",
        "Avoid high-cardinality unused columns (like raw transaction GUIDs or long notes) in Fact tables to save RAM."
      ],
      quickCheck: {
        prompt: "In a well-built Power BI model, why should you right-click `Fact_Sales[Product_ID]` and select 'Hide in report view'?",
        options: [
          "It deletes the relationship with `Dim_Product`",
          "It forces report builders to slice and group using `Dim_Product` instead of the Fact foreign key",
          "It reduces the row count of `Fact_Sales`",
          "It converts `Product_ID` into a Measure"
        ],
        correctIndex: 1,
        explanation: "Hiding Fact foreign keys prevents builders from accidentally slicing on Fact columns instead of Dimension attributes."
      }
    },
    {
      id: "iq-pbi-13-2",
      question: "A report builder asks why dragging `Fact_Sales[Customer_ID]` onto a bar chart shows different counts or misses customers compared to `Dim_Customer[Customer_Name]`. How do you explain this?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Understanding of Dimension completeness vs. Fact-only occurrences, and filter direction.",
      sampleAnswer: "`Fact_Sales[Customer_ID]` only contains customers who made transactions in the current filter context, whereas `Dim_Customer` is the master list of all registered customers (including prospects or customers with zero orders in a given period). Additionally, because filters flow `Dim_Customer -> Fact_Sales`, slicing on `Fact_Sales` does not filter `Dim_Customer`. Always place descriptive fields from `Dim_Customer` on axes and slicers, and use explicit measures like `[Total Revenue]` or `DISTINCTCOUNT(Fact_Sales[Customer_ID])` to measure activity.",
      keyPoints: [
        "`Dim_Customer` represents the full master entity list; `Fact_Sales` represents only transacted events.",
        "Axes and slicers belong on Dimensions; aggregations belong in Measures over Facts."
      ]
    }
  ],

  "power-bi/date-tables": [
    {
      id: "iq-pbi-14-1",
      question: "Why should you disable Power BI's built-in 'Auto Date/Time' and build a dedicated `Dim_Date` table instead?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Awareness of hidden local date table bloat, multi-fact alignment, fiscal calendars, and Time Intelligence requirements.",
      sampleAnswer: "Power BI's Auto Date/Time creates a hidden background calendar table for *every* date column in your model (e.g., `Order_Date`, `Ship_Date`, `Birth_Date`, `Created_At`), bloating file size and only supporting standard Jan–Dec calendars. A dedicated `Dim_Date` table gives you one shared calendar across multiple Fact tables (`Sales` + `Budget`), supports fiscal years, holidays, and week numbers, and satisfies DAX Time Intelligence requirements (`TOTALYTD`, `SAMEPERIODLASTYEAR`) once marked as a Date Table.",
      keyPoints: [
        "Auto Date/Time creates hidden bloated tables for every date column and cannot span multiple Fact tables.",
        "A dedicated `Dim_Date` must have continuous daily dates with zero gaps and zero duplicates.",
        "Always use `Table tools -> Mark as date table` and disable Auto Date/Time in Options."
      ],
      quickCheck: {
        prompt: "What are the strict requirements for a `Dim_Date` table to support DAX Time Intelligence functions reliably?",
        options: [
          "Only dates that appear in `Fact_Sales` should be included",
          "It must contain every calendar day continuously without gaps or duplicates and be marked as a Date Table",
          "Dates must be stored as Text (`\"Jan 2026\"`)",
          "It must connect to `Fact_Sales` with Many-to-Many cardinality"
        ],
        correctIndex: 1,
        explanation: "Time Intelligence functions require a contiguous, gap-free daily Date column with unique values."
      }
    },
    {
      id: "iq-pbi-14-2",
      question: "Your line chart X-axis shows months sorted alphabetically (`April, August, December, February...`). How do you fix this in Power BI, and what subtle error can happen when setting it up?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Knowing 'Sort by column' AND the 1-to-1 cardinality rule between `Month_Name` and `Month_Number` (or `YearMonth`).",
      sampleAnswer: "In Table View or Report View, select the `Month_Name` column, go to `Column tools -> Sort by column`, and choose `Month_Num` (1–12). A common pitfall happens when sorting a column like `Month_Year` (`\"Jan 2025\"`, `\"Jan 2026\"`) by `Month_Num` (1–12): Power BI throws an error because one `Month_Num` (`1`) maps to multiple `Month_Year` text values! Each text label must map 1-to-1 to a single sort value—so `\"Jan 2025\"` must be sorted by an integer `YearMonthSort` like `202501`.",
      keyPoints: [
        "Use `Column tools -> Sort by column` to sort `Month_Name` by `Month_Num`.",
        "Each displayed value must map to exactly one sort key (e.g., `\"Jan 2026\"` -> `202601`).",
        "Also hide the numeric sort helper column if users shouldn't drag it onto visuals."
      ],
      quickCheck: {
        prompt: "If you want to sort `'Jan 2025'`, `'Feb 2025'`, and `'Jan 2026'` chronologically using 'Sort by column', which sort column works without an error?",
        options: [
          "`Month_Num` (1 to 12)",
          "`YearMonth_Key` (e.g., `202501`, `202502`, `202601`)",
          "`Day_of_Week` (1 to 7)",
          "`Quarter` (`\"Q1\"` to `\"Q4\"`)"
        ],
        correctIndex: 1,
        explanation: "`Sort by column` requires a 1-to-1 mapping—`202501` and `202601` uniquely distinguish Jan 2025 from Jan 2026."
      }
    },
    {
      id: "iq-pbi-14-3",
      question: "Should you build `Dim_Date` in Power Query (M) or DAX (`CALENDAR` / `CALENDARAUTO`), and what is the risk of `CALENDARAUTO()`?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Practical awareness of `CALENDARAUTO()` scanning unwanted date columns (like customer `BirthDate` from 1945).",
      sampleAnswer: "Both work well, though Power Query or a centralized Data Warehouse `Dim_Date` table is often preferred in enterprise teams so fiscal holidays and business flags are reusable across reports. If building in DAX, I prefer `CALENDAR(DATE(2023,1,1), DATE(2026,12,31))` (or `MIN`/`MAX` of `Fact_Sales[Order_Date]` wrapped to full years) over `CALENDARAUTO()`. Why? Because `CALENDARAUTO()` scans *every* date column in the model—if `Dim_Customer` has a `Birth_Date` from 1948 or a placeholder `9999-12-31`, `CALENDARAUTO()` generates an enormous 8,000-year calendar table!",
      keyPoints: [
        "`CALENDARAUTO()` scans every date column in the model (including birthdates or `9999` sentinel dates).",
        "Explicit `CALENDAR(StartDate, EndDate)` keeps the date range bounded and predictable.",
        "Ensure full Jan 1 – Dec 31 boundaries (or fiscal boundaries) for every year covered."
      ]
    }
  ],

  "power-bi/report-view": [
    {
      id: "iq-pbi-15-1",
      question: "How do you structure and format a Power BI report page in Report View so it feels clean, aligned, and fast to load?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Visual hierarchy, alignment tooling, and awareness that too many visuals per page hurt both UX and query performance.",
      sampleAnswer: "I limit each page to roughly 3–6 focused visuals plus a top row of 3–4 KPI cards, because every visual sends a separate DAX query on load/slicer click. Visually, I use a soft light-grey canvas (`#F8FAFC`) with crisp white cards (`#FFFFFF`), 1px subtle borders, and rounded corners. To eliminate sloppy spacing, I turn on Gridlines/Snap to Grid in the `View` tab and use `Format -> Align -> Align Top` and `Distribute Horizontally`. I also group related header elements and verify Mobile Layout before publishing.",
      keyPoints: [
        "Keep 3–6 visuals per page—fewer visuals mean faster DAX query rendering and clearer storytelling.",
        "Use `Format -> Align -> Distribute Horizontally/Vertically` for pixel-perfect card spacing.",
        "Soft grey canvas + white rounded cards creates effortless modern hierarchy."
      ],
      quickCheck: {
        prompt: "Besides visual clutter, what is a major technical reason NOT to place 20 separate visuals on a single Power BI report page?",
        options: [
          "Power BI restricts pages to 10 visuals maximum",
          "Each visual fires its own DAX query, slowing down page load and slicer responsiveness",
          "Slicers stop working after 12 visuals",
          "Publish fails automatically"
        ],
        correctIndex: 1,
        explanation: "Every visual on the active page executes a DAX query when the page opens or filters change."
      }
    },
    {
      id: "iq-pbi-15-2",
      question: "How do you ensure a consistent colour palette, font family, and card styling across a 6-page Power BI report without formatting every visual manually?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Knowledge of Power BI JSON Themes (`View -> Themes`), Format Painter, and styling defaults.",
      sampleAnswer: "I configure and import a custom **JSON Theme file** via `View -> Themes -> Browse for themes` (or Customize current theme). A Theme JSON defines the brand colour palette, primary/secondary fonts, default card backgrounds, border radii, and axis settings globally across all pages. For one-off adjustments on a specific visual, I style one card cleanly and use the **Format Painter** on the Home ribbon to copy its styling to sibling visuals.",
      keyPoints: [
        "Use a Power BI JSON Theme (`View -> Themes`) to enforce brand colours, fonts, and card defaults globally.",
        "Use Format Painter for quick one-off styling copies across similar visuals."
      ],
      quickCheck: {
        prompt: "Which feature lets you apply brand colours, fonts, and default visual backgrounds across all pages of a report at once?",
        options: [
          "Selection Pane",
          "Power BI Report Themes (JSON)",
          "Sync Slicers",
          "Drill-through"
        ],
        correctIndex: 1,
        explanation: "Report Themes (`View -> Themes`) standardize colours, typography, and visual properties across the entire `.pbix`."
      }
    }
  ],

  "power-bi/visualisations": [
    {
      id: "iq-pbi-16-1",
      question: "When should you choose a Clustered Horizontal Bar Chart vs. a Line Chart vs. a Matrix vs. a Pie/Donut Chart in Power BI?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Strong visual encoding judgment—matching chart type to the analytical task.",
      sampleAnswer: "I match the visual to the question: **Line / Area charts** for continuous trends over time (Monthly Revenue); **Clustered Horizontal Bar charts** for comparing categorical rankings, especially when product or region names are long and need horizontal reading room; **Matrix** for multi-dimensional PivotTable grids with expandable hierarchies and conditional formatting bars/icons; and **Pie/Donut charts** strictly for 2–4 high-level part-to-whole shares (e.g., `New vs Returning`), switching to a Horizontal Bar chart whenever there are 5+ categories.",
      keyPoints: [
        "Line Chart = trends over continuous time.",
        "Horizontal Bar Chart = ranking & comparing categories (reads long labels cleanly).",
        "Matrix = expandable cross-tab grid with conditional formatting; limit Donuts to <= 4 slices."
      ],
      quickCheck: {
        prompt: "You need to display revenue across 14 product subcategories with long names. Which visual is most readable?",
        options: [
          "Pie Chart",
          "Horizontal Clustered Bar Chart",
          "Gauge Visual",
          "Stacked Area Chart"
        ],
        correctIndex: 1,
        explanation: "Horizontal bar charts give long category labels plenty of horizontal space and make length comparisons easy."
      }
    },
    {
      id: "iq-pbi-16-2",
      question: "A stakeholder wants a bar chart showing only the Top 5 Customers by Revenue, without changing the underlying model or writing complex DAX. How do you configure this?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Using the built-in Top N visual filter in the Filters pane.",
      sampleAnswer: "Select the bar chart, expand `Customer_Name` in the **Filters on this visual** section of the Filters pane, change **Filter type** to **Top N**, set **Show items: Top 5**, and drag the `[Total Revenue]` measure into the **By value** box, then click **Apply filter**. Because it evaluates `[Total Revenue]` dynamically in the current Filter Context, clicking a Year or Region slicer updates the Top 5 customers automatically.",
      keyPoints: [
        "Use `Filters pane -> Filter type: Top N -> By value: [Measure]`.",
        "It reacts dynamically to page slicers without needing `RANKX`."
      ],
      followUpTip: "Note that if you also want an `'Others'` bucket alongside the Top 5, that requires a DAX pattern with a disconnected pseudo-dimension table.",
      quickCheck: {
        prompt: "Which Filters pane option restricts a single bar chart to show only the 5 highest-performing products dynamically?",
        options: [
          "Basic filtering",
          "Top N filter (`By value: [Total Revenue]`)",
          "Sync Slicers",
          "Drill-down"
        ],
        correctIndex: 1,
        explanation: "Top N filtering in the visual's Filters pane ranks items dynamically by any chosen measure."
      }
    }
  ],

  "power-bi/slicers-and-filters": [
    {
      id: "iq-pbi-17-1",
      question: "What is the difference between a Slicer on the canvas and the Filters pane, and how do you decide where a filter belongs?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "UX clarity between end-user self-service controls (Slicers) vs. analyst-enforced scope rules (Filters pane).",
      sampleAnswer: "**Slicers** are visible interactive controls on the canvas meant for the attributes executives actively explore—such as `Year`, `Region`, or `Category` (kept compact as Dropdowns or Tiles). The **Filters pane** supports three hidden/collapsible scopes: *Filters on this visual* (e.g., Top 5), *Filters on this page*, and *Filters on all pages*. I place permanent business exclusions—like `Order_Status <> \"Cancelled\"` or `Is_Test_Account = FALSE`—in *Filters on all pages*, lock and hide them so users cannot accidentally break report numbers.",
      keyPoints: [
        "Slicers = user-facing exploration controls (Date, Region, Category).",
        "Filters pane = Visual, Page, or All-Pages rules; lock/hide permanent exclusions.",
        "Use Dropdown slicers or a collapsible slicer drawer to save canvas space."
      ],
      quickCheck: {
        prompt: "Where should you place `Order_Status <> 'Test'` so end-users cannot accidentally toggle it off while exploring the report?",
        options: [
          "As a prominent Tile Slicer on Page 1",
          "In 'Filters on all pages' in the Filters pane, locked and hidden",
          "In the report title",
          "In a Bookmark"
        ],
        correctIndex: 1,
        explanation: "Locking and hiding global exclusions in 'Filters on all pages' protects metric integrity."
      }
    },
    {
      id: "iq-pbi-17-2",
      question: "On Page 1 you have a KPI card showing 'Company Total Revenue' that should NOT change when the user clicks a `Region` slicer on the same page, while all other charts should filter. Also, you want a `Year` slicer to carry over to Page 2. How do you configure both?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Mastery of 'Edit Interactions' and 'Sync Slicers'.",
      sampleAnswer: "To stop the `Region` slicer from filtering that benchmark KPI card, I select the `Region` slicer, go to **Format -> Edit Interactions**, and click the **None** (circle with slash) icon on the top-right corner of the Company Total card—then toggle Edit Interactions off. To make the `Year` slicer carry across pages, I open **View -> Sync slicers**, select the `Year` slicer, and check the **Sync** column (and optionally **Visible** if I want the slicer displayed there too) for Page 2.",
      keyPoints: [
        "Use `Format -> Edit Interactions -> None` to decouple specific visuals from a slicer.",
        "Use `View -> Sync slicers` to synchronize slicer selections across multiple pages.",
        "You can sync a slicer to a page without making it visible on that page."
      ],
      quickCheck: {
        prompt: "Which Power BI feature stops a specific chart or KPI card from responding to a slicer on the same page?",
        options: [
          "Sync Slicers",
          "Edit Interactions (set to None)",
          "Drill-through",
          "Selection Pane"
        ],
        correctIndex: 1,
        explanation: "'Edit Interactions' lets you configure Filter, Highlight, or None between any two visuals on a page."
      }
    }
  ],

  "power-bi/drill-through": [
    {
      id: "iq-pbi-18-1",
      question: "How does Drill-through work in Power BI, and what best practices make the user experience seamless?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Understanding the Drill-through field well, automatic Back button, hiding the detail tab, and dynamic `SELECTEDVALUE` headers.",
      sampleAnswer: "Drill-through lets users right-click a data point (like `'Laptops'` or `'Customer #402'`) on a summary page and jump to a dedicated detail page pre-filtered to that item. To build it, create a detail page and drag the key field (e.g., `Dim_Product[Category]`) into the **Drill through** field well in the Visualizations pane. Power BI automatically generates a Back button. Three best practices: (1) Right-click and **Hide** the detail page tab so users don't open it unfiltered; (2) Enable **Keep all filters** so active Year/Region slicers carry over; (3) Add a dynamic DAX title using `SELECTEDVALUE(Dim_Product[Category], \"All\")` so users always see what they drilled into.",
      keyPoints: [
        "Drag the target field into the 'Drill through' well on the destination detail page.",
        "Hide the detail page tab so it's only accessed via drill-through (or an explicit Drill-through button).",
        "Keep 'Keep all filters' ON and add a `SELECTEDVALUE` dynamic title."
      ],
      quickCheck: {
        prompt: "What happens if you right-click a Drill-through destination page tab and select 'Hide Page'?",
        options: [
          "Users can no longer drill through to it",
          "The tab is hidden from bottom navigation, while right-click Drill-through still works cleanly",
          "All visuals on the page are deleted",
          "The Back button stops working"
        ],
        correctIndex: 1,
        explanation: "Hiding a drill-through page keeps navigation tidy and prevents users from viewing it without a selected context."
      }
    },
    {
      id: "iq-pbi-18-2",
      question: "Many business users don't realize they can right-click a bar to Drill-through. How can you make Drill-through obvious and clickable with a left click?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Knowledge of Drill-through Action Buttons (conditional button enabled on single selection).",
      sampleAnswer: "Instead of relying solely on right-click discovery, I insert a **Button** on the overview page and set its **Action -> Type** to **Drill through**, selecting the destination detail page. While nothing is selected in the chart, the button appears disabled (with helpful tooltip text like `'Select a Category, then click for details'`). As soon as a user clicks a single bar in the chart, the button activates so they can navigate to the detail page with one left-click.",
      keyPoints: [
        "Insert a Button with `Action -> Type: Drill through` for intuitive one-click navigation.",
        "Dynamic button text/tooltips guide users to select an item first."
      ]
    }
  ],

  "power-bi/bookmarks": [
    {
      id: "iq-pbi-19-1",
      question: "Explain how Bookmarks and the Selection Pane work together to build a 'Chart View vs. Table View' toggle—and the critical checkbox mistake to avoid.",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Exact knowledge of the Selection Pane eye toggles + unchecking the 'Data' property on view-switcher bookmarks.",
      sampleAnswer: "First, open `View -> Selection` and `View -> Bookmarks`. Group or name the Chart visual and Table visual clearly in the Selection Pane. Hide the Table (eye icon) and show the Chart, then add a Bookmark called `View_Chart`. Next, swap visibility (show Table, hide Chart) and add `View_Table`. The critical step: click the `...` menu on both bookmarks and **uncheck `Data`** (leaving `Display` checked). If you leave `Data` checked, clicking the Table toggle resets whatever Year or Region slicers the user had selected! Finally, wire two Buttons (or Bookmark Navigator) to those bookmarks.",
      keyPoints: [
        "Selection Pane controls show/hide state; Bookmarks capture that snapshot.",
        "Uncheck `Data` on visual-toggle bookmarks so user slicers are NOT overwritten.",
        "Use `Selected visuals` option if the bookmark should only affect specific grouped objects."
      ],
      quickCheck: {
        prompt: "You built a 'Chart vs. Table' toggle using Bookmarks, and users complain that toggling views wipes out their active `Year` and `Region` slicers. How do you fix this?",
        options: [
          "Uncheck `Display` on both bookmarks",
          "Uncheck `Data` on both bookmarks (keeping `Display` checked) and click Update",
          "Turn off Sync Slicers",
          "Delete the Selection Pane"
        ],
        correctIndex: 1,
        explanation: "Unchecking `Data` stops the bookmark from overwriting active filter/slicer states while still toggling visual visibility (`Display`)."
      }
    },
    {
      id: "iq-pbi-19-2",
      question: "How do you build a 'Reset All Filters' button on a Power BI dashboard?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor: "Understanding the inverse Bookmark setting (`Data` checked!) for resetting slicers back to default.",
      sampleAnswer: "Clear all slicers and visual selections on the page so it reflects the clean default state. In the Bookmarks pane, click **Add** and name it `Reset_Filters`. Here, we **keep `Data` checked** (because we *want* the bookmark to restore the cleared slicer state), and typically uncheck `Display` and `Current page` if we don't want it to alter toggled visual panels. Finally, add a Reset icon/button in the header and set its `Action -> Type: Bookmark -> Reset_Filters`.",
      keyPoints: [
        "Set all slicers to default state -> Add Bookmark -> keep `Data` checked.",
        "Attach the bookmark to a header Button's Action property."
      ],
      quickCheck: {
        prompt: "For a 'Reset All Filters' bookmark button, should the bookmark's `Data` option be checked or unchecked?",
        options: [
          "Checked, because resetting filters requires restoring the saved default filter/slicer state",
          "Unchecked, so slicers remain unchanged",
          "It does not matter",
          "Only checked in DirectQuery mode"
        ],
        correctIndex: 0,
        explanation: "A 'Reset Filters' bookmark needs `Data` checked so it restores the clean unfiltered slicer state."
      }
    }
  ],

  "power-bi/tooltips": [
    {
      id: "iq-pbi-20-1",
      question: "What are the two ways to enrich hover Tooltips in Power BI, and how do you set up a Report Page Tooltip?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Knowing both the quick 'Tooltips' field well AND the full Report Page Tooltip configuration.",
      sampleAnswer: "The fastest way is dragging extra measures—like `[Profit Margin %]`, `[Order Count]`, and `[YoY Growth %]`—into a chart's **Tooltips** field well so they appear automatically on hover. For deeper context, you can build a **Report Page Tooltip**: (1) Create a new page, go to `Format page -> Page information` and enable **Allow use as tooltip**, and set `Canvas settings -> Type: Tooltip` (320×240); (2) Add 1–2 crisp mini visuals (such as a sparkline or Top 3 products); (3) Hide the tooltip page tab; (4) On the main chart, set `Format -> General -> Tooltips -> Type: Report page` and pick that page.",
      keyPoints: [
        "Quick enrichment: drop extra measures into the chart's Tooltips field well.",
        "Report Page Tooltip: Page Info ('Allow use as tooltip' = ON) + Tooltip canvas size + Hide tab.",
        "Keep custom tooltips lightweight (1–2 visuals) so hover queries stay fast."
      ],
      quickCheck: {
        prompt: "Which two Page Format settings prepare a dedicated Power BI page to act as a custom hover popup?",
        options: [
          "Sync Slicers + Mobile Layout",
          "Allow use as tooltip = ON + Canvas Type = Tooltip",
          "Drill-through well + Edit Interactions",
          "Selection Pane + Bookmarks"
        ],
        correctIndex: 1,
        explanation: "Enabling 'Allow use as tooltip' and sizing the canvas to Tooltip turns the page into a hoverable Report Page Tooltip."
      }
    },
    {
      id: "iq-pbi-20-2",
      question: "What performance or usability issues can happen if you attach a complex Report Page Tooltip to a busy scatter chart or dense matrix?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Awareness that hovering triggers live DAX queries for the tooltip page and can overwhelm users or Capacities.",
      sampleAnswer: "Every time a user moves their mouse across bars or scatter points, Power BI fires live DAX queries to render the Report Page Tooltip under that hovered Filter Context. If the tooltip page contains 4–5 heavy visuals or slow iterators, hovering feels laggy and consumes unnecessary capacity. I keep custom tooltip pages to 1–2 simple, fast-querying visuals (e.g., one KPI card + one trend line) and test hover responsiveness before publishing.",
      keyPoints: [
        "Hovering fires live DAX queries on the tooltip page for each hovered data point.",
        "Limit Report Page Tooltips to 1–2 fast visuals to keep UX snappy."
      ]
    }
  ],

  "power-bi/dashboard-design-power-bi": [
    {
      id: "iq-pbi-21-1",
      question: "What layout and visual design principles do you apply when designing an executive Power BI dashboard?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Z-pattern/Inverted Pyramid hierarchy, restrained colour usage, insight-driven titles, and purposeful whitespace.",
      sampleAnswer: "I follow the **Inverted Pyramid** and **Z-pattern**: top row holds 3–4 headline KPI cards (with vs-Prior-Year or vs-Target context via DAX), the middle section presents 2–3 trend and driver charts (Line for time, Horizontal Bar for categories), and granular tables sit either at the bottom or on Drill-through detail pages. I use a restrained 2–3 colour palette (neutral Navy/Slate for baseline data, Emerald/Red strictly for positive/negative performance alerts), soft grey canvas with white rounded cards, and action-oriented titles like `'West Region Leads Q4 Growth (+22% YoY)'` instead of generic `'Sales by Region'`.",
      keyPoints: [
        "Inverted Pyramid: KPIs at top -> Trends/Drivers in middle -> Details on Drill-through.",
        "Limit to 2–3 purposeful colours; reserve Green/Red for true status/variance.",
        "Write insight-led titles (or dynamic DAX titles) and remove redundant gridlines/axes."
      ],
      quickCheck: {
        prompt: "According to the Inverted Pyramid dashboard layout, where should headline KPI cards be placed?",
        options: [
          "At the bottom-right corner",
          "Across the top of the canvas, where eyes scan first",
          "Hidden inside a Drill-through page",
          "Inside a Tooltip only"
        ],
        correctIndex: 1,
        explanation: "Top-left to top-right is scanned first (Z-pattern), making it the prime location for headline KPIs."
      }
    },
    {
      id: "iq-pbi-21-2",
      question: "How can you make a chart title or KPI card colour update dynamically in Power BI based on actual business performance?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "Knowing DAX conditional formatting via 'Field value' (`fx` button) for titles and colours.",
      sampleAnswer: "Almost every text title and colour property in Power BI has an `fx` (Conditional Formatting) button. I write a DAX measure—for example, `Margin Colour = SWITCH(TRUE(), [Profit Margin %] >= 0.20, \"#10B981\", [Profit Margin %] >= 0.10, \"#F59E0B\", \"#EF4444\")` for colours, or a dynamic string measure using `SELECTEDVALUE` and `FORMAT` for chart titles—and bind it via **Format style: Field value** under the `fx` dialog. As slicers change, both the insight title and alert colours update automatically.",
      keyPoints: [
        "Use `SWITCH(TRUE(), ...)` returning hex codes bound to `fx -> Field value`.",
        "Use dynamic DAX title measures so chart subtitles reflect active slicer context."
      ],
      quickCheck: {
        prompt: "In Power BI Conditional Formatting (`fx`), which Format style lets you bind a DAX measure returning hex codes like `\"#10B981\"`?",
        options: [
          "Gradient",
          "Rules",
          "Field value",
          "Static theme"
        ],
        correctIndex: 2,
        explanation: "'Field value' reads hex colour strings or dynamic titles directly from a DAX measure."
      }
    }
  ],

  "power-bi/publishing-reports": [
    {
      id: "iq-pbi-22-1",
      question: "What gets created in Power BI Service when you click 'Publish' in Desktop, and what is your pre-publish checklist before sharing with stakeholders?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor: "Understanding the split between Semantic Model and Report, Workspace vs. App sharing, Data Gateways, and slicer reset discipline.",
      sampleAnswer: "Publishing a `.pbix` creates two separate artifacts in the chosen Workspace: a **Semantic Model** (formerly Dataset—the tables, relationships, and DAX) and a **Report** (the visual layer). Before publishing, I run a quick checklist: (1) Reset all slicers to the intended default state and save (since Power BI Service opens with whatever slicer state was saved on publish); (2) Hide scratch/tooltip/drill-through tabs and unused foreign keys; (3) Display a `'Last Refreshed'` timestamp measure in the header; (4) Check Mobile Layout. After publishing to a shared team Workspace (never `'My Workspace'` for production), I configure the **Data Gateway** (if local/on-prem sources exist), set Scheduled Refresh, and distribute via a **Power BI App**.",
      keyPoints: [
        "Publishing creates a Semantic Model + Report inside a Workspace.",
        "Always reset slicers to default state before saving and publishing.",
        "Use a shared Workspace + Power BI App (not 'My Workspace' or emailing `.pbix` files) and configure a Data Gateway for on-prem scheduled refresh."
      ],
      quickCheck: {
        prompt: "When you publish a `.pbix` file to a Power BI Service Workspace, what two items are created?",
        options: [
          "An Excel workbook and a CSV export",
          "A Semantic Model (dataset) and a Report",
          "A SQL Server table and a Python script",
          "Only a Dashboard screenshot"
        ],
        correctIndex: 1,
        explanation: "Power BI separates the data/DAX layer (Semantic Model) from the visual layer (Report), allowing multiple reports to share one governed Semantic Model."
      }
    },
    {
      id: "iq-pbi-22-2",
      question: "Why does a published Power BI report sometimes fail its first Scheduled Refresh in Power BI Service even though 'Refresh' worked fine in Power BI Desktop?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor: "Practical cloud operations knowledge: On-Premises Data Gateways, local file paths (`C:\\Users\\...`), and cloud credential/privacy level configuration.",
      sampleAnswer: "Power BI Desktop runs on your local machine and has direct access to your `C:\\` drive, local SQL Server, and Windows credentials. Power BI Service runs in the cloud and cannot reach local paths like `C:\\Users\\Alex\\Sales.xlsx` without an **On-Premises Data Gateway** running on an always-on machine/server (or better yet, moving Excel/CSV files to SharePoint/OneDrive for Business so no gateway is needed). The other common cause is forgetting to re-enter **Data source credentials** and Privacy Levels under `Semantic Model -> Settings` in the Service.",
      keyPoints: [
        "Local files/on-prem SQL require an On-Premises Data Gateway—or move files to SharePoint/OneDrive.",
        "Configure Data Source Credentials and Privacy Levels inside Semantic Model Settings after publishing.",
        "Avoid hardcoding personal `C:\\Users\\...` paths in production reports."
      ],
      followUpTip: "Suggesting SharePoint/OneDrive Web connector instead of local `C:\\` paths shows strong production BI habits.",
      quickCheck: {
        prompt: "What is required for Power BI Service to run a scheduled refresh against an on-premises SQL Server database inside a company network?",
        options: [
          "Keep Power BI Desktop open 24/7",
          "An On-Premises Data Gateway configured with data source credentials",
          "DirectQuery disabled",
          "A Report Page Tooltip"
        ],
        correctIndex: 1,
        explanation: "An On-Premises Data Gateway securely bridges Power BI Service in the cloud to internal network databases or files."
      }
    }
  ]
};
