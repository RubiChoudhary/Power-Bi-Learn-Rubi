import { Lesson } from "@/utils/types";

export const PYTHON_LESSONS: Lesson[] = [
  {
    id: "py-1",
    slug: "python-installation-and-environment",
    subjectId: "python",
    title: "Python Installation & Environment",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "Python is a readable, beginner-friendly programming language. Data Analysts run Python inside notebooks (like Jupyter Notebook, VS Code, or Google Colab) where code, tables, and charts live side by side.",
    whyItMatters:
      "Notebooks let you run one small block of code at a time and inspect your data immediately—making exploration effortless.",
    realLifeExample: {
      industry: "Analytics Team",
      scenario:
        "Installing Python via Anaconda or VS Code + `pip install pandas numpy matplotlib seaborn` sets up a complete local data lab in 5 minutes.",
    },
    visual: {
      type: "flow",
      title: "Your Python Analytics Setup",
      caption: "Three tools you need to get started.",
      items: [
        { label: "Python 3.x", detail: "The core language" },
        { label: "Jupyter / VS Code / Colab", detail: "Interactive notebook editor", highlight: true },
        { label: "Data Libraries", detail: "pandas, numpy, matplotlib, seaborn" },
      ],
    },
    stepByStep: [
      { stepTitle: "Open Jupyter or Google Colab", detail: "Colab runs in your browser with zero setup." },
      { stepTitle: "Run your first cell", detail: "Press `Shift + Enter` to execute a notebook cell." },
    ],
    practicalExample: {
      title: "Verifying Your Data Libraries",
      language: "python",
      code: `import pandas as pd
import numpy as np
print("Pandas version:", pd.__version__)`,
      explanation: "Importing with standard aliases (`pd`, `np`) is universal across the data community.",
    },
    commonMistakes: [
      { mistake: "Installing Python packages globally without a virtual environment (`venv`).", fix: "Use `python -m venv .venv` or Conda environments per project." },
    ],
    practiceExercise: {
      prompt: "What are the standard short aliases for `pandas` and `numpy`?",
      hint: "`import ... as ...`",
      solution: "`pd` for pandas and `np` for numpy.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Notebook Shortcut",
      prompt: "In Jupyter Notebook or Colab, which key combination runs the current code cell?",
      options: ["Shift + Enter", "Ctrl + S", "Alt + Tab"],
      correctIndex: 0,
      revealExplanation: "`Shift + Enter` executes the cell and moves to the next one.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why do Data Analysts love Jupyter Notebooks?",
        options: [
          "You can run code in small cells and see tables/charts inline",
          "It replaces SQL databases",
          "It only runs on mobile phones",
        ],
        correctIndex: 0,
        explanation: "Interactive cell-by-cell execution makes data exploration fast and visual.",
      },
    ],
    keyTakeaways: [
      "Use Jupyter, VS Code, or Google Colab for interactive analysis.",
      "Standard aliases: `import pandas as pd` and `import numpy as np`.",
    ],
  },
  {
    id: "py-2",
    slug: "variables-and-data-types",
    subjectId: "python",
    title: "Variables & Data Types",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "A variable is a labelled box where you store a value—like `revenue = 1500` or `city = \"Austin\"`. Python automatically knows whether the box holds a number, text, or True/False.",
    whyItMatters:
      "Variables let you store intermediate KPIs and reuse them cleanly without repeating numbers.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Storing `total_sales = 45000` and `orders = 900`, then computing `aov = total_sales / orders`.",
    },
    visual: {
      type: "comparison",
      title: "4 Core Python Data Types",
      caption: "Use `type(x)` anytime to check what type a variable holds.",
      items: [
        { label: "int (Integer)", detail: "Whole numbers: `42`, `-5`" },
        { label: "float", detail: "Decimals: `19.99`, `0.05`", highlight: true },
        { label: "str (String)", detail: "Text in quotes: `'North'`, `\"SKU-1\"`" },
        { label: "bool (Boolean)", detail: "`True` or `False` (capitalised!)" },
      ],
    },
    stepByStep: [
      { stepTitle: "Assign with `=`", detail: "`price = 29.99`" },
      { stepTitle: "Use `snake_case` names", detail: "`total_revenue` is clean Python style (no spaces allowed!)." },
    ],
    practicalExample: {
      title: "Calculating Profit Margin with Variables",
      language: "python",
      code: `revenue = 12000.0
cost = 7800.0
margin = (revenue - cost) / revenue
print(f"Profit margin: {margin:.1%}")`,
      explanation: "An f-string (`f\"...\"`) formats `0.35` cleanly as `35.0%`.",
    },
    commonMistakes: [
      { mistake: "Trying to add a number to a text string (`\"100\" + 50`).", fix: "Convert text numbers first with `int(\"100\")` or `float(\"100.5\")`." },
    ],
    practiceExercise: {
      prompt: "What is the data type of `is_active = True` and `discount = 0.15`?",
      hint: "True/False vs decimal.",
      solution: "`is_active` is `bool`; `discount` is `float`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Type Check",
      prompt: "What does `type(\"250\")` return in Python?",
      options: ["int", "str", "float"],
      correctIndex: 1,
      revealExplanation: "Anything wrapped in quotes is a `str` (string), even if it contains digits.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which variable name is valid in Python?",
        options: ["total_sales", "total sales", "2026_sales"],
        correctIndex: 0,
        explanation: "Python variables cannot contain spaces or start with a digit.",
      },
    ],
    keyTakeaways: [
      "Core types: `int`, `float`, `str`, `bool`.",
      "Use `snake_case` names and f-strings for clean output.",
    ],
  },
  {
    id: "py-3",
    slug: "strings-numbers-and-booleans",
    subjectId: "python",
    title: "Strings, Numbers & Booleans",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Strings have built-in cleaning superpowers (`.strip()`, `.lower()`, `.replace()`), numbers support fast math (`+`, `-`, `*`, `/`, `**`), and Booleans (`True`/`False`) power every filter.",
    whyItMatters:
      "You use string methods and boolean comparisons every time you clean text columns or filter rows in Pandas.",
    realLifeExample: {
      industry: "Data Cleaning",
      scenario:
        "Cleaning `'  new york '` with `.strip().title()` -> `'New York'`, and checking `price > 50` (`True` or `False`).",
    },
    visual: {
      type: "comparison",
      title: "Everyday String & Comparison Tools",
      caption: "Master these 5 operations for daily cleaning.",
      items: [
        { label: ".strip() / .title()", detail: "Removes outer spaces & capitalises words.", highlight: true },
        { label: ".replace('$', '')", detail: "Swaps out unwanted characters." },
        { label: "==, !=, >, <", detail: "Produces Boolean `True` or `False`.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Chain string methods", detail: "`city.strip().upper()` cleans and uppercases in one line." },
      { stepTitle: "Use `==` to compare", detail: "`=` assigns a variable; `==` tests equality." },
    ],
    practicalExample: {
      title: "Cleaning a Messy Price String",
      language: "python",
      code: `raw_price = " $1,250.50 "
clean_price = float(raw_price.strip().replace("$", "").replace(",", ""))
print(clean_price, clean_price > 1000)  # 1250.5 True`,
      explanation: "Strips spaces, removes `$` and `,`, and converts to a `float`.",
    },
    commonMistakes: [
      { mistake: "Writing `if status = 'Paid':` (single `=`).", fix: "Always use double equals `==` for comparisons!" },
    ],
    practiceExercise: {
      prompt: "What does `\"  data analyst  \".strip().upper()` return?",
      hint: "Strip outer spaces, then uppercase.",
      solution: `"DATA ANALYST"`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Boolean Output",
      prompt: "What does `(10 >= 10) and (5 < 3)` evaluate to?",
      options: ["True", "False", "Error"],
      correctIndex: 1,
      revealExplanation: "`and` requires both sides to be True. `5 < 3` is False, so the result is `False`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which method removes leading and trailing spaces from a Python string?",
        options: [".strip()", ".trim()", ".clean()"],
        correctIndex: 0,
        explanation: "Python uses `.strip()` (whereas Excel/SQL use `TRIM`).",
      },
    ],
    keyTakeaways: [
      "`.strip()`, `.lower()`, `.title()`, and `.replace()` clean text fast.",
      "Use `==` for comparisons and `=` for assignment.",
    ],
  },
  {
    id: "py-4",
    slug: "lists-tuples-sets-and-dictionaries",
    subjectId: "python",
    title: "Lists, Tuples, Sets & Dictionaries",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Python gives you four containers to hold groups of items: Lists (ordered, editable), Tuples (ordered, locked), Sets (unique items only), and Dictionaries (key-value lookup pairs).",
    whyItMatters:
      "Pandas relies heavily on Lists (to select columns `df[['a', 'b']]`) and Dictionaries (to rename columns `{'old': 'new'}` or map categories).",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Using a Dictionary `{'NY': 'New York', 'CA': 'California'}` to standardise state codes, and a Set to find unique product categories.",
    },
    visual: {
      type: "comparison",
      title: "The 4 Python Collections",
      caption: "Pick the container that matches your need.",
      items: [
        { label: "List `[1, 2, 3]`", detail: "Ordered, changeable, allows duplicates.", highlight: true },
        { label: "Tuple `(1, 2)`", detail: "Ordered, unchangeable (immutable)." },
        { label: "Set `{1, 2, 3}`", detail: "Unordered, automatically removes duplicates!" },
        { label: "Dict `{'key': 'val'}`", detail: "Fast key-to-value lookup pairs.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Index Lists from 0", detail: "`cols[0]` is the first item; `cols[-1]` is the last item." },
      { stepTitle: "Lookup Dictionaries by key", detail: "`prices['Laptop']` returns `999`." },
    ],
    practicalExample: {
      title: "Using Lists & Dicts in Analytics",
      language: "python",
      code: `keep_cols = ["order_id", "city", "revenue"]
state_map = {"TX": "Texas", "FL": "Florida"}
unique_cities = set(["Austin", "Miami", "Austin"])
print(len(unique_cities))  # 2`,
      explanation: "Sets instantly deduplicate, Lists hold column names, and Dicts store mappings.",
    },
    commonMistakes: [
      { mistake: "Forgetting Python starts counting at index `0`, not `1`.", fix: "The first element is always `[0]`." },
    ],
    practiceExercise: {
      prompt: "Which collection would you use to map `'USD' -> '$'` and `'EUR' -> '€'`?",
      hint: "Key-value pairs.",
      solution: "A Dictionary: `{'USD': '$', 'EUR': '€'}`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Set Deduplication",
      prompt: "What does `len(set(['A', 'B', 'A', 'C', 'B']))` return?",
      options: ["5", "3", "2"],
      correctIndex: 1,
      revealExplanation: "Sets keep only unique elements (`{'A', 'B', 'C'}`), so length is `3`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which brackets define a Python Dictionary?",
        options: ["{ 'key': 'value' }", "[ 'a', 'b' ]", "( 'a', 'b' )"],
        correctIndex: 0,
        explanation: "Curly braces with `key: value` pairs define a Dictionary.",
      },
    ],
    keyTakeaways: [
      "Lists `[]` for ordered sequences; Dicts `{k: v}` for mappings; Sets `{}` for unique items.",
      "Python indexing starts at `0`.",
    ],
  },
  {
    id: "py-5",
    slug: "conditions-and-loops",
    subjectId: "python",
    title: "Conditions & Loops",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "`if / elif / else` lets Python choose different actions based on conditions. `for` loops repeat an action across every item in a list—like processing 12 monthly CSV files automatically.",
    whyItMatters:
      "Loops automate repetitive file loading and folder batching that would take hours by hand.",
    realLifeExample: {
      industry: "Reporting",
      scenario:
        "Looping over `['jan.csv', 'feb.csv', 'mar.csv']` to read and combine them into one master DataFrame.",
    },
    visual: {
      type: "flow",
      title: "Indentation Matters in Python",
      caption: "Python uses 4 spaces (indentation) instead of curly braces `{}`.",
      items: [
        { label: "if sales >= 1000:", detail: "Colon ends the condition" },
        { label: "    tier = 'High'", detail: "Indented 4 spaces", highlight: true },
        { label: "else:", detail: "Fallback branch" },
        { label: "    tier = 'Standard'", detail: "Indented 4 spaces" },
      ],
    },
    stepByStep: [
      { stepTitle: "Write `if / elif / else`", detail: "End each condition line with `:` and indent the body." },
      { stepTitle: "Write `for item in items:`", detail: "Loops cleanly over every element in a list." },
    ],
    practicalExample: {
      title: "Looping & Classifying Sales",
      language: "python",
      code: `sales = [450, 1200, 800]
for s in sales:
    if s >= 1000:
        print(s, "-> Target Met")
    else:
        print(s, "-> Below Target")`,
      explanation: "Processes each number in the list automatically.",
    },
    commonMistakes: [
      { mistake: "Forgetting the colon `:` or mixing tabs and spaces.", fix: "Always end `if`/`for` lines with `:` and let your editor insert 4 spaces." },
    ],
    practiceExercise: {
      prompt: "How many times will `for m in ['Jan', 'Feb', 'Mar']:` run?",
      hint: "Count the items in the list.",
      solution: "3 times (once for each month).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Loop Output",
      prompt: "What does `total = 0` followed by `for x in [10, 20, 30]: total += x` leave in `total`?",
      options: ["30", "60", "10"],
      correctIndex: 1,
      revealExplanation: "`10 + 20 + 30 = 60`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "How does Python know which lines belong inside an `if` block or `for` loop?",
        options: ["Indentation (spaces)", "Semicolons", "Capital letters"],
        correctIndex: 0,
        explanation: "Python uses consistent indentation to define code blocks.",
      },
    ],
    keyTakeaways: [
      "`if / elif / else` branches logic; `for` loops repeat over lists.",
      "Always end headers with `:` and indent 4 spaces.",
    ],
  },
  {
    id: "py-6",
    slug: "functions",
    subjectId: "python",
    title: "Functions",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "A function is a reusable mini-machine you build once with `def` and call whenever you need it—like a `clean_currency(text)` function that strips `$` and commas everywhere.",
    whyItMatters:
      "Functions keep your analysis scripts clean, eliminate copy-pasted bugs, and work directly with Pandas `.apply()`.",
    realLifeExample: {
      industry: "Data Cleaning",
      scenario:
        "Writing `def classify_margin(m):` once and applying it across 50,000 product rows.",
    },
    visual: {
      type: "flow",
      title: "Input -> Function -> Return Output",
      caption: "Functions take parameters and send back a result with `return`.",
      items: [
        { label: "Input: revenue=500, cost=300", detail: "Arguments passed in" },
        { label: "def calc_margin(rev, cost):", detail: "Reusable logic", highlight: true },
        { label: "return (rev - cost) / rev", detail: "Sends back 0.40" },
      ],
    },
    stepByStep: [
      { stepTitle: "Define with `def name(args):`", detail: "Pick a clear verb name like `clean_phone`." },
      { stepTitle: "Use `return`, not just `print`", detail: "`return` hands the value back so you can store it in a variable or column." },
    ],
    practicalExample: {
      title: "Reusable Margin Function",
      language: "python",
      code: `def calc_margin(revenue, cost):
    if revenue == 0:
        return 0.0
    return (revenue - cost) / revenue

print(calc_margin(1000, 650))  # 0.35`,
      explanation: "Includes a safe zero-division guard just like DAX `DIVIDE`.",
    },
    commonMistakes: [
      { mistake: "Using `print()` instead of `return` inside a function, causing it to return `None`.", fix: "Always `return` the computed value." },
    ],
    practiceExercise: {
      prompt: "Write a 2-line Python function `to_percent(val)` that multiplies `val` by `100` and returns it.",
      hint: "`def to_percent(val):`",
      solution: "`def to_percent(val):\n    return val * 100`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Return vs Print",
      prompt: "If a function uses `print(x * 2)` without a `return` statement, what is stored in `res = my_func(5)`?",
      options: ["10", "None", "5"],
      correctIndex: 1,
      revealExplanation: "Without `return`, Python functions automatically return `None`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which keyword defines a function in Python?",
        options: ["def", "func", "function"],
        correctIndex: 0,
        explanation: "Python functions are defined using `def`.",
      },
    ],
    keyTakeaways: [
      "Define reusable logic with `def` and send results back with `return`.",
      "Functions pair seamlessly with Pandas `.apply()`.",
    ],
  },
  {
    id: "py-7",
    slug: "list-comprehensions",
    subjectId: "python",
    title: "List Comprehensions",
    level: "Intermediate",
    estimatedMinutes: 6,
    simpleIntro:
      "A list comprehension is a clean, one-line shortcut for creating or transforming a list—turning a 4-line `for` loop into a single readable expression.",
    whyItMatters:
      "Analysts use list comprehensions to clean column names (`[c.strip().lower() for c in df.columns]`) or filter file lists in one line.",
    realLifeExample: {
      industry: "Data Prep",
      scenario:
        "Standardising 30 messy CSV column headers to lowercase with underscores in a single line.",
    },
    visual: {
      type: "comparison",
      title: "Loop vs List Comprehension",
      caption: "Same result, half the code.",
      items: [
        { label: "Standard Loop", detail: "res = []; for x in nums: res.append(x * 2)" },
        { label: "List Comprehension", detail: "[x * 2 for x in nums]", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Pattern: `[transform for item in list]`", detail: "Start with what you want in the new list." },
      { stepTitle: "Optional filter: `[x for x in list if x > 0]`", detail: "Add `if` at the end to keep matching items." },
    ],
    practicalExample: {
      title: "Cleaning DataFrame Column Names",
      language: "python",
      code: `raw_cols = [" Order ID ", "Customer Name", "Total($)"]
clean_cols = [c.strip().lower().replace(" ", "_") for c in raw_cols]
# ['order_id', 'customer_name', 'total($)']`,
      explanation: "A classic 1-liner every Pandas user relies on.",
    },
    commonMistakes: [
      { mistake: "Cramming 3 nested loops into one unreadable list comprehension.", fix: "If it spans more than one line, use a regular `for` loop for readability." },
    ],
    practiceExercise: {
      prompt: "Write a list comprehension to get only numbers greater than `50` from `scores = [30, 75, 45, 90]`.",
      hint: "`[s for s in scores if ...]`",
      solution: "`[s for s in scores if s > 50]` -> `[75, 90]`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Evaluate Comprehension",
      prompt: "What does `[x * 10 for x in [1, 2, 3]]` produce?",
      options: ["[10, 20, 30]", "[1, 2, 3, 10]", "60"],
      correctIndex: 0,
      revealExplanation: "Multiplies each element by 10 -> `[10, 20, 30]`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What is `[x.upper() for x in ['a', 'b']]`?",
        options: ["['A', 'B']", "('A', 'B')", "'AB'"],
        correctIndex: 0,
        explanation: "Square brackets produce a new List.",
      },
    ],
    keyTakeaways: [
      "`[expr for x in items if cond]` transforms and filters lists cleanly.",
      "Ideal for standardising DataFrame column names.",
    ],
  },
  {
    id: "py-8",
    slug: "file-handling",
    subjectId: "python",
    title: "File Handling (CSV, Excel, JSON)",
    level: "Beginner",
    estimatedMinutes: 6,
    simpleIntro:
      "File handling lets Python read data from your computer (CSV, Excel, JSON, text) and save cleaned results back to disk.",
    whyItMatters:
      "Every analytics script begins by loading a file and ends by exporting a cleaned dataset or summary.",
    realLifeExample: {
      industry: "Operations",
      scenario:
        "Reading `raw_orders.csv`, cleaning it, and saving `clean_orders.csv` for Power BI.",
    },
    visual: {
      type: "flow",
      title: "Read -> Transform -> Export",
      caption: "Use `with open(...)` for plain text, or `pd.read_csv()` for tables.",
      items: [
        { label: "pd.read_csv('sales.csv')", detail: "Load tabular CSV" },
        { label: "pd.read_excel('report.xlsx')", detail: "Load Excel workbook", highlight: true },
        { label: "df.to_csv('clean.csv', index=False)", detail: "Export without extra index column" },
      ],
    },
    stepByStep: [
      { stepTitle: "Use `with open()` for text/JSON", detail: "Automatically closes the file safely when done." },
      { stepTitle: "Use `index=False` when exporting CSV", detail: "Prevents Pandas from writing `0, 1, 2...` as an unnamed first column." },
    ],
    practicalExample: {
      title: "Loading & Saving Tables in Pandas",
      language: "python",
      code: `import pandas as pd
df = pd.read_csv("raw_sales.csv")
# ... cleaning steps ...
df.to_csv("clean_sales.csv", index=False)`,
      explanation: "`index=False` keeps your exported CSV clean for Excel and Power BI.",
    },
    commonMistakes: [
      { mistake: "Forgetting `index=False`, creating an `Unnamed: 0` column on re-import.", fix: "Always pass `index=False` to `to_csv()`." },
    ],
    practiceExercise: {
      prompt: "Why should you pass `index=False` when calling `df.to_csv('out.csv', index=False)`?",
      hint: "What does Pandas write by default on the far left?",
      solution: "To avoid writing the DataFrame's row numbers (0, 1, 2...) as an extra unnamed column.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Safe File Opening",
      prompt: "Why do Python developers use `with open('notes.txt') as f:` instead of just `open()`?",
      options: [
        "It automatically closes the file when the block finishes",
        "It converts text to Excel",
        "It deletes the file",
      ],
      correctIndex: 0,
      revealExplanation: "The `with` context manager guarantees the file closes cleanly even if an error occurs.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which Pandas function reads an Excel `.xlsx` file?",
        options: ["pd.read_excel()", "pd.open_xlsx()", "pd.load_table()"],
        correctIndex: 0,
        explanation: "`pd.read_excel()` loads Excel worksheets into a DataFrame.",
      },
    ],
    keyTakeaways: [
      "Use `pd.read_csv()` and `pd.read_excel()` for tabular data.",
      "Always export with `index=False`.",
    ],
  },
  {
    id: "py-9",
    slug: "numpy",
    subjectId: "python",
    title: "NumPy Fundamentals",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "NumPy (Numerical Python) is the high-speed math engine underneath Pandas. It stores numbers in compact arrays so you can multiply 1 million prices by 1.1 in milliseconds without writing a `for` loop.",
    whyItMatters:
      "Understanding NumPy's vectorised math and `np.where()` makes your Pandas code much faster and cleaner.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "Applying a 10% discount across 500,000 rows instantly using `prices * 0.9` instead of a slow Python loop.",
    },
    visual: {
      type: "comparison",
      title: "Python Loop vs NumPy Vectorisation",
      caption: "Vectorisation operates on the entire array at once.",
      items: [
        { label: "Python List Loop", detail: "Loops 1 item at a time (slow on 1M rows)." },
        { label: "NumPy Array (`arr * 1.1`)", detail: "Runs in compiled C across all items at once!", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Create arrays", detail: "`arr = np.array([10, 20, 30])`" },
      { stepTitle: "Fast stats", detail: "`np.mean(arr)`, `np.median(arr)`, `np.std(arr)`." },
      { stepTitle: "Conditional `np.where`", detail: "`np.where(arr >= 20, 'High', 'Low')` works just like Excel's `IF`!" },
    ],
    practicalExample: {
      title: "Using `np.where` for Fast Conditional Flags",
      language: "python",
      code: `import numpy as np
sales = np.array([80, 150, 220])
tier = np.where(sales >= 150, "Target Met", "Below")
# array(['Below', 'Target Met', 'Target Met'])`,
      explanation: "`np.where(condition, true_val, false_val)` is one of the most useful tools in Python analytics.",
    },
    commonMistakes: [
      { mistake: "Writing `for` loops over DataFrame rows when NumPy/Pandas vectorisation can do it in one line.", fix: "Use `df['col'] * 2` or `np.where(...)` instead of row-by-row loops." },
    ],
    practiceExercise: {
      prompt: "If `a = np.array([2, 4, 6])`, what does `a * 3` return?",
      hint: "Vectorised multiplication applies to every element.",
      solution: "`array([6, 12, 18])`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Vectorised Math",
      prompt: "What does `np.array([10, 20]) + np.array([1, 2])` produce?",
      options: ["[10, 20, 1, 2]", "[11, 22]", "Error"],
      correctIndex: 1,
      revealExplanation: "NumPy arrays add element-by-element (`10+1`, `20+2`), unlike Python lists which concatenate.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which NumPy function works just like Excel's `IF(cond, true, false)` across an entire column?",
        options: ["np.where()", "np.array()", "np.sum()"],
        correctIndex: 0,
        explanation: "`np.where(condition, if_true, if_false)` applies conditional logic vectorised.",
      },
    ],
    keyTakeaways: [
      "NumPy powers fast vectorised math without `for` loops.",
      "`np.where()` is Python's vectorised `IF` statement.",
    ],
  },
  {
    id: "py-10",
    slug: "pandas",
    subjectId: "python",
    title: "Pandas Overview",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "Pandas is the #1 Python library for Data Analysts. Think of it as Excel + SQL inside Python—built to load, filter, clean, join, and summarise tables effortlessly.",
    whyItMatters:
      "Almost every Python data analytics workflow revolves around Pandas.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Loading a 1-million-row sales CSV in 2 seconds, filtering to Q4, and computing regional revenue.",
    },
    visual: {
      type: "flow",
      title: "First 5 Commands on Any New Dataset",
      caption: "Run these 5 inspections whenever you load a CSV.",
      items: [
        { label: "df.head()", detail: "Preview first 5 rows" },
        { label: "df.shape", detail: "Check (rows, columns)" },
        { label: "df.info()", detail: "Column types & non-null counts", highlight: true },
        { label: "df.describe()", detail: "Summary stats (mean, min, max, quartiles)" },
      ],
    },
    stepByStep: [
      { stepTitle: "Load data", detail: "`df = pd.read_csv('orders.csv')`" },
      { stepTitle: "Filter rows", detail: "`df[df['region'] == 'West']`" },
      { stepTitle: "Create new columns", detail: "`df['profit'] = df['revenue'] - df['cost']`" },
    ],
    practicalExample: {
      title: "Filtering & Adding a Column in Pandas",
      language: "python",
      code: `west_high = df[(df["region"] == "West") & (df["sales"] > 500)]
df["margin"] = (df["sales"] - df["cost"]) / df["sales"]`,
      explanation: "Notice `&` (with parentheses) is used instead of `and` when filtering Pandas rows.",
    },
    commonMistakes: [
      { mistake: "Using Python's `and` instead of `&` inside `df[...]` filters.", fix: "Use `&` for AND, `|` for OR, and wrap each condition in `(...)`." },
    ],
    practiceExercise: {
      prompt: "Which Pandas attribute returns `(number_of_rows, number_of_columns)`?",
      hint: "No parentheses needed!",
      solution: "`df.shape`",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Filter Syntax Check",
      prompt: "Why does `df[df['sales'] > 100 and df['region'] == 'East']` raise an error?",
      options: [
        "Must use `&` and wrap each condition in parentheses: `(df['sales'] > 100) & (df['region'] == 'East')`",
        "Pandas cannot filter two columns",
        "Missing semicolon",
      ],
      correctIndex: 0,
      revealExplanation: "Pandas element-wise boolean filtering requires `&` / `|` with parentheses.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which method shows column data types and non-null counts in Pandas?",
        options: ["df.info()", "df.head()", "df.sort_values()"],
        correctIndex: 0,
        explanation: "`df.info()` prints schema, dtypes, and non-null counts.",
      },
    ],
    keyTakeaways: [
      "Start every dataset with `head()`, `shape`, `info()`, and `describe()`.",
      "Use `&` and `|` with parentheses for multi-condition row filters.",
    ],
  },
  {
    id: "py-11",
    slug: "dataframes-and-series",
    subjectId: "python",
    title: "DataFrames & Series",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "A **DataFrame** is a full 2D table (rows and columns), just like an Excel sheet. A **Series** is a single 1D column pulled out of that table.",
    whyItMatters:
      "Knowing when you have a Series vs a DataFrame explains why some methods work on `df['col']` (like `.value_counts()`) while others work on `df`.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "`df['category'].value_counts()` counts how many orders belong to each category in one second.",
    },
    visual: {
      type: "comparison",
      title: "Series (1D) vs DataFrame (2D)",
      caption: "Single brackets `df['col']` give a Series; double brackets `df[['col']]` give a DataFrame.",
      items: [
        { label: "Series: `df['city']`", detail: "1D column + index. Great for `.mean()`, `.value_counts()`." },
        { label: "DataFrame: `df[['city', 'sales']]`", detail: "2D table with multiple columns.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Select by label with `.loc`", detail: "`df.loc[df['sales'] > 100, ['city', 'sales']]`" },
      { stepTitle: "Select by position with `.iloc`", detail: "`df.iloc[0:5, 0:3]` grabs first 5 rows and 3 columns." },
    ],
    practicalExample: {
      title: "Quick Frequency Table with `value_counts()`",
      language: "python",
      code: `df["payment_method"].value_counts(normalize=True) * 100`,
      explanation: "`normalize=True` gives percentages instead of raw counts!",
    },
    commonMistakes: [
      { mistake: "Modifying a filtered slice `sub = df[df['a']>1]; sub['b'] = 0` (triggers `SettingWithCopyWarning`).", fix: "Use `.copy()` when creating a subset: `sub = df[df['a']>1].copy()`." },
    ],
    practiceExercise: {
      prompt: "Does `df[['price']]` return a Series or a DataFrame?",
      hint: "Count the brackets!",
      solution: "A DataFrame (double brackets always return a 2D DataFrame).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "loc vs iloc",
      prompt: "Which selector uses integer row/column positions (like `0:5`)?",
      options: [".loc", ".iloc", ".head"],
      correctIndex: 1,
      revealExplanation: "Remember `i` in `.iloc` stands for **integer** position.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does `df['category'].value_counts()` return?",
        options: [
          "Counts of each unique value in `category`, sorted highest first",
          "The sum of all numbers",
          "A list of column names",
        ],
        correctIndex: 0,
        explanation: "`value_counts()` is the fastest way to summarise categorical frequencies.",
      },
    ],
    keyTakeaways: [
      "DataFrame = 2D table; Series = 1D column.",
      "Use `.loc` for labels/conditions and `.iloc` for integer positions.",
    ],
  },
  {
    id: "py-12",
    slug: "data-cleaning-pandas",
    subjectId: "python",
    title: "Data Cleaning with Pandas",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "Pandas lets you automate every data cleaning step—removing duplicates, trimming text, parsing dates, and fixing data types—into a repeatable script.",
    whyItMatters:
      "Unlike manual Excel edits, a Pandas cleaning script is 100% documented and can clean a new 500k-row export in 1 second.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Deduplicating `order_id`, stripping whitespace from `city`, and converting `order_date` to datetime in 4 lines.",
    },
    visual: {
      type: "table-transform",
      title: "Pandas Cleaning Pipeline",
      caption: "Chain clean transformations reproducibly.",
      beforeTable: { headers: ["id", "city", "price"], rows: [["1", " austin ", "$20"], ["1", " austin ", "$20"]] },
      afterTable: { headers: ["id", "city", "price"], rows: [["1", "Austin", "20.0"]] },
    },
    stepByStep: [
      { stepTitle: "Drop duplicates", detail: "`df = df.drop_duplicates(subset=['order_id'])`" },
      { stepTitle: "Clean strings with `.str`", detail: "`df['city'] = df['city'].str.strip().str.title()`" },
      { stepTitle: "Fix types", detail: "`pd.to_datetime(...)` and `pd.to_numeric(..., errors='coerce')`." },
    ],
    practicalExample: {
      title: "4-Line Pandas Cleaning Block",
      language: "python",
      code: `df = df.drop_duplicates(subset=["order_id"]).copy()
df["city"] = df["city"].str.strip().str.title()
df["order_date"] = pd.to_datetime(df["order_date"], errors="coerce")
df["amount"] = pd.to_numeric(df["amount"], errors="coerce")`,
      explanation: "`errors='coerce'` safely turns corrupted values into `NaN`/`NaT` instead of crashing.",
    },
    commonMistakes: [
      { mistake: "Calling `df.drop_duplicates()` without reassigning `df = ...` (or `inplace=True`).", fix: "Always assign the result back to `df`!" },
    ],
    practiceExercise: {
      prompt: "What does `errors='coerce'` do inside `pd.to_numeric()` when it hits `'N/A'`?",
      hint: "Instead of crashing with ValueError...",
      solution: "It converts `'N/A'` into `NaN` (missing value) so the rest of the column converts cleanly.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "String Accessor",
      prompt: "Why do we write `df['city'].str.strip()` instead of `df['city'].strip()`?",
      options: [
        "`.str` applies string methods to every row in the Series",
        "It makes the text bold",
        "It converts text to numbers",
      ],
      correctIndex: 0,
      revealExplanation: "The `.str` accessor broadcasts string methods across an entire Pandas column.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which method removes duplicate rows in Pandas?",
        options: ["df.drop_duplicates()", "df.remove_dups()", "df.unique()"],
        correctIndex: 0,
        explanation: "`df.drop_duplicates()` removes duplicate rows.",
      },
    ],
    keyTakeaways: [
      "Use `.str` for text cleaning and `errors='coerce'` for safe type conversion.",
      "Always reassign `df = ...` after transformations.",
    ],
  },
  {
    id: "py-13",
    slug: "missing-values-pandas",
    subjectId: "python",
    title: "Handling Missing Values in Pandas",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Pandas marks missing values as `NaN` (Not a Number) or `NaT` (Not a Time). You can inspect them with `.isna().sum()`, drop them with `.dropna()`, or fill them with `.fillna()`.",
    whyItMatters:
      "Checking missing counts per column is the fastest way to spot broken imports before charting.",
    realLifeExample: {
      industry: "Marketing",
      scenario:
        "Filling missing `campaign_source` with `'Organic'` and missing `discount` with `0`, while dropping rows missing `order_id`.",
    },
    visual: {
      type: "comparison",
      title: "Inspect, Fill, or Drop",
      caption: "Choose the right method per column.",
      items: [
        { label: "df.isna().sum()", detail: "Counts missing values in every column.", highlight: true },
        { label: "df['col'].fillna(val)", detail: "Fills blanks with 'Unknown', 0, or Median." },
        { label: "df.dropna(subset=['id'])", detail: "Drops rows only if critical ID is missing." },
      ],
    },
    stepByStep: [
      { stepTitle: "Audit first", detail: "`df.isna().sum()` shows where nulls live." },
      { stepTitle: "Fill smartly", detail: "Fill numeric skew with `df['age'].fillna(df['age'].median())`." },
    ],
    practicalExample: {
      title: "Targeted Null Handling",
      language: "python",
      code: `print(df.isna().sum())
df["segment"] = df["segment"].fillna("Unknown")
df["discount"] = df["discount"].fillna(0)`,
      explanation: "Handles text and numeric columns according to their business meaning.",
    },
    commonMistakes: [
      { mistake: "Running `df.dropna()` with no arguments—deleting half your dataset because one optional column had blanks!", fix: "Always pass `subset=['critical_col']` to `dropna()`." },
    ],
    practiceExercise: {
      prompt: "How do you count the total missing values in each column of `df`?",
      hint: "Combine `.isna()` and `.sum()`.",
      solution: "`df.isna().sum()`",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Over-Dropping Rows",
      prompt: "A 10,000-row table has 4,000 blank `middle_name` cells. An analyst runs `df = df.dropna()`. What happened?",
      options: [
        "4,000 valid customer rows were deleted unnecessarily!",
        "Only the `middle_name` column was deleted",
        "Blanks turned into 'Unknown'",
      ],
      correctIndex: 0,
      revealExplanation: "`df.dropna()` without `subset` drops ANY row with ANY blank cell.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which Pandas method fills missing values with a chosen value?",
        options: ["fillna()", "dropna()", "isna()"],
        correctIndex: 0,
        explanation: "`fillna()` replaces `NaN` with your specified value.",
      },
    ],
    keyTakeaways: [
      "Always start with `df.isna().sum()`.",
      "Use `fillna()` for safe defaults and `dropna(subset=[...])` selectively.",
    ],
  },
  {
    id: "py-14",
    slug: "grouping-and-aggregation-pandas",
    subjectId: "python",
    title: "Grouping & Aggregation in Pandas",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "`df.groupby()` is Pandas's version of SQL `GROUP BY` and Excel PivotTables. It splits data into groups, computes sums/averages/counts, and combines them into a clean summary table.",
    whyItMatters:
      "You will use `groupby()` in almost every Python exploratory analysis to compare regions, products, or months.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Computing total revenue, order count, and average order value per `category` in one clean block.",
    },
    visual: {
      type: "flow",
      title: "Split – Apply – Combine",
      caption: "How `groupby()` works under the hood.",
      items: [
        { label: "1. Split", detail: "Divide rows by `category`" },
        { label: "2. Apply", detail: "Compute `sum`, `mean`, `count`", highlight: true },
        { label: "3. Combine", detail: "Return a clean summary DataFrame" },
      ],
    },
    stepByStep: [
      { stepTitle: "Single aggregation", detail: "`df.groupby('region')['sales'].sum().reset_index()`" },
      { stepTitle: "Multiple named aggregations", detail: "Use `.agg(total=('sales','sum'), orders=('id','count'))`." },
    ],
    practicalExample: {
      title: "Multi-Metric Summary with `.groupby().agg()`",
      language: "python",
      code: `summary = (
    df.groupby("category", as_index=False)
      .agg(
          total_sales=("revenue", "sum"),
          avg_order=("revenue", "mean"),
          orders=("order_id", "nunique")
      )
      .sort_values("total_sales", ascending=False)
)`,
      explanation: "`as_index=False` keeps `category` as a normal column, ready for plotting or CSV export.",
    },
    commonMistakes: [
      { mistake: "Forgetting `as_index=False` or `.reset_index()`, leaving group names trapped in the index.", fix: "Pass `as_index=False` inside `groupby()`." },
    ],
    practiceExercise: {
      prompt: "Write a Pandas line to find the average `price` per `brand` in `df`.",
      hint: "`df.groupby('brand')['price'].mean()`",
      solution: "`df.groupby('brand', as_index=False)['price'].mean()`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Unique Count in Agg",
      prompt: "Inside `.agg()`, which function counts unique customers (like SQL `COUNT(DISTINCT)`)?",
      options: ["'count'", "'nunique'", "'sum'"],
      correctIndex: 1,
      revealExplanation: "`'nunique'` counts unique non-null values.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does `as_index=False` do in `df.groupby('region', as_index=False)`?",
        options: [
          "Keeps `region` as a regular column instead of making it the row index",
          "Deletes the `region` column",
          "Sorts descending",
        ],
        correctIndex: 0,
        explanation: "Keeping group keys as columns makes charting and merging much easier.",
      },
    ],
    keyTakeaways: [
      "`groupby().agg()` builds SQL/PivotTable summaries in Python.",
      "Use `as_index=False` and `'nunique'` for clean, accurate tables.",
    ],
  },
  {
    id: "py-15",
    slug: "data-visualisation-matplotlib-seaborn",
    subjectId: "python",
    title: "Data Visualisation (Matplotlib & Seaborn)",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "**Matplotlib** is Python's foundational plotting library (full control over titles, axes, sizes). **Seaborn** sits on top of Matplotlib and makes statistical charts—barplots, histograms, boxplots, heatmaps—look great in one line.",
    whyItMatters:
      "Visualising distributions, correlations, and trends in Python lets you spot anomalies in seconds during EDA.",
    realLifeExample: {
      industry: "Sales",
      scenario:
        "Plotting a Seaborn barplot of Revenue by Category and a heatmap of feature correlations in 6 lines of code.",
    },
    visual: {
      type: "comparison",
      title: "Which Seaborn Chart to Pick?",
      caption: "Match the chart to the question.",
      items: [
        { label: "sns.barplot()", detail: "Compare categories (Sales by Region).", highlight: true },
        { label: "sns.lineplot()", detail: "Trends over time (Monthly Revenue)." },
        { label: "sns.histplot() / boxplot()", detail: "Distribution & outliers." },
        { label: "sns.scatterplot() / heatmap()", detail: "Correlations between numbers.", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Set figure size", detail: "`plt.figure(figsize=(8, 4))`" },
      { stepTitle: "Draw Seaborn chart", detail: "`sns.barplot(data=summary, x='category', y='total_sales')`" },
      { stepTitle: "Add title & show", detail: "`plt.title('Sales by Category'); plt.tight_layout(); plt.show()`" },
    ],
    practicalExample: {
      title: "Clean Bar Chart with Matplotlib + Seaborn",
      language: "python",
      code: `import matplotlib.pyplot as plt
import seaborn as sns

plt.figure(figsize=(8, 4))
sns.barplot(data=summary, x="category", y="total_sales", color="#10B981")
plt.title("Total Sales by Category")
plt.xlabel("")
plt.ylabel("Revenue ($)")
plt.tight_layout()
plt.show()`,
      explanation: "Using one clean brand colour (`#10B981`) looks far more professional than default rainbow bars.",
    },
    commonMistakes: [
      { mistake: "Leaving overlapping x-axis labels or missing chart titles.", fix: "Use `plt.xticks(rotation=30)` and `plt.tight_layout()`." },
    ],
    practiceExercise: {
      prompt: "Which Seaborn function would you use to visualise the distribution of `customer_age`?",
      hint: "Histogram!",
      solution: "`sns.histplot(data=df, x='customer_age')`",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Chart Selection",
      prompt: "You want to plot a correlation matrix (`df.corr()`) with colour intensity. Which Seaborn function is best?",
      options: ["sns.heatmap(df.corr(), annot=True)", "sns.histplot()", "sns.pie()"],
      correctIndex: 0,
      revealExplanation: "`sns.heatmap(..., annot=True)` draws a colour-coded correlation grid with numbers.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "How do Matplotlib and Seaborn relate?",
        options: [
          "Seaborn is built on top of Matplotlib to make statistical charts simpler and prettier",
          "They are incompatible databases",
          "Matplotlib is only for 3D games",
        ],
        correctIndex: 0,
        explanation: "Seaborn wraps Matplotlib with cleaner defaults and DataFrame support.",
      },
    ],
    keyTakeaways: [
      "Use Seaborn for fast, clean statistical charts and Matplotlib for labels/sizing.",
      "Always include clear titles, axis units, and `plt.tight_layout()`.",
    ],
  },
  {
    id: "py-16",
    slug: "practical-analysis-projects",
    subjectId: "python",
    title: "Practical Python Analysis Projects",
    level: "Advanced",
    estimatedMinutes: 9,
    simpleIntro:
      "A complete Python analysis project brings everything together: loading raw CSVs, cleaning nulls/types, engineering new KPI columns, grouping insights, and plotting clear charts.",
    whyItMatters:
      "Having 2–3 clean Jupyter Notebooks on GitHub proves to employers you can handle real messy datasets end-to-end.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Analysing 100k online orders to discover which product categories have high sales but negative profit due to heavy discounting.",
    },
    visual: {
      type: "flow",
      title: "End-to-End Python Notebook Structure",
      caption: "Organise every analysis notebook into 5 clear sections.",
      items: [
        { label: "1. Setup & Load", detail: "Import pandas/seaborn, inspect `.info()`" },
        { label: "2. Clean & Validate", detail: "Duplicates, nulls, dates, types", highlight: true },
        { label: "3. Feature Engineering", detail: "Add `profit`, `margin`, `month`" },
        { label: "4. EDA & Grouping", detail: "`groupby()` tables + Seaborn charts", highlight: true },
        { label: "5. Key Takeaways", detail: "3–5 markdown bullets with recommendations" },
      ],
    },
    stepByStep: [
      { stepTitle: "Document with Markdown cells", detail: "Explain WHY you are running each step, not just code." },
      { stepTitle: "Export clean data", detail: "Save the cleaned DataFrame so Power BI can connect to it too!" },
    ],
    practicalExample: {
      title: "Feature Engineering + Monthly Trend",
      language: "python",
      code: `df["month"] = df["order_date"].dt.to_period("M").astype(str)
df["profit"] = df["sales"] - df["cost"]
monthly = df.groupby("month", as_index=False)[["sales", "profit"]].sum()`,
      explanation: "`.dt.to_period('M')` extracts `YYYY-MM` cleanly for chronological grouping.",
    },
    commonMistakes: [
      { mistake: "Submitting a notebook full of unlabelled charts and zero written conclusions.", fix: "Always end every notebook with a 'Key Findings & Business Recommendations' section." },
    ],
    practiceExercise: {
      prompt: "In Pandas, if `df['order_date']` is a datetime column, how do you extract the Year?",
      hint: "Use the `.dt` accessor.",
      solution: "`df['order_date'].dt.year`",
    },
    interactiveActivity: {
      type: "order-steps",
      title: "Notebook Workflow Order",
      prompt: "Review the clean 4-stage flow for a portfolio Python notebook:",
      steps: [
        "Load raw CSV & inspect shape/dtypes",
        "Clean duplicates, nulls, and dates",
        "Compute KPIs & groupby summaries",
        "Plot Seaborn charts & write business recommendations",
      ],
      revealExplanation: "Following this structure makes your GitHub notebooks easy for recruiters to read.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which Pandas accessor extracts year, month, or day name from a datetime column?",
        options: [".dt", ".str", ".loc"],
        correctIndex: 0,
        explanation: "`.dt` provides datetime properties like `.dt.year` and `.dt.month`.",
      },
    ],
    keyTakeaways: [
      "Structure notebooks clearly: Load -> Clean -> Engineer -> Analyse -> Recommend.",
      "Use `.dt` for dates and Markdown cells to tell the story.",
    ],
  },
];
