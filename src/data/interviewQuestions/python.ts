import { InterviewQuestion } from "@/utils/types";

export const PYTHON_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "python/python-installation-and-environment": [
    {
      id: "iq-py-1-1",
      question:
        "Why should a Data Analyst use virtual environments (`venv` or Conda) instead of installing all Python packages globally, and why are notebooks like Jupyter popular for analysis?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Reproducibility, avoiding dependency conflicts across projects, and knowing when notebooks shine vs standalone `.py` scripts.",
      sampleAnswer:
        "Installing packages globally causes version conflicts—for instance, an older reporting script might break if a newer project upgrades `pandas` or `openpyxl`. A virtual environment (`python -m venv .venv` or Conda) isolates each project's exact package versions, and `pip freeze > requirements.txt` makes the analysis reproducible for teammates.\n\nFor exploratory analysis, notebooks (Jupyter, VS Code, or Google Colab) are ideal because cell-by-cell execution (`Shift + Enter`) lets us inspect DataFrames, summary tables, and Seaborn charts inline alongside Markdown explanations. When an analysis becomes a scheduled daily pipeline, I move the reusable logic into clean `.py` scripts.",
      keyPoints: [
        "Virtual environments isolate project dependencies and prevent version clashes.",
        "Pinning versions via `requirements.txt` ensures teammates get identical results.",
        "Notebooks excel at interactive EDA and storytelling; `.py` modules excel at scheduled automation.",
      ],
      quickCheck: {
        prompt: "What problem does creating a dedicated virtual environment (`python -m venv .venv`) solve?",
        options: [
          "It prevents package version updates in one project from breaking another project",
          "It doubles the RAM available to Pandas",
          "It automatically converts Python scripts into SQL queries",
        ],
        correctIndex: 0,
        explanation:
          "Virtual environments give each project its own isolated Python packages and versions.",
      },
    },
    {
      id: "iq-py-1-2",
      question:
        "Which core Python libraries make up a standard Data Analyst environment, and what role does each play?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear mental map of the Python data stack (`pandas`, `numpy`, `matplotlib`/`seaborn`, `openpyxl`/`sqlalchemy`) and standard import aliases.",
      sampleAnswer:
        "A typical Data Analyst toolkit includes:\n- `pandas` (`import pandas as pd`) for loading, cleaning, joining, and aggregating tabular DataFrames.\n- `numpy` (`import numpy as np`) for fast vectorised math, arrays, and `np.where` conditional logic.\n- `matplotlib.pyplot` (`plt`) and `seaborn` (`sns`) for charts, distributions, and heatmaps.\n- `openpyxl` or `sqlalchemy` when reading/writing formatted Excel workbooks or querying SQL databases directly from Python.",
      keyPoints: [
        "`pandas` (`pd`) handles DataFrames; `numpy` (`np`) powers numerical array computation.",
        "`matplotlib` and `seaborn` handle exploratory and presentation charts.",
        "Standard aliases (`pd`, `np`, `plt`, `sns`) keep notebooks readable across teams.",
      ],
      quickCheck: {
        prompt: "Which import convention is standard across almost every Python data analytics codebase?",
        options: [
          "import pandas as pd; import numpy as np",
          "import pandas as pnd; import numpy as num",
          "from pandas import all_tables",
        ],
        correctIndex: 0,
        explanation:
          "`pd` for pandas and `np` for numpy are universal community conventions.",
      },
    },
  ],

  "python/variables-and-data-types": [
    {
      id: "iq-py-2-1",
      question:
        "You load a sales export and notice `revenue` was read as text (`str`) instead of a number (`float`). What fails if you leave it as `str`, and how do you inspect and fix types in Python?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Knowing `type()`, string concatenation vs numeric addition, and safe casting with `int()` / `float()`.",
      sampleAnswer:
        "If numeric values are stored as strings, `'100' + '50'` concatenates to `'10050'` instead of adding to `150`, and comparisons like `'90' > '100'` evaluate alphabetically as `True`!\n\nI check types with `type(val)` (or `df.dtypes` in Pandas), strip formatting like currency symbols if needed, and cast explicitly:\n\nrevenue = float('1250.50')\norders = int('25')\naov = revenue / orders\nprint(f'AOV: ${aov:.2f}')  # AOV: $50.02\n\nChecking types immediately after ingestion prevents silent calculation or sorting bugs downstream.",
      keyPoints: [
        "`+` on strings concatenates rather than adds; string comparisons sort lexicographically.",
        "Inspect types with `type(x)` and cast using `int()`, `float()`, or `str()`.",
        "Use f-strings (`f'{val:.1%}'`) to format clean numeric KPIs for reporting.",
      ],
      quickCheck: {
        prompt: "What does `'25' + '5'` evaluate to in Python?",
        options: ["'255'", "30", "TypeError"],
        correctIndex: 0,
        explanation:
          "Both operands are strings (`str`), so `+` concatenates them into `'255'`.",
      },
    },
    {
      id: "iq-py-2-2",
      question:
        "What is the difference between `int`, `float`, `str`, and `bool` in Python, and why does Python's `/` operator always return a `float`?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Solid fundamentals: understanding dynamic typing, true division `/` vs floor division `//`, and Boolean values (`True`/`False`).",
      sampleAnswer:
        "Python's four everyday scalar types are `int` (whole numbers like `42`), `float` (decimals like `0.15`), `str` (quoted text like `'West'`), and `bool` (`True` or `False`, always capitalised).\n\nUnlike SQL engines where `5 / 2` truncates to `2`, Python 3's `/` operator performs true floating-point division so `10 / 2` returns `5.0` (`float`) and `5 / 2` returns `2.5`—preventing silent rounding loss in KPI ratios. If you explicitly want integer floor division, Python provides `//` (`5 // 2 == 2`).",
      keyPoints: [
        "Core types: `int`, `float`, `str`, `bool`.",
        "Python's `/` always returns a `float`; `//` performs floor division.",
        "Variables use `snake_case` naming and cannot start with a digit or contain spaces.",
      ],
      quickCheck: {
        prompt: "What is `type(10 / 2)` in Python 3?",
        options: ["float", "int", "str"],
        correctIndex: 0,
        explanation:
          "True division `/` in Python 3 always returns a `float` (`5.0`), even when numbers divide evenly.",
      },
    },
  ],

  "python/strings-numbers-and-booleans": [
    {
      id: "iq-py-3-1",
      question:
        "Write a quick Python snippet to clean a messy currency string like `'  $1,450.75  '` into a usable `float`, and explain each method you chained.",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Fluency with `.strip()`, `.replace()`, method chaining, and converting to `float`.",
      sampleAnswer:
        "I chain string cleaning methods from left to right before casting to `float`:\n\nraw_price = '  $1,450.75  '\nclean_price = float(\n    raw_price.strip().replace('$', '').replace(',', '')\n)\nprint(clean_price)  # 1450.75\n\nHere `.strip()` removes leading/trailing spaces, the first `.replace('$', '')` strips the dollar sign, the second `.replace(',', '')` removes thousand separators, and `float()` converts the clean text `'1450.75'` into a number ready for arithmetic.",
      keyPoints: [
        "`.strip()` removes outer whitespace (and newlines/tabs).",
        "`.replace(old, new)` removes symbols like `$` and `,` before numeric casting.",
        "Strings are immutable in Python, so chained methods return a new cleaned string.",
      ],
      quickCheck: {
        prompt: "What does `'  north_america \n'.strip().title()` return?",
        options: ["'North_America'", "'  North_America '", "'NORTH_AMERICA'"],
        correctIndex: 0,
        explanation:
          "`.strip()` removes leading/trailing spaces and `\n`, and `.title()` capitalises the start of each word boundary.",
      },
    },
    {
      id: "iq-py-3-2",
      question:
        "Explain the difference between `=` vs `==`, and between `is` vs `==` in Python—especially when checking for `None`.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Precision on assignment (`=`), value equality (`==`), and identity comparison (`is None`).",
      sampleAnswer:
        "Single `=` assigns a value to a variable (`status = 'Paid'`), whereas double `==` checks whether two values are equal and returns a Boolean (`True` or `False`).\n\nMeanwhile, `==` compares values, while `is` checks whether two references point to the exact same object in memory. In Python, `None` is a singleton object, so PEP 8 style and safe code always check `if value is None:` or `if value is not None:` rather than `== None`.",
      keyPoints: [
        "`=` is assignment; `==` is value comparison returning `bool`.",
        "Use `is None` / `is not None` when testing for Python's `None`.",
        "Combine Boolean tests with `and`, `or`, and `not` (or `&`, `|`, `~` in Pandas).",
      ],
      quickCheck: {
        prompt: "What is the result of `(10 > 5) and not (3 == 3)`?",
        options: ["False", "True", "None"],
        correctIndex: 0,
        explanation:
          "`10 > 5` is `True`, `3 == 3` is `True` so `not (3 == 3)` is `False`, and `True and False` evaluates to `False`.",
      },
    },
    {
      id: "iq-py-3-3",
      question:
        "How do `.split()` and `.join()` help when cleaning multi-part text fields like `'Austin, TX'` or tags in Python?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Practical text-parsing skills for splitting composite fields and reassembling clean lists.",
      sampleAnswer:
        "`.split(',')` breaks a string into a list of substrings on a delimiter, while `','.join(items)` stitches a list back into one formatted string. For example:\n\nlocation = 'Austin, TX'\ncity, state = [part.strip() for part in location.split(',')]\nprint(city, state)  # Austin TX\n\nThis is especially handy when parsing delimited tags, filenames, or `'City, State'` fields before loading into a table.",
      keyPoints: [
        "`text.split(delim)` splits a string into a list.",
        "`delim.join(list_of_strs)` joins strings back together cleanly.",
        "Always `.strip()` split parts to avoid leftover leading spaces.",
      ],
    },
  ],

  "python/lists-tuples-sets-and-dictionaries": [
    {
      id: "iq-py-4-1",
      question:
        "Compare Python Lists, Tuples, Sets, and Dictionaries, and give a real Data Analyst use case for each.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding mutability, ordering, uniqueness, and key-value lookup speed across the four built-in containers.",
      sampleAnswer:
        "- **List `['a', 'b']`**: ordered and mutable. I use lists to hold selected Pandas columns (`df[['order_id', 'sales']]`) or filenames to loop over.\n- **Tuple `('2026-01-01', '2026-03-31')`**: ordered and immutable. Great for fixed coordinates, date ranges, or `df.shape` returning `(rows, cols)`.\n- **Set `{'US', 'CA'}`**: unordered and automatically stores unique items only, with `O(1)` membership lookup. Ideal for finding unique categories or comparing expected vs actual column names (`set(expected) - set(df.columns)`).\n- **Dictionary `{'TX': 'Texas'}`**: fast key-to-value lookup pairs. Essential for renaming Pandas columns (`df.rename(columns=col_map)`), mapping state codes, or specifying `.agg()` rules.",
      keyPoints: [
        "Lists `[]`: ordered, editable sequences; Tuples `()`: ordered, locked sequences.",
        "Sets `{}`: unique items and fast membership/difference checks.",
        "Dictionaries `{k: v}`: key-value mappings used constantly in Pandas for renaming and recoding.",
      ],
      quickCheck: {
        prompt: "You want to check which required columns are missing from `df.columns` cleanly. Which data structure makes set difference (`required - actual`) trivial?",
        options: ["Set", "Tuple", "Float"],
        correctIndex: 0,
        explanation:
          "Sets support instant difference checks: `set(required_cols) - set(df.columns)` returns any missing columns.",
      },
    },
    {
      id: "iq-py-4-2",
      question:
        "Why is looking up a value in a Dictionary (`dict.get()`) or Set much faster than scanning a List, and how do you avoid `KeyError` on missing dictionary keys?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Awareness of hash-table `O(1)` lookup vs linear `O(n)` list scan, and defensive `.get(key, default)` usage.",
      sampleAnswer:
        "Dictionaries and Sets use hash tables, so checking `id in valid_ids` or looking up `state_map[code]` takes constant `O(1)` time even with a million entries—whereas checking `id in valid_list` scans item by item (`O(n)`).\n\nWhen mapping messy data with a dictionary, direct bracket access `state_map['ZZ']` crashes with a `KeyError` if `'ZZ'` isn't in the map. Using `.get()` provides a safe fallback:\n\nstate_map = {'TX': 'Texas', 'FL': 'Florida'}\nclean_state = state_map.get(raw_code, 'Other')\n\nIn Pandas, `df['state'].map(state_map).fillna('Other')` applies the exact same idea safely.",
      keyPoints: [
        "Sets and Dicts offer `O(1)` hash-based lookups vs `O(n)` scans in Lists.",
        "Use `my_dict.get(key, default)` instead of `my_dict[key]` when unknown keys may appear.",
      ],
      quickCheck: {
        prompt: "Given `tier_map = {'A': 'Gold', 'B': 'Silver'}`, what does `tier_map.get('C', 'Standard')` return?",
        options: ["'Standard'", "None", "KeyError"],
        correctIndex: 0,
        explanation:
          "`.get(key, default)` returns `'Standard'` cleanly instead of raising a `KeyError` when `'C'` is absent.",
      },
    },
    {
      id: "iq-py-4-3",
      question:
        "Explain Python list slicing (`items[1:4]`, `items[-1]`) and a common pitfall when copying a list (`b = a`).",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "0-based indexing, exclusive stop index in slicing, negative indexing, and reference aliasing vs `.copy()`.",
      sampleAnswer:
        "Python lists are 0-indexed, and slices `items[start:stop]` include `start` and exclude `stop`. So `cols = ['id', 'date', 'city', 'sales']` gives `cols[0] == 'id'`, `cols[-1] == 'sales'`, and `cols[1:3] == ['date', 'city']`.\n\nA subtle pitfall is writing `backup = cols`: both variables point to the same list in memory, so `cols.append('profit')` mutates `backup` too! Always use `backup = cols.copy()` when you want an independent copy.",
      keyPoints: [
        "Slices `[start:stop]` include `start` and stop before `stop`; `[-1]` gets the last item.",
        "`b = a` creates an alias to the same list; use `a.copy()` for an independent copy.",
      ],
    },
  ],

  "python/conditions-and-loops": [
    {
      id: "iq-py-5-1",
      question:
        "How would you automate loading and combining 12 monthly CSV files from a folder using a Python `for` loop?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Practical automation pattern: looping over file paths, appending DataFrames to a list, and calling `pd.concat(..., ignore_index=True)` once at the end.",
      sampleAnswer:
        "Rather than manually copy-pasting 12 CSVs in Excel, I collect file paths (e.g., via `glob`), read each CSV inside a `for` loop, optionally tag the source filename, and concatenate them once after the loop:\n\nimport glob\nimport pandas as pd\n\nframes = []\nfor path in sorted(glob.glob('data/sales_2026_*.csv')):\n    monthly_df = pd.read_csv(path)\n    monthly_df['source_file'] = path\n    frames.append(monthly_df)\n\nmaster_df = pd.concat(frames, ignore_index=True)\n\nCollecting into a list and calling `pd.concat` once is much faster than calling `pd.concat` inside every loop iteration.",
      keyPoints: [
        "Use `for` loops to automate batch file ingestion cleanly.",
        "Append DataFrames to a Python list and `pd.concat(frames, ignore_index=True)` once outside the loop.",
        "Always verify total row count (`master_df.shape`) matches the sum of monthly files.",
      ],
      quickCheck: {
        prompt: "Why is it better to append DataFrames to a list inside a loop and call `pd.concat(frames)` once at the end, rather than concatenating inside every iteration?",
        options: [
          "Concatenating once avoids repeatedly copying the growing DataFrame in memory on every loop step",
          "`pd.concat` only accepts two DataFrames inside a loop",
          "Appending to a list automatically removes duplicate rows",
        ],
        correctIndex: 0,
        explanation:
          "Repeatedly concatenating inside a loop copies all existing rows each iteration (`O(n^2)` memory work); a single `pd.concat(frames)` at the end is `O(n)`.",
      },
    },
    {
      id: "iq-py-5-2",
      question:
        "Compare `if / elif / else` ordering rules and explain when a `for` loop in Python should be replaced by vectorised Pandas/NumPy operations.",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Top-to-bottom short-circuiting in `if/elif` plus performance awareness (use loops for files/columns, not millions of DataFrame rows).",
      sampleAnswer:
        "Just like SQL `CASE`, Python's `if / elif / else` stops at the first `True` condition—so thresholds like `if spend >= 1000: ... elif spend >= 200:` must be ordered consistently from strictest to broadest.\n\nWhile `for` loops are great for iterating over 12 files, 20 column names, or API pages, looping row-by-row over a 500,000-row DataFrame (`iterrows()`) is very slow in Python. For row-level calculations, I replace loops with vectorised Pandas arithmetic, `np.where()`, or `np.select()`.",
      keyPoints: [
        "`if / elif / else` short-circuits at the first matching branch.",
        "Use `for` loops over files, columns, or configurations—not millions of DataFrame rows.",
        "Vectorised NumPy/Pandas operations run orders of magnitude faster than row loops.",
      ],
      quickCheck: {
        prompt: "When iterating over 15 columns to strip whitespace, is a `for col in text_cols:` loop good practice?",
        options: [
          "Yes—looping over a small list of column names while applying vectorised `.str.strip()` per column is clean and fast",
          "No—Python forbids looping over column names",
          "Only if you convert the DataFrame to a Tuple first",
        ],
        correctIndex: 0,
        explanation:
          "Looping over 15 columns and running vectorised `.str.strip()` on each column is clean, readable, and very fast.",
      },
    },
  ],

  "python/functions": [
    {
      id: "iq-py-6-1",
      question:
        "Why do analysts write reusable Python functions with `def` and `return`, and what bug happens if you use `print()` instead of `return`?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear distinction between returning a value vs printing to stdout (`None` return bug), plus DRY (Don't Repeat Yourself) code hygiene.",
      sampleAnswer:
        "Wrapping repeated logic—like currency parsing or safe margin calculation—in a `def` function prevents copy-paste bugs and lets you fix a rule in one place rather than ten notebook cells.\n\nA classic beginner bug is ending a function with `print(result)` instead of `return result`. `print()` only displays text on screen and causes the function to return `None`. When you later assign `df['margin'] = df.apply(...)` or `x = calc_margin(100, 60)`, everything becomes `None`.\n\nA clean function always guards edge cases and uses `return`:\n\ndef calc_margin(revenue, cost):\n    if not revenue:\n        return 0.0\n    return (revenue - cost) / revenue",
      keyPoints: [
        "`return` hands the computed value back to the caller; omitting `return` returns `None`.",
        "Include defensive checks (like zero-division guards) inside shared helper functions.",
        "Functions keep notebooks modular and testable.",
      ],
      quickCheck: {
        prompt: "Given `def double(x): print(x * 2)` (no `return`), what does `result = double(10)` store in `result`?",
        options: ["None", "20", "'20'"],
        correctIndex: 0,
        explanation:
          "Without an explicit `return` statement, every Python function returns `None`.",
      },
    },
    {
      id: "iq-py-6-2",
      question:
        "When should you use a named `def` function vs a `lambda` expression with Pandas `.apply()`—and when should you avoid `.apply()` altogether?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding `lambda` for tiny 1-line callbacks, `def` for multi-branch logic, and preferring vectorised ops over `.apply(axis=1)`.",
      sampleAnswer:
        "A `lambda` is an anonymous one-line function (`lambda x: x.strip().lower()`), handy for simple one-off rules inside `.apply()` or `sorted()`. Whenever logic needs multiple `if/elif` branches, error handling, or reuse across cells, a named `def` function with a clear name and docstring is much easier to read and test.\n\nEven more importantly, in Pandas I avoid `df.apply(func, axis=1)` on large datasets when a vectorised alternative exists—for example, using `np.where()` or `df['a'] / df['b']` instead of row-wise `.apply()`, which essentially runs a slow Python loop under the hood.",
      keyPoints: [
        "Use `lambda` only for short, single-expression callbacks; use `def` for anything multi-step or reused.",
        "Row-wise `df.apply(..., axis=1)` is a Python loop—prefer vectorised Pandas/NumPy operations whenever possible.",
      ],
      quickCheck: {
        prompt: "Which approach is fastest on a 500,000-row DataFrame to flag orders with `amount >= 100`?",
        options: [
          "`np.where(df['amount'] >= 100, 'High', 'Low')`",
          "`df.apply(lambda row: 'High' if row['amount'] >= 100 else 'Low', axis=1)`",
          "A `for i in range(len(df)):` loop updating each cell",
        ],
        correctIndex: 0,
        explanation:
          "`np.where` runs vectorised in compiled C and is dramatically faster than row-wise `.apply(axis=1)` or Python loops.",
      },
    },
  ],

  "python/list-comprehensions": [
    {
      id: "iq-py-7-1",
      question:
        "Show how a Data Analyst uses a list comprehension to standardise messy DataFrame column names in one line.",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Clean comprehension syntax `[expr for x in iterable]` applied to a real data prep task.",
      sampleAnswer:
        "Messy CSV exports often arrive with leading spaces, mixed case, and spaces in column headers like `' Order Date '` or `'Unit Price($)'`. A list comprehension standardises every header to clean `snake_case` in one readable line:\n\ndf.columns = [\n    col.strip().lower().replace(' ', '_').replace('($)', '')\n    for col in df.columns\n]\n\nThis turns `' Order Date '` into `'order_date'` and `'Unit Price($)'` into `'unit_price'`, making downstream `df['order_date']` references predictable.",
      keyPoints: [
        "Syntax: `[transform(item) for item in collection]`.",
        "Standardising `df.columns` with a comprehension is a staple first step in Pandas cleaning.",
        "Comprehensions are concise and generally faster than `.append()` loops.",
      ],
      quickCheck: {
        prompt: "What does `[c for c in ['sales_jan', 'cost_jan', 'sales_feb'] if c.startswith('sales')]` return?",
        options: [
          "['sales_jan', 'sales_feb']",
          "['sales_jan', 'cost_jan', 'sales_feb']",
          "[True, False, True]",
        ],
        correctIndex: 0,
        explanation:
          "Adding `if condition` at the end filters the list, keeping only elements starting with `'sales'`.",
      },
    },
    {
      id: "iq-py-7-2",
      question:
        "What is the difference in syntax between filtering `[x for x in nums if x > 0]` and an inline conditional transformation `[x if x > 0 else 0 for x in nums]`?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowing `if` at the end filters items out, whereas `if ... else ...` before `for` transforms every item.",
      sampleAnswer:
        "Putting `if` at the END (`[x for x in nums if x > 0]`) acts as a filter—it drops negative numbers and shortens the list. Putting `if ... else ...` BEFORE `for` (`[x if x > 0 else 0 for x in nums]`) is a ternary expression—it keeps every element in the list and replaces negatives with `0`.\n\nIf a comprehension ever needs nested loops or complex `if/else` chains, I switch back to a regular `for` loop or helper function so teammates can read it easily.",
      keyPoints: [
        "`[x for x in items if cond]` filters items; `[a if cond else b for x in items]` transforms every item.",
        "Never sacrifice readability for a clever 3-line nested comprehension.",
      ],
      quickCheck: {
        prompt: "What does `[x if x >= 0 else 0 for x in [10, -5, 20]]` produce?",
        options: ["[10, 0, 20]", "[10, 20]", "[True, False, True]"],
        correctIndex: 0,
        explanation:
          "The ternary `x if x >= 0 else 0` runs for every element, clamping `-5` to `0` while keeping the list length at 3.",
      },
    },
  ],

  "python/file-handling": [
    {
      id: "iq-py-8-1",
      question:
        "What common problems occur when loading real-world CSV or Excel files with `pd.read_csv()` / `pd.read_excel()`, and which parameters solve them?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Practical experience with encodings, date parsing, thousand separators, leading zeros on ZIP/ID codes, and multi-sheet Excel files.",
      sampleAnswer:
        "Real exports are rarely clean plain CSVs. Here are the parameters I reach for most often:\n- Leading zeros dropped from ZIP codes or SKUs (`'02138'` turning into `2138`): pass `dtype={'zip_code': str, 'sku': str}`.\n- Dates read as plain strings: pass `parse_dates=['order_date']`.\n- Encoding crashes (`UnicodeDecodeError`) from Windows/Excel exports: pass `encoding='utf-8-sig'` or `encoding='latin1'`.\n- Semicolon/tab delimiters or metadata banner rows: pass `sep=';'` or `skiprows=2`.\n- Multi-sheet Excel workbooks: pass `sheet_name='Q4_Sales'` to `pd.read_excel()`.\n\nAnd when exporting cleaned data back out, I always pass `index=False` so Pandas doesn't add an unwanted `Unnamed: 0` row-number column.",
      keyPoints: [
        "Preserve leading zeros on IDs/ZIPs with `dtype={'col': str}` at load time.",
        "Handle encoding (`encoding='latin1'`/`'utf-8-sig'`), delimiters (`sep`), and dates (`parse_dates`).",
        "Always export with `df.to_csv('clean.csv', index=False)`.",
      ],
      followUpTip:
        "Mentioning `dtype={'zip_code': str}` to preserve leading zeros is a classic practical detail interviewers appreciate.",
      quickCheck: {
        prompt: "You export `df.to_csv('clean.csv')` and notice an extra `Unnamed: 0` column when reading it back in Excel or Pandas. Which argument fixes this?",
        options: ["index=False", "header=False", "encoding='utf-8'"],
        correctIndex: 0,
        explanation:
          "By default, `to_csv()` writes the DataFrame row index as the first column; `index=False` omits it.",
      },
    },
    {
      id: "iq-py-8-2",
      question:
        "Why is `with open('config.json', 'r') as f:` preferred over `f = open('config.json', 'r')`, and how do you handle nested JSON data in analytics?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Context-manager safety (`with` auto-closes files even on exceptions) plus flattening JSON with `json.load()` / `pd.json_normalize()`.",
      sampleAnswer:
        "The `with` statement is a context manager that guarantees the file handle is closed automatically as soon as the indented block exits—even if an exception occurs mid-read—preventing file locks or memory leaks.\n\nFor API or JSON exports:\n\nimport json\nimport pandas as pd\n\nwith open('orders.json', 'r', encoding='utf-8') as f:\n    raw_data = json.load(f)\n\ndf = pd.json_normalize(raw_data, sep='_')\n\n`pd.json_normalize()` flattens nested JSON dictionaries (like `customer.city` -> `customer_city`) straight into a clean tabular DataFrame.",
      keyPoints: [
        "`with open(...)` automatically closes the file safely, even if errors happen.",
        "`json.load(f)` parses JSON files into Python dicts/lists.",
        "`pd.json_normalize()` flattens nested JSON records into table columns.",
      ],
      quickCheck: {
        prompt: "Which Pandas helper flattens nested JSON objects (like `{'customer': {'city': 'Austin'}}`) into tabular columns (`customer.city`)?",
        options: ["pd.json_normalize()", "pd.read_csv()", "pd.melt()"],
        correctIndex: 0,
        explanation:
          "`pd.json_normalize()` recursively unpacks nested dictionaries into flat DataFrame columns.",
      },
    },
    {
      id: "iq-py-8-3",
      question:
        "How would you read a 4 GB CSV file in Python without running out of memory?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Pragmatic memory-saving options: `usecols`, `dtype` downcasting, `chunksize`, or switching to Parquet/SQL.",
      sampleAnswer:
        "Before loading the entire 4 GB file into RAM, I reduce its footprint in three ways: first, pass `usecols=['order_id', 'date', 'amount']` to load only the columns I actually need; second, pass compact `dtype`s (e.g., `category` for low-cardinality strings or `float32`); and third, stream the file in batches using `chunksize=100_000` in `pd.read_csv()`, filtering or aggregating each chunk before combining. Longer-term, converting raw CSVs to Parquet or loading into DuckDB/SQL makes repeated queries much faster.",
      keyPoints: [
        "Load only needed columns with `usecols` and specify efficient `dtype`s.",
        "Process oversized files incrementally with `pd.read_csv(..., chunksize=100_000)`.",
      ],
    },
  ],

  "python/numpy": [
    {
      id: "iq-py-9-1",
      question:
        "What is vectorisation in NumPy, and why is it dramatically faster than looping over Python lists?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding homogeneous contiguous memory and C-level array operations vs Python per-element interpreter overhead.",
      sampleAnswer:
        "A standard Python list stores pointers to scattered objects of mixed types, so looping over a million prices checks object types one by one in interpreted Python.\n\nA NumPy `ndarray` stores numbers of one uniform type in a contiguous block of memory. Vectorised operations like `prices * 0.9` run inside pre-compiled C loops across the entire array at once without Python loop overhead—often 20x to 100x faster and in one clean line:\n\nimport numpy as np\nprices = np.array([100.0, 250.0, 400.0])\ndiscounted = prices * 0.9  # array([90., 225., 360.])",
      keyPoints: [
        "NumPy arrays hold homogeneous data in contiguous memory, enabling compiled C-speed math.",
        "Vectorisation eliminates slow Python `for` loops over rows/elements.",
        "Broadcasting lets a single scalar (`* 0.9`) or 1D array apply cleanly across arrays.",
      ],
      quickCheck: {
        prompt: "What is the difference between `[1, 2, 3] * 2` (Python list) and `np.array([1, 2, 3]) * 2` (NumPy array)?",
        options: [
          "The Python list repeats to `[1, 2, 3, 1, 2, 3]`; the NumPy array multiplies element-wise to `array([2, 4, 6])`",
          "Both return `[2, 4, 6]`",
          "The NumPy array raises a TypeError",
        ],
        correctIndex: 0,
        explanation:
          "Python lists treat `* 2` as sequence repetition, whereas NumPy performs element-wise vectorised multiplication.",
      },
    },
    {
      id: "iq-py-9-2",
      question:
        "How do `np.where()` and `np.select()` work in analytics, and when do you use each?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Using `np.where` for binary IF/ELSE flags and `np.select` for multi-tier CASE-WHEN buckets in Pandas.",
      sampleAnswer:
        "`np.where(condition, true_val, false_val)` is Python's fast vectorised `IF` statement for two outcomes. For 3+ tiers (like SQL `CASE WHEN`), `np.select(conditions, choices, default=...)` keeps code clean and fast without slow `.apply()`:\n\nimport numpy as np\n\ndf['is_vip'] = np.where(df['ltv'] >= 1000, 'VIP', 'Standard')\n\nconditions = [df['amount'] >= 500, df['amount'] >= 100]\nchoices = ['Large', 'Medium']\ndf['order_tier'] = np.select(conditions, choices, default='Small')",
      keyPoints: [
        "`np.where(cond, a, b)` handles binary conditional columns cleanly.",
        "`np.select(cond_list, choice_list, default)` handles multi-branch tiers vectorised.",
        "Just like SQL `CASE`, `np.select` picks the first matching condition in order.",
      ],
      quickCheck: {
        prompt: "What is the output of `np.where(np.array([10, 50, 120]) >= 50, 'Pass', 'Fail')`?",
        options: [
          "array(['Fail', 'Pass', 'Pass'])",
          "array(['Pass', 'Pass', 'Pass'])",
          "['Fail', 'Pass', 'Pass'] as a Python int",
        ],
        correctIndex: 0,
        explanation:
          "`10 >= 50` is False (`'Fail'`), while `50` and `120` are `>= 50` (`'Pass'`).",
      },
    },
    {
      id: "iq-py-9-3",
      question:
        "Why might `np.mean(arr)` return `nan` when a NumPy array contains a missing value (`np.nan`), and how does Pandas handle `NaN` differently?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowing NumPy propagates `nan` by default (`np.nanmean` ignores it), whereas Pandas `.mean()` sets `skipna=True` by default.",
      sampleAnswer:
        "In pure NumPy, `np.mean([10, 20, np.nan])` propagates `nan` and returns `nan` unless you explicitly call `np.nanmean(...)`. By contrast, Pandas Series/DataFrame methods like `df['price'].mean()` default to `skipna=True`, ignoring `NaN` just like SQL `AVG()`. Knowing that difference prevents unexpected `nan` KPIs when switching between NumPy arrays and Pandas columns.",
      keyPoints: [
        "NumPy's `np.mean` / `np.sum` propagate `np.nan`; use `np.nanmean` / `np.nansum` to skip missing values.",
        "Pandas `.mean()` and `.sum()` skip `NaN` by default (`skipna=True`).",
      ],
    },
  ],

  "python/pandas": [
    {
      id: "iq-py-10-1",
      question:
        "Walk me through the first 5 Pandas commands you run immediately after loading an unfamiliar dataset, and what you look for in each.",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Systematic EDA habit: checking grain, row/column dimensions, dtypes, nulls, and numeric anomalies.",
      sampleAnswer:
        "Right after `df = pd.read_csv('orders.csv')`, I run a 5-step health check:\n1. `df.shape` — confirms exact `(rows, columns)` so I know the scale.\n2. `df.head()` (and `df.tail()`) — eyeballs actual values, delimiters, and whether totals/footer rows snuck into the bottom.\n3. `df.info()` — checks column names, non-null counts, and whether numbers or dates were misread as `object` strings.\n4. `df.describe(include='all')` — spots negative prices, impossible ages, outliers, and high-cardinality text.\n5. `df.duplicated().sum()` and `df.isna().sum()` — audits duplicates and missingness before doing any analysis.",
      keyPoints: [
        "Always inspect `shape`, `head()`/`tail()`, `info()`, and `describe()` before transforming data.",
        "`df.info()` catches dates or prices accidentally stored as `object` (string).",
        "`df.describe()` quickly surfaces negative amounts or extreme outliers.",
      ],
      quickCheck: {
        prompt: "Which Pandas command displays every column's data type and non-null count in one compact summary?",
        options: ["df.info()", "df.describe()", "df.shape"],
        correctIndex: 0,
        explanation:
          "`df.info()` prints column names, non-null counts, dtypes, and memory usage.",
      },
    },
    {
      id: "iq-py-10-2",
      question:
        "Why does `df[df['region'] == 'West' and df['sales'] > 500]` raise a `ValueError` in Pandas, and how do you write multi-condition filters properly?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Using bitwise operators (`&`, `|`, `~`), parenthesising each condition, or using `.isin()` / `.query()`.",
      sampleAnswer:
        "Python's `and` / `or` keywords only evaluate single scalar Booleans, not element-by-element Pandas Series—raising `The truth value of a Series is ambiguous`.\n\nIn Pandas, you must use `&` (AND), `|` (OR), and `~` (NOT), wrapping each comparison in parentheses because `&` binds tighter than `==` or `>`:\n\nwest_high = df[(df['region'] == 'West') & (df['sales'] > 500)]\n\nFor multiple OR values on one column, `.isin()` is even cleaner:\n\ntarget = df[df['region'].isin(['West', 'East']) & (df['status'] != 'Cancelled')]",
      keyPoints: [
        "Use `&` (AND), `|` (OR), `~` (NOT) instead of `and`, `or`, `not`.",
        "Always wrap each condition in `(...)` due to Python operator precedence.",
        "Use `.isin([...])` and `.between(low, high)` for cleaner filters.",
      ],
      quickCheck: {
        prompt: "Which Pandas filter keeps rows where `country` is `'US'` or `'CA'`, and `amount` is at least `100`?",
        options: [
          "df[df['country'].isin(['US', 'CA']) & (df['amount'] >= 100)]",
          "df[df['country'] == 'US' or df['country'] == 'CA' and df['amount'] >= 100]",
          "df[(df['country'] == 'US') | df['country'] == 'CA' & df['amount'] >= 100]",
        ],
        correctIndex: 0,
        explanation:
          "`.isin(['US', 'CA'])` combined with `& (df['amount'] >= 100)` uses valid bitwise operators and proper parentheses.",
      },
    },
    {
      id: "iq-py-10-3",
      question:
        "How does `pd.merge()` in Pandas correspond to SQL `JOIN`s, and what happens if both tables have a non-key column with the same name?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Familiarity with `pd.merge(left, right, on=..., how='left')`, `left_on`/`right_on`, `validate=`, and `_x`/`_y` suffix handling.",
      sampleAnswer:
        "`pd.merge(orders, customers, on='customer_id', how='left')` works just like a SQL `LEFT JOIN` (with `how='inner'`, `'left'`, `'right'`, `'outer'`). If the join columns have different names, use `left_on='cust_id', right_on='id'`.\n\nIf both tables share a non-key column like `created_at`, Pandas renames them `created_at_x` and `created_at_y` (configurable via `suffixes=('_order', '_cust')`). As a safety check against accidental join explosion, I also like passing `validate='many_to_one'` when joining a fact table to a dimension table so Pandas raises an error if the lookup key isn't unique.",
      keyPoints: [
        "`pd.merge(..., how='left')` mirrors SQL `LEFT JOIN`.",
        "Pass `suffixes=` to keep colliding column names readable.",
        "Use `validate='many_to_one'` to catch duplicate keys in lookup tables automatically.",
      ],
      followUpTip:
        "Mentioning `validate='many_to_one'` in `pd.merge()` shows strong defensive engineering habits.",
    },
  ],

  "python/dataframes-and-series": [
    {
      id: "iq-py-11-1",
      question:
        "Explain the difference between a Pandas `Series` and a `DataFrame`, and how single vs double brackets (`df['col']` vs `df[['col']]`) behave.",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "1D Series vs 2D DataFrame, knowing which methods live on Series (`.value_counts()`, `.str`), and shape differences.",
      sampleAnswer:
        "A `DataFrame` is a full 2D table of rows and columns (each column can have its own dtype), while a `Series` is a single 1D labelled column (values + index).\n\nSelecting with single brackets `df['category']` returns a 1D `Series`—which gives you Series-specific helpers like `df['category'].value_counts(normalize=True)`. Passing a list inside double brackets `df[['category']]` returns a 2D single-column `DataFrame`, which is useful when passing features to tools or keeping a consistent 2D shape.",
      keyPoints: [
        "`df['col']` -> 1D `Series`; `df[['col']]` or `df[['col1', 'col2']]` -> 2D `DataFrame`.",
        "Every column of a DataFrame is a Series sharing the DataFrame's row index.",
        "`value_counts(normalize=True)` quickly shows percentage breakdown of a categorical Series.",
      ],
      quickCheck: {
        prompt: "What does `df['payment_type'].value_counts(normalize=True)` return?",
        options: [
          "The proportion (relative frequency from 0 to 1) of each unique payment type, sorted highest first",
          "The sum of payment amounts per type",
          "A 2D DataFrame with every original row preserved",
        ],
        correctIndex: 0,
        explanation:
          "`normalize=True` divides each category's count by the total non-null count to return proportions.",
      },
    },
    {
      id: "iq-py-11-2",
      question:
        "What is the exact difference between `.loc` and `.iloc` in Pandas, and why should you use `.loc` instead of chained indexing like `df[df['a'] > 1]['b'] = 0`?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Label-based (inclusive slice) vs integer-position (exclusive stop) indexing, plus avoiding `SettingWithCopyWarning`.",
      sampleAnswer:
        "`.loc` selects by **label** and boolean masks (`df.loc[df['sales'] > 100, ['city', 'sales']]`), and when slicing labels `df.loc[0:4]`, the end label `4` is **inclusive**. `.iloc` selects strictly by **integer position** (`df.iloc[0:5, 0:3]`), where the stop index `5` is **exclusive**, just like Python list slicing.\n\nWhen assigning values to a filtered subset, chained indexing like `df[df['sales'] < 0]['sales'] = 0` can fail silently or raise `SettingWithCopyWarning` because Pandas may modify a temporary copy. Instead, assign in one `.loc` step (or `.copy()` when creating a subset DataFrame):\n\ndf.loc[df['sales'] < 0, 'sales'] = 0",
      keyPoints: [
        "`.loc[row_labels_or_mask, col_names]` is label-based (slices are inclusive).",
        "`.iloc[row_pos, col_pos]` is integer-position based (slices exclude the stop index).",
        "Always use `df.loc[mask, 'col'] = val` for conditional assignments and `.copy()` for subset DataFrames.",
      ],
      quickCheck: {
        prompt: "Given a DataFrame with default integer index `0, 1, 2, 3, 4`, how many rows do `df.iloc[0:3]` and `df.loc[0:3]` return?",
        options: [
          "`.iloc[0:3]` returns 3 rows (0, 1, 2); `.loc[0:3]` returns 4 rows (0, 1, 2, 3)",
          "Both return 3 rows",
          "Both return 4 rows",
        ],
        correctIndex: 0,
        explanation:
          "`.iloc` follows standard Python exclusive end slicing (`0, 1, 2`), whereas `.loc` includes both endpoints (`0, 1, 2, 3`).",
      },
    },
    {
      id: "iq-py-11-3",
      question:
        "When should you call `.reset_index(drop=True)` on a DataFrame after filtering or sorting?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding that filtering keeps original row index labels (e.g., `3, 17, 42`), which can misalign later merges or positional lookups.",
      sampleAnswer:
        "After filtering or sorting (`top5 = df.sort_values('sales', ascending=False).head(5)`), the DataFrame retains its old index numbers like `[412, 89, 1024, 7, 330]`. Calling `.reset_index(drop=True)` resets the index cleanly to `0, 1, 2, 3, 4` without turning the old arbitrary numbers into an extra `index` column (which happens if you forget `drop=True`).",
      keyPoints: [
        "`drop=True` discards old row numbers instead of inserting them as an unwanted column.",
        "Clean `0..N-1` indexes avoid subtle index-alignment surprises when assigning Series.",
      ],
    },
  ],

  "python/data-cleaning-pandas": [
    {
      id: "iq-py-12-1",
      question:
        "Write a clean Pandas cleaning block to deduplicate `order_id`s, normalise messy `city` names, parse `order_date`s, and convert `amount` strings containing `'$'` or `'N/A'` into floats.",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "End-to-end Pandas cleaning fluency: `drop_duplicates(subset=..., keep=...)`, `.str` accessor, `pd.to_datetime`, and `pd.to_numeric(..., errors='coerce')`.",
      sampleAnswer:
        "Here is a reproducible 5-line cleaning pipeline:\n\ndf = df.sort_values('updated_at').drop_duplicates(subset=['order_id'], keep='last').copy()\ndf['city'] = df['city'].str.strip().str.title()\ndf['order_date'] = pd.to_datetime(df['order_date'], errors='coerce')\ndf['amount_clean'] = (\n    df['amount'].astype(str).str.replace('$', '', regex=False).str.replace(',', '', regex=False)\n)\ndf['amount_clean'] = pd.to_numeric(df['amount_clean'], errors='coerce')\n\nPassing `errors='coerce'` ensures corrupted values like `'N/A'` or `'TBD'` turn safely into `NaN` / `NaT` instead of crashing the whole script, so I can audit them right after.",
      keyPoints: [
        "`drop_duplicates(subset=['order_id'], keep='last')` keeps a deterministic record after sorting.",
        "Use `.str` to broadcast string cleaning across a Series (pass `regex=False` for literal characters like `'$'`).",
        "`errors='coerce'` turns unparseable dates/numbers into `NaT`/`NaN` instead of raising exceptions.",
      ],
      quickCheck: {
        prompt: "What happens when `pd.to_numeric(pd.Series(['120', '45.5', 'N/A']), errors='coerce')` runs?",
        options: [
          "It returns a float Series `[120.0, 45.5, NaN]` without crashing",
          "It raises a `ValueError` on `'N/A'`",
          "It converts `'N/A'` to `0.0` automatically",
        ],
        correctIndex: 0,
        explanation:
          "`errors='coerce'` converts invalid numeric strings into `NaN` rather than raising an error or inventing `0`.",
      },
    },
    {
      id: "iq-py-12-2",
      question:
        "Why do many Pandas beginners accidentally lose their cleaning changes when calling `df.drop_duplicates()` or `df.rename()`, and how do you avoid it?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding that Pandas methods return a new DataFrame by default rather than mutating in place.",
      sampleAnswer:
        "Almost all Pandas transformation methods return a new DataFrame by default and leave the original `df` unchanged. Running `df.drop_duplicates(subset=['id'])` without assigning `df = df.drop_duplicates(subset=['id'])` does nothing to `df`.\n\nModern Pandas best practice is explicit reassignment (`df = ...`) or clean method chaining rather than `inplace=True`, which is being phased out in newer Pandas versions and prevents chaining.",
      keyPoints: [
        "Pandas methods return new objects unless reassigned (`df = df.drop_duplicates(...)`).",
        "Prefer reassignment or method chaining over `inplace=True`.",
      ],
      quickCheck: {
        prompt: "After running `df.rename(columns={'amt': 'amount'})` without assignment, what is the column still named in `df`?",
        options: ["'amt'", "'amount'", "Both 'amt' and 'amount'"],
        correctIndex: 0,
        explanation:
          "Without `df = df.rename(...)`, the renamed DataFrame is discarded and `df` retains `'amt'`.",
      },
    },
    {
      id: "iq-py-12-3",
      question:
        "How would you handle a date column in Pandas that contains mixed date formats (e.g., `'2026-03-15'` and `'03/16/2026'`)?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Practical awareness of `pd.to_datetime(..., format='mixed', errors='coerce')` and auditing failed parses.",
      sampleAnswer:
        "In Pandas 2.0+, `pd.to_datetime(df['date_str'], format='mixed', errors='coerce')` handles mixed formats cleanly, and you should verify `dayfirst=` expectations if `'03/04/2026'` could mean March 4 vs April 3. Immediately afterward, I inspect any rows where `df['date_clean'].isna() & df['date_str'].notna()` so I can see exact raw strings that failed to parse.",
      keyPoints: [
        "Use `format='mixed'` (Pandas 2.0+) and `errors='coerce'` when formats vary.",
        "Always check rows that became `NaT` after conversion while originally non-null.",
      ],
    },
  ],

  "python/missing-values-pandas": [
    {
      id: "iq-py-13-1",
      question:
        "How do you audit missing values across an entire DataFrame, and how do you decide between dropping rows (`dropna`) vs imputing (`fillna`)?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Structured missing-data framework: measuring % missing per column, understanding why values are missing, and avoiding blanket `df.dropna()`.",
      sampleAnswer:
        "First, I audit both counts and percentages of nulls per column:\n\nnull_summary = pd.DataFrame({\n    'null_count': df.isna().sum(),\n    'null_pct': (df.isna().mean() * 100).round(2)\n})\n\nThen I decide per column based on business meaning—never running a blind `df.dropna()` which deletes valid rows just because an optional column like `middle_name` or `coupon_code` is blank!\n- Critical identifiers (`order_id`) or target fields where imputation makes no sense: `df = df.dropna(subset=['order_id'])`.\n- Meaningful business defaults (`coupon_code`, `discount`): fill with `'None'` or `0` (`df['discount'].fillna(0)`).\n- Numeric measurements (`age`, `shipping_days`): fill with **median** (if skewed) or **mean** (if symmetric), or group-level median (`df.groupby('category')['price'].transform('median')`).",
      keyPoints: [
        "Audit both null counts (`df.isna().sum()`) and percentages (`df.isna().mean()`) first.",
        "Always pass `subset=[...]` to `dropna()` so optional columns don't wipe out valid rows.",
        "Choose imputation (`0`, `'Unknown'`, median, or group median) based on whether missing means zero or unknown.",
      ],
      quickCheck: {
        prompt: "A 50,000-row table has 20,000 missing values in an optional `referral_code` column. What happens if you run `df = df.dropna()`?",
        options: [
          "At least 20,000 valid rows (40%+ of your dataset) are deleted",
          "Only the `referral_code` column is removed",
          "Missing `referral_code` cells are filled with `'None'`",
        ],
        correctIndex: 0,
        explanation:
          "`df.dropna()` with default arguments drops EVERY row that contains ANY `NaN` in ANY column.",
      },
    },
    {
      id: "iq-py-13-2",
      question:
        "When should you impute missing numeric values with the **median** rather than the **mean**, and when is forward-fill (`ffill`) appropriate?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Statistical reasoning (skew/outliers pull the mean) and time-series intuition (`ffill` for sensor/stock/status snapshots).",
      sampleAnswer:
        "Skewed distributions like income, house prices, or order values often have extreme high outliers that pull the mean upward. Filling missing values with the **median** preserves a realistic typical value without distortion.\n\nMeanwhile, `ffill()` (forward-fill) carries the last valid observation forward—appropriate in ordered time series such as daily stock prices over weekends, sensor readings, or subscription status snapshots, provided you sort by time and group by entity (`df.groupby('account_id')['plan'].ffill()`) first.",
      keyPoints: [
        "Use **median** over **mean** when numeric data is skewed or contains outliers.",
        "Use `ffill()` only on time-ordered data, partitioned by entity if multiple IDs exist.",
        "Consider adding an `is_missing` boolean flag column before imputing if missingness itself carries signal.",
      ],
      quickCheck: {
        prompt: "You are filling missing `daily_balance` values in a sorted multi-customer bank ledger. Why should you write `df.groupby('customer_id')['daily_balance'].ffill()` instead of `df['daily_balance'].ffill()`?",
        options: [
          "To prevent Customer A's ending balance from bleeding forward into Customer B's missing rows",
          "Because `ffill()` does not work on DataFrames without `groupby()`",
          "Because `groupby()` replaces `NaN` with the mean automatically",
        ],
        correctIndex: 0,
        explanation:
          "Grouping by `customer_id` isolates each customer's timeline so values never leak across customers.",
      },
    },
    {
      id: "iq-py-13-3",
      question:
        "How can string placeholders like `'N/A'`, `'unknown'`, or `'-'` fool `df.isna().sum()`, and how do you handle them at import?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Spotting disguised nulls and standardising them with `na_values=` in `pd.read_csv()` or `.replace()`.",
      sampleAnswer:
        "`df.isna().sum()` only counts true `NaN`/`None`/`NaT` values—so text placeholders like `'N/A'`, `'unknown'`, `'-'`, or `''` show up as non-null strings and silently turn numeric columns into `object` type. I catch them using `.value_counts()` or `unique()` and pass `na_values=['N/A', 'unknown', '-', '']` directly to `pd.read_csv()` (or `df.replace(['N/A', '-'], np.nan)` afterward).",
      keyPoints: [
        "Text placeholders like `'N/A'` or `'-'` aren't counted by `.isna()` until converted to `NaN`.",
        "Pass `na_values=[...]` to `pd.read_csv()` to normalise disguised nulls on load.",
      ],
    },
  ],

  "python/grouping-and-aggregation-pandas": [
    {
      id: "iq-py-14-1",
      question:
        "How do you compute multiple aggregations—like total revenue, average order value, and unique customers—per category in Pandas cleanly?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Named aggregation syntax `.groupby(..., as_index=False).agg(...)`, `'nunique'` vs `'count'`, and sorting the result.",
      sampleAnswer:
        "I use `groupby` with `as_index=False` and named aggregations inside `.agg()` so the output has clean flat column names ready for plotting or CSV export:\n\nsummary = (\n    df.groupby('category', as_index=False)\n      .agg(\n          total_revenue=('revenue', 'sum'),\n          avg_order_value=('revenue', 'mean'),\n          unique_customers=('customer_id', 'nunique'),\n          total_orders=('order_id', 'count')\n      )\n      .sort_values('total_revenue', ascending=False)\n)\n\nUsing `'nunique'` mirrors SQL's `COUNT(DISTINCT customer_id)`, while `as_index=False` keeps `'category'` as a regular column instead of trapping it in the row index.",
      keyPoints: [
        "Named aggregations `new_col=('src_col', 'func')` avoid messy MultiIndex column headers.",
        "Use `as_index=False` (or `.reset_index()`) to keep grouping keys as normal columns.",
        "`'nunique'` counts unique non-null values; `'count'` counts non-null rows.",
      ],
      quickCheck: {
        prompt: "Inside `.agg()`, what is the difference between `('customer_id', 'count')` and `('customer_id', 'nunique')`?",
        options: [
          "`'count'` counts every non-null order row; `'nunique'` counts distinct customers",
          "`'count'` includes `NaN`; `'nunique'` excludes `NaN`",
          "They return the exact same number",
        ],
        correctIndex: 0,
        explanation:
          "If one customer places 5 orders, `'count'` counts 5 whereas `'nunique'` counts 1 unique customer.",
      },
    },
    {
      id: "iq-py-14-2",
      question:
        "Explain the difference between `.groupby().agg()` and `.groupby().transform()` in Pandas—and how does `.transform()` mirror a SQL Window Function?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Split-apply-combine cardinality: `.agg()` collapses to 1 row per group (like SQL `GROUP BY`), while `.transform()` broadcasts group values back onto every original row (like `OVER (PARTITION BY ...)`).",
      sampleAnswer:
        "`.groupby('region')['sales'].sum()` collapses the DataFrame down to one row per region—just like SQL `GROUP BY`. By contrast, `.transform()` computes the group summary and broadcasts it back to the original DataFrame's exact row count—just like a SQL Window Function `SUM(sales) OVER (PARTITION BY region)`!\n\nThis lets you compute each store's share of its region's sales in two lines:\n\ndf['region_total'] = df.groupby('region')['sales'].transform('sum')\ndf['pct_of_region'] = (df['sales'] / df['region_total'] * 100).round(1)",
      keyPoints: [
        "`.agg()` reduces rows to one row per group (like SQL `GROUP BY`).",
        "`.transform()` preserves original row count and aligns group metrics row-by-row (like SQL `OVER (PARTITION BY ...)`).",
        "Ideal for '% of group total', group-mean imputation, and z-scores within segments.",
      ],
      followUpTip:
        "Connecting `.groupby().transform()` to SQL `OVER (PARTITION BY ...)` is a huge differentiator in Data Analyst interviews.",
      quickCheck: {
        prompt: "You have a 1,000-row `employees` DataFrame across 5 departments. How many rows does `df.groupby('dept')['salary'].transform('mean')` return?",
        options: ["1,000 values (aligned to every employee row)", "5 values (one per department)", "1 value (overall mean)"],
        correctIndex: 0,
        explanation:
          "`.transform()` always returns a Series with the same length and index as the original DataFrame.",
      },
    },
    {
      id: "iq-py-14-3",
      question:
        "Watch out: what happens by default if your `groupby()` key column contains `NaN` values?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowing Pandas drops `NaN` groups by default (`dropna=True`), unlike SQL `GROUP BY` which keeps a `NULL` bucket.",
      sampleAnswer:
        "Unlike SQL `GROUP BY`—which puts all `NULL`s into a single `NULL` bucket—Pandas `df.groupby('region')` sets `dropna=True` by default and silently EXCLUDES rows where `region` is `NaN`! That can make grouped totals smaller than `df['sales'].sum()`.\n\nTo include missing keys in the summary (so totals reconcile 100%), either fill `NaN` with `'Unknown'` first or pass `dropna=False`:\n\ndf.groupby('region', dropna=False, as_index=False)['sales'].sum()",
      keyPoints: [
        "Pandas `groupby()` drops `NaN` groups by default (`dropna=True`), whereas SQL keeps a `NULL` group.",
        "Pass `dropna=False` (or `fillna('Unknown')`) so group sums reconcile with grand totals.",
      ],
    },
  ],

  "python/data-visualisation-matplotlib-seaborn": [
    {
      id: "iq-py-15-1",
      question:
        "How do Matplotlib and Seaborn complement each other, and which Seaborn chart would you pick to show: (a) sales by category, (b) monthly trend, (c) salary outliers, and (d) numeric correlations?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear chart-selection judgement plus knowing Seaborn draws statistical plots on top of Matplotlib's figure/axis customization.",
      sampleAnswer:
        "Matplotlib is the low-level canvas engine giving full control over figure size, titles, ticks, annotations, and saving images (`plt.savefig`). Seaborn sits on top of Matplotlib and accepts DataFrames directly to produce clean statistical charts with minimal code.\n\nChart selection by question:\n- Sales by category: `sns.barplot()` (sorted descending, horizontal if category names are long).\n- Monthly trend: `sns.lineplot()`.\n- Salary distribution & outliers: `sns.histplot()` and `sns.boxplot()`.\n- Numeric correlations: `sns.scatterplot()` for two variables, or `sns.heatmap(df.corr(numeric_only=True), annot=True)` for a full correlation matrix.",
      keyPoints: [
        "Seaborn simplifies DataFrame statistical plotting; Matplotlib customises layout, titles, labels, and export.",
        "Match chart to question: bar (comparison), line (time trend), hist/box (distribution/outliers), scatter/heatmap (relationships).",
        "Pass `numeric_only=True` to `df.corr()` in modern Pandas to avoid errors on text columns.",
      ],
      quickCheck: {
        prompt: "Which Seaborn plot is best for inspecting skewness and outliers in `delivery_days` across different shipping carriers?",
        options: [
          "`sns.boxplot(data=df, x='carrier', y='delivery_days')`",
          "`sns.heatmap(df)`",
          "`sns.lineplot(data=df, x='carrier', y='delivery_days')`",
        ],
        correctIndex: 0,
        explanation:
          "A boxplot directly visualises median, interquartile range (IQR), and outlier points per category.",
      },
    },
    {
      id: "iq-py-15-2",
      question:
        "What happens by default when you pass raw unaggregated rows to `sns.barplot(data=df, x='region', y='sales')`, and how do you avoid misleading stakeholders?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Critical Seaborn gotcha: `sns.barplot` computes the **mean** (with confidence interval error bars) by default, not the **sum**!",
      sampleAnswer:
        "A common surprise is that `sns.barplot()` defaults to `estimator='mean'` with 95% confidence interval whiskers! If a stakeholder expects **Total** Sales by Region and you pass raw transaction rows without aggregating or setting `estimator='sum'`, your chart actually shows Average Order Value.\n\nTo stay explicit and fast on large datasets, I always aggregate with `groupby()` first, sort descending, and plot the summary table:\n\nsummary = (\n    df.groupby('region', as_index=False)['sales'].sum()\n      .sort_values('sales', ascending=False)\n)\nplt.figure(figsize=(8, 4))\nsns.barplot(data=summary, x='region', y='sales', color='#0F766E')\nplt.title('Total Revenue by Region (2026)')\nplt.xlabel('')\nplt.ylabel('Revenue ($)')\nplt.tight_layout()\nplt.show()",
      keyPoints: [
        "`sns.barplot()` plots the **mean** by default unless you pass pre-aggregated data or `estimator='sum'`.",
        "Pre-aggregating with `groupby()` is faster and lets you sort bars cleanly from highest to lowest.",
        "Always add clear titles, axis units, and `plt.tight_layout()` so labels don't clip.",
      ],
      followUpTip:
        "Mentioning that `sns.barplot()` defaults to `mean` rather than `sum` immediately catches a bug many analysts miss.",
      quickCheck: {
        prompt: "If you pass raw order rows directly to `sns.barplot(data=orders, x='category', y='revenue')` without specifying `estimator`, what height does each bar show?",
        options: [
          "The mean (average) revenue per order in that category",
          "The total sum of revenue in that category",
          "The count of orders in that category",
        ],
        correctIndex: 0,
        explanation:
          "Seaborn's `barplot` uses `estimator='mean'` by default; use pre-aggregated totals or `estimator='sum'` when showing total revenue.",
      },
    },
    {
      id: "iq-py-15-3",
      question:
        "How do you fix overlapping x-axis category labels and export a crisp, presentation-ready Matplotlib/Seaborn chart?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Practical polish: horizontal bar charts, `xticks(rotation=...)`, `tight_layout()`, and `plt.savefig(..., dpi=300, bbox_inches='tight')`.",
      sampleAnswer:
        "When category names overlap on the x-axis, the cleanest fix is often switching to a horizontal bar chart (`x='revenue', y='category'`) so labels read naturally left-to-right. Otherwise, I rotate ticks (`plt.xticks(rotation=30, ha='right')`), call `plt.tight_layout()`, and export high-resolution images with `plt.savefig('revenue_by_cat.png', dpi=300, bbox_inches='tight')` before calling `plt.show()`.",
      keyPoints: [
        "Horizontal bar charts (`y=category, x=value`) eliminate tilted labels for long category names.",
        "Use `plt.tight_layout()` and `bbox_inches='tight'` in `savefig()` so titles and labels never get cut off.",
      ],
    },
  ],

  "python/practical-analysis-projects": [
    {
      id: "iq-py-16-1",
      question:
        "Walk me through how you structure an end-to-end Python exploratory data analysis (EDA) project from raw CSV to business recommendations.",
      difficulty: "Advanced",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Clear, repeatable workflow: business objective first, systematic data auditing & cleaning, feature engineering, segmented EDA, and actionable takeaways.",
      sampleAnswer:
        "I structure every analytics notebook into 5 clear sections with Markdown narrative explaining the 'why' at each step:\n1. **Business Question & Setup**: define the goal (e.g., why profit dropped despite rising revenue) and load data cleanly with `pd.read_csv`.\n2. **Data Audit & Cleaning**: inspect `.shape`, `.info()`, `.isna().sum()`, and duplicates; fix dtypes (`pd.to_datetime`), trim strings, and document every row dropped.\n3. **Feature Engineering**: extract time periods (`df['month'] = df['order_date'].dt.to_period('M').astype(str)`), `profit`, and `discount_tier`.\n4. **EDA & Hypothesis Testing**: combine `groupby().agg()` tables with Seaborn charts to isolate where high-discount categories are driving negative margins.\n5. **Key Findings & Recommendations**: conclude with 3–5 concise executive bullets quantifying the impact and next steps, plus export the cleaned CSV for BI dashboards.",
      keyPoints: [
        "Tie every notebook section back to a concrete business question, not random charts.",
        "Document cleaning assumptions (dropped rows, null imputation) in Markdown cells.",
        "Always end with quantified findings and clear business recommendations.",
      ],
      quickCheck: {
        prompt: "If `df['order_date']` is already a Pandas `datetime64` column, how do you extract a clean `'YYYY-MM'` month label for chronological grouping?",
        options: [
          "df['order_date'].dt.to_period('M').astype(str)",
          "df['order_date'].str[0:7]",
          "df['order_date'].dt.month_name()",
        ],
        correctIndex: 0,
        explanation:
          "`.dt.to_period('M').astype(str)` produces `'2026-01'`, `'2026-02'`, etc., which sorts chronologically—whereas `.month_name()` sorts alphabetically (`April`, `August`, ...) and mixes years.",
      },
    },
    {
      id: "iq-py-16-2",
      question:
        "Suppose an e-commerce dataset shows strong revenue growth in Q4, yet total profit fell. Write a short Pandas analysis snippet to investigate whether heavy discounting in specific categories caused the profit drop.",
      difficulty: "Advanced",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Combining date extraction (`.dt`), feature engineering (`profit`, `margin`), and multi-metric `groupby` diagnostics.",
      sampleAnswer:
        "First I engineer `quarter`, `profit`, and `margin` columns, then compare Q3 vs Q4 by category across revenue, profit, average discount, and margin:\n\ndf['quarter'] = df['order_date'].dt.to_period('Q').astype(str)\ndf['profit'] = df['sales'] - df['cost']\n\ndiagnostic = (\n    df.groupby(['quarter', 'category'], as_index=False)\n      .agg(\n          revenue=('sales', 'sum'),\n          profit=('profit', 'sum'),\n          avg_discount=('discount_pct', 'mean'),\n          orders=('order_id', 'nunique')\n      )\n)\ndiagnostic['profit_margin'] = (\n    diagnostic['profit'] / diagnostic['revenue'].replace(0, np.nan)\n).round(3)\n\nSorting by `profit_margin` immediately reveals whether one category ran aggressive 30–40% Q4 promos that boosted top-line sales while destroying unit margin.",
      keyPoints: [
        "Compute `profit_margin = total_profit / total_revenue` AFTER aggregating (`SUM(profit)/SUM(sales)`), rather than averaging row-level margins!",
        "Guard against zero revenue using `.replace(0, np.nan)`.",
        "Pair volume (`revenue`, `orders`) with unit economics (`avg_discount`, `profit_margin`).",
      ],
      followUpTip:
        "Pointing out that overall profit margin must be `SUM(profit) / SUM(revenue)` rather than `MEAN(row_margin)` is a classic ratio-of-sums analytics insight!",
      quickCheck: {
        prompt: "Why should category `profit_margin` be computed AFTER summing `profit` and `revenue` (`total_profit / total_revenue`) rather than taking `.mean()` of each order's margin?",
        options: [
          "Averaging row-level margins gives a $10 order the same weight as a $10,000 order, distorting true category margin",
          "Pandas `.mean()` does not work on percentages",
          "`groupby().agg()` cannot compute means",
        ],
        correctIndex: 0,
        explanation:
          "True portfolio margin is revenue-weighted (`SUM(profit) / SUM(revenue)`), not an unweighted average of individual order margins.",
      },
    },
    {
      id: "iq-py-16-3",
      question:
        "How do you make a Python analysis project easy for a recruiter, teammate, or stakeholder to review and rerun?",
      difficulty: "Advanced",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Engineering polish: relative paths, `requirements.txt`, restarting kernel & running all cells top-to-bottom, and concise README.",
      sampleAnswer:
        "Before sharing any project on GitHub or with teammates, I:\n1. Replace hardcoded personal paths like `C:\\Users\\Name\\Desktop\\data.csv` with relative paths (`data/orders.csv`) using `pathlib.Path`.\n2. Run **Restart Kernel & Run All Cells** from top to bottom so there are no out-of-order cell bugs.\n3. Include a `requirements.txt` and a clear `README.md` summarising the business problem, dataset, key charts, and top 3 recommendations right at the top.",
      keyPoints: [
        "Always use relative file paths and include `requirements.txt` for reproducibility.",
        "Verify a clean top-to-bottom run (`Restart & Run All`) before committing.",
        "Lead the README with business findings and visuals, not just code setup.",
      ],
    },
  ],
};
