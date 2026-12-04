import { Lesson } from "@/utils/types";

export const STATISTICS_LESSONS: Lesson[] = [
  {
    id: "st-1",
    slug: "mean-median-and-mode",
    subjectId: "statistics",
    title: "Mean, Median and Mode",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Mean, median, and mode are three ways to describe the 'typical' or 'centre' value of a dataset. Mean is the arithmetic average, Median is the exact middle value when sorted, and Mode is the most frequent value.",
    whyItMatters:
      "Choosing the wrong average can mislead an entire company. In skewed data like salaries or order values, the Median tells the truth while the Mean gets pulled by extreme outliers.",
    realLifeExample: {
      industry: "HR & Compensation",
      scenario:
        "5 employees earn: \$40k, \$42k, \$45k, \$48k, and the CEO earns \$500k. The Mean salary is \$135k—which nobody actually earns! The Median salary is \$45k, accurately showing what a typical employee makes.",
    },
    visual: {
      type: "chart-bars",
      title: "Why Mean Gets Pulled by an Outlier",
      caption: "Median stays at \$45k; Mean jumps to \$135k.",
      bars: [
        { label: "Emp 1", value: 40, color: "#10B981" },
        { label: "Emp 2", value: 42, color: "#10B981" },
        { label: "Emp 3 (Median)", value: 45, color: "#0B1F3A" },
        { label: "Emp 4", value: 48, color: "#10B981" },
        { label: "CEO (Outlier)", value: 500, color: "#F59E0B" },
      ],
    },
    stepByStep: [
      { stepTitle: "Mean", detail: "Sum all values and divide by the count." },
      { stepTitle: "Median", detail: "Sort values smallest to largest and pick the middle one (or average the middle two)." },
      { stepTitle: "Mode", detail: "Find the value that appears most often—great for categories like 'Most Popular Shoe Size'." },
    ],
    practicalExample: {
      title: "Excel & Python Calculation",
      language: "excel",
      code: `Excel  : =AVERAGE(A2:A6)   |  =MEDIAN(A2:A6)   |  =MODE.SNGL(A2:A6)
Python : df['salary'].mean(), df['salary'].median(), df['salary'].mode()`,
      explanation: "Both Excel and Pandas compute all three in one function call.",
    },
    commonMistakes: [
      { mistake: "Reporting only the Mean for skewed metrics like house prices, salaries, or support wait times.", fix: "Always report the Median alongside the Mean when outliers exist." },
    ],
    practiceExercise: {
      prompt: "Find the Mean and Median of `[10, 12, 14, 14, 50]`.",
      hint: "Sort first (already sorted!). Sum = 100.",
      solution: "Mean = `100 / 5 = 20`. Median = middle number = `14`. Mode = `14`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Pick the Best Metric",
      prompt: "You want to know the single most popular T-shirt size sold (`S, M, L, XL`). Which metric should you use?",
      options: ["Mean", "Median", "Mode"],
      correctIndex: 2,
      revealExplanation: "Mode works on categorical text data and tells you the most frequent size.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which measure of centre is least affected by extreme outliers?",
        options: ["Median", "Mean", "Range"],
        correctIndex: 0,
        explanation: "The Median depends only on the middle position, not extreme values.",
      },
    ],
    keyTakeaways: [
      "Mean = sum/count (sensitive to outliers).",
      "Median = middle value (best for skewed money/time data).",
      "Mode = most frequent value (great for categories).",
    ],
  },
  {
    id: "st-2",
    slug: "range-and-variance",
    subjectId: "statistics",
    title: "Range and Variance",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Two teams can have the exact same average score of 75, yet one team scores consistently (73–77) while the other swings wildly (40–100). Range and Variance measure how spread out the numbers are.",
    whyItMatters:
      "Averages hide risk and inconsistency. Measuring spread tells you whether customer wait times or delivery speeds are reliable or chaotic.",
    realLifeExample: {
      industry: "Logistics",
      scenario:
        "Courier A averages 3 days (always 2–4 days). Courier B also averages 3 days (half arrive in 1 day, half in 5 days). Courier A has much lower variance and happier customers.",
    },
    visual: {
      type: "comparison",
      title: "Measuring Spread",
      caption: "Range is quick; Variance captures every point's distance from the mean.",
      items: [
        { label: "Range", detail: "Max - Min. Simple, but distorted by a single outlier." },
        { label: "Variance (s²)", detail: "Average of squared distances from the mean. Penalises big swings!", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Compute Range", detail: "`MAX(range) - MIN(range)`." },
      { stepTitle: "Compute Variance", detail: "Find each point's difference from the mean, square it, and average those squares." },
    ],
    practicalExample: {
      title: "Range & Variance in Excel",
      language: "excel",
      code: `Range    : =MAX(A2:A20) - MIN(A2:A20)
Variance : =VAR.S(A2:A20)   // Sample variance`,
      explanation: "Because variance squares the units (e.g., 'dollars squared'), we take its square root next—Standard Deviation!",
    },
    commonMistakes: [
      { mistake: "Comparing two processes using only their Mean without checking spread.", fix: "Always pair a centre metric (Mean/Median) with a spread metric (Range/Std Dev)." },
    ],
    practiceExercise: {
      prompt: "Delivery times are `[2, 3, 2, 10, 3]` days. What is the Range?",
      hint: "Max minus Min.",
      solution: "`10 - 2 = 8` days.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Zero Variance",
      prompt: "If every single product in a store costs `$20`, what is the Variance of prices?",
      options: ["20", "0", "1"],
      correctIndex: 1,
      revealExplanation: "When all values are identical, there is zero spread—so Variance is `0`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does a high Variance tell a Data Analyst?",
        options: [
          "Data points are widely spread out from the average",
          "All values are identical",
          "The dataset has no missing values",
        ],
        correctIndex: 0,
        explanation: "High variance means high spread and inconsistency around the mean.",
      },
    ],
    keyTakeaways: [
      "Range = Max - Min.",
      "Variance measures average squared distance from the mean.",
    ],
  },
  {
    id: "st-3",
    slug: "standard-deviation",
    subjectId: "statistics",
    title: "Standard Deviation",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Standard Deviation (SD) is simply the square root of Variance—bringing the spread back into the same everyday units as your data (dollars, minutes, or orders).",
    whyItMatters:
      "It gives you an instant ruler for 'normal vs unusual'. In bell-shaped data, ~68% of values fall within 1 SD of the mean, and ~95% within 2 SD.",
    realLifeExample: {
      industry: "Operations",
      scenario:
        "If average call handle time is 6 minutes with SD = 1 minute, a 7-minute call is normal, while an 11-minute call (5 SD away!) signals a training or system issue.",
    },
    visual: {
      type: "comparison",
      title: "The 68–95–99.7 Rule (Normal Data)",
      caption: "How Standard Deviation frames what is 'typical'.",
      items: [
        { label: "Within ±1 SD", detail: "~68% of observations (Everyday normal)", highlight: true },
        { label: "Within ±2 SD", detail: "~95% of observations" },
        { label: "Beyond ±3 SD", detail: "Only ~0.3% (Extreme anomaly / outlier)", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Use `STDEV.S` in Excel / `.std()` in Pandas", detail: "Calculates sample standard deviation." },
      { stepTitle: "Interpret in original units", detail: "Mean = \$50, SD = \$10 means most orders sit between \$40 and \$60." },
    ],
    practicalExample: {
      title: "Excel & SQL Standard Deviation",
      language: "sql",
      code: `SELECT
  ROUND(AVG(amount), 2) AS mean_amt,
  ROUND(STDDEV(amount), 2) AS std_amt
FROM orders;`,
      explanation: "Pairs the average with its typical spread in dollars.",
    },
    commonMistakes: [
      { mistake: "Applying the 68-95-99.7 rule blindly to heavily skewed data.", fix: "Check a histogram first—skewed data uses Median & IQR instead." },
    ],
    practiceExercise: {
      prompt: "Daily website visits average `1,000` with `SD = 100`. Is `1,080` visits unusual?",
      hint: "Compare 1,080 to `Mean ± 1 SD` (900 to 1,100).",
      solution: "No—1,080 is within 1 Standard Deviation of the mean, so it is normal daily variation.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Consistency Winner",
      prompt: "Factory A has SD = `0.5 mm`; Factory B has SD = `4.2 mm`. Which factory produces more consistent parts?",
      options: ["Factory A", "Factory B", "Both are equal"],
      correctIndex: 0,
      revealExplanation: "Smaller Standard Deviation means tighter consistency.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why do analysts prefer Standard Deviation over Variance when presenting?",
        options: [
          "Standard Deviation is in the same units as the original data (e.g., dollars, minutes)",
          "Variance cannot be calculated in Excel",
          "Standard Deviation is always larger",
        ],
        correctIndex: 0,
        explanation: "Taking the square root restores the original measurement units.",
      },
    ],
    keyTakeaways: [
      "Standard Deviation = square root of Variance.",
      "Smaller SD = more consistent; larger SD = wider swings.",
    ],
  },
  {
    id: "st-4",
    slug: "percentages-and-ratios",
    subjectId: "statistics",
    title: "Percentages & Ratios",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Percentages and ratios turn raw counts into fair comparisons—like comparing a store with 50 returns out of 1,000 orders (5%) against a small store with 20 returns out of 100 orders (20%).",
    whyItMatters:
      "Almost every executive KPI—Conversion Rate, Profit Margin, YoY Growth, Market Share—is a percentage or ratio.",
    realLifeExample: {
      industry: "Marketing",
      scenario:
        "Ad A got 500 clicks; Ad B got 200 clicks. Raw counts favour Ad A—until ratios show Ad A had 100,000 views (0.5% CTR) while Ad B had 4,000 views (5.0% CTR)!",
    },
    visual: {
      type: "flow",
      title: "Percentage Change Formula",
      caption: "Always divide the change by the OLD (baseline) value.",
      items: [
        { label: "New - Old", detail: "Find the absolute difference" },
        { label: "/ Old", detail: "Divide by the starting baseline", highlight: true },
        { label: "× 100%", detail: "Express as % growth or decline" },
      ],
    },
    stepByStep: [
      { stepTitle: "Percentage of Total", detail: "`Part / Whole` (e.g., `Category_Sales / Total_Sales`)." },
      { stepTitle: "Percentage Change", detail: "`(New - Old) / Old`." },
      { stepTitle: "Percentage Points vs %", detail: "Going from 10% to 15% is a `+5 percentage point` increase, which is a `+50%` relative jump!" },
    ],
    practicalExample: {
      title: "Safe Division in Excel & DAX",
      language: "excel",
      code: `=IFERROR((New_Sales - Old_Sales) / Old_Sales, 0)
// In Power BI DAX:
YoY % = DIVIDE([This Year] - [Last Year], [Last Year], 0)`,
      explanation: "Always guard against dividing by zero when `Old` is 0.",
    },
    commonMistakes: [
      { mistake: "Dividing by the NEW value instead of the OLD value in % change.", fix: "Always divide by the baseline (Old) period." },
    ],
    practiceExercise: {
      prompt: "Sales grew from `\$200` in January to `\$250` in February. What is the % growth?",
      hint: "`(250 - 200) / 200`.",
      solution: "`50 / 200 = 0.25 = +25%`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Percentage Points vs %",
      prompt: "A website's conversion rate rises from `2%` to `4%`. How many percentage points did it increase?",
      options: ["2 percentage points (a 100% relative increase)", "200 percentage points", "0.02%"],
      correctIndex: 0,
      revealExplanation: "`4% - 2% = 2 percentage points`, while doubling from 2% to 4% is a 100% relative lift.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In `(New - Old) / Old`, what happens if `Old` is `0`?",
        options: [
          "Division by zero error unless wrapped in `IFERROR` or `DIVIDE`",
          "It returns 100%",
          "It returns -1",
        ],
        correctIndex: 0,
        explanation: "Dividing by zero is undefined; use safe division functions.",
      },
    ],
    keyTakeaways: [
      "% Change = `(New - Old) / Old`.",
      "Always use safe division (`IFERROR` / `DIVIDE`) and distinguish % from percentage points.",
    ],
  },
  {
    id: "st-5",
    slug: "probability-basics",
    subjectId: "statistics",
    title: "Probability Basics",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Probability measures how likely an event is to happen on a scale from `0` (impossible) to `1` (100% certain). In analytics, we estimate probability using historical frequencies.",
    whyItMatters:
      "Probability powers churn risk scores, conversion funnels, inventory safety stock, and A/B testing.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "If 300 out of 1,000 cart checkouts are abandoned, the historical probability of cart abandonment is `300 / 1,000 = 0.30` (30%).",
    },
    visual: {
      type: "comparison",
      title: "Probability Rules in Plain English",
      caption: "Essential concepts for funnel and risk analysis.",
      items: [
        { label: "Simple Probability P(A)", detail: "Favourable outcomes / Total outcomes." },
        { label: "Complement P(Not A)", detail: "1 - P(A). If churn is 8%, retention is 92%.", highlight: true },
        { label: "Conditional P(A | B)", detail: "Probability of buying GIVEN they clicked an email." },
      ],
    },
    stepByStep: [
      { stepTitle: "Count total trials", detail: "Example: 2,000 email opens." },
      { stepTitle: "Count target events", detail: "Example: 100 purchases -> `P(Buy | Open) = 5%`." },
    ],
    practicalExample: {
      title: "Conditional Funnel Conversion",
      language: "concept",
      code: `P(Visit -> Cart)     = 400 / 2000 = 20%
P(Cart -> Purchase)  = 100 / 400  = 25%
Overall Conversion   = 100 / 2000 = 5%`,
      explanation: "Breaking a funnel into conditional probabilities shows exactly where users drop off.",
    },
    commonMistakes: [
      { mistake: "Assuming past probability guarantees a single future outcome (Gambler's Fallacy).", fix: "Probability describes long-run rates across many trials, not single coin flips." },
    ],
    practiceExercise: {
      prompt: "If the probability of a customer renewing is `0.82`, what is the probability they cancel?",
      hint: "Complement rule: `1 - P(Renew)`.",
      solution: "`1 - 0.82 = 0.18` (18%).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Conditional Probability",
      prompt: "Out of 500 mobile users, 50 bought. Out of 500 desktop users, 100 bought. What is `P(Purchase | Desktop)`?",
      options: ["10%", "20%", "30%"],
      correctIndex: 1,
      revealExplanation: "`100 / 500 = 0.20 = 20%`.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Every valid probability value must lie between:",
        options: ["0 and 1 (0% and 100%)", "-1 and +1", "0 and 10"],
        correctIndex: 0,
        explanation: "Probabilities range from 0 (impossible) to 1 (certain).",
      },
    ],
    keyTakeaways: [
      "Probability ranges from 0 to 1.",
      "Conditional probability (`P(Buy | Email_Open)`) is the heart of funnel analytics.",
    ],
  },
  {
    id: "st-6",
    slug: "distributions",
    subjectId: "statistics",
    title: "Distributions",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "A distribution shows the shape of your data—where most values cluster and how often extreme values appear. Plotting a histogram lets you see the distribution immediately.",
    whyItMatters:
      "Knowing whether your data is symmetric (bell-shaped) or skewed (long tail) tells you whether to use Mean/SD or Median/IQR.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Most orders are \$20–\$60, with a few \$800 wholesale orders creating a 'right-skewed' tail. Plotting a histogram reveals this instantly.",
    },
    visual: {
      type: "comparison",
      title: "Symmetric vs Right-Skewed Distributions",
      caption: "Always inspect shape before picking summary metrics.",
      items: [
        { label: "Normal (Bell Curve)", detail: "Symmetric; Mean ≈ Median. Example: product weights, test scores.", highlight: true },
        { label: "Right-Skewed (Long Right Tail)", detail: "Most values low, few huge values; Mean > Median. Example: income, order values.", highlight: true },
        { label: "Left-Skewed", detail: "Most values high, few very low values; Mean < Median." },
      ],
    },
    stepByStep: [
      { stepTitle: "Plot a Histogram", detail: "Group numbers into bins (e.g., \$0–20, \$20–40) and count rows in each bin." },
      { stepTitle: "Check Mean vs Median", detail: "If `Mean >> Median`, your data is right-skewed!" },
    ],
    practicalExample: {
      title: "Plotting a Histogram in Seaborn",
      language: "python",
      code: `import seaborn as sns
sns.histplot(data=df, x="order_value", bins=30, kde=True)`,
      explanation: "One line of Seaborn plots the distribution shape and smooth density curve.",
    },
    commonMistakes: [
      { mistake: "Assuming all business data follows a Normal bell curve.", fix: "Revenue, website visits, and wait times are almost always right-skewed!" },
    ],
    practiceExercise: {
      prompt: "In a dataset of house prices, Mean = `\$620,000` and Median = `\$410,000`. Which way is the distribution skewed?",
      hint: "The extreme tail pulls the Mean toward it.",
      solution: "Right-skewed (positively skewed)—a few multi-million-dollar mansions pull the Mean above the Median.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Shape Clue",
      prompt: "Which chart is designed specifically to show the distribution shape of a single numeric column?",
      options: ["Histogram", "Pie Chart", "Line Chart"],
      correctIndex: 0,
      revealExplanation: "A Histogram groups numeric values into bins to show distribution shape.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In a Normal (symmetric) distribution, how do Mean and Median compare?",
        options: [
          "They are approximately equal",
          "Mean is always double the Median",
          "Median is always zero",
        ],
        correctIndex: 0,
        explanation: "Symmetry puts both Mean and Median right at the centre.",
      },
    ],
    keyTakeaways: [
      "Histograms reveal distribution shape (Normal vs Skewed).",
      "Business money/time data is usually right-skewed, where Mean > Median.",
    ],
  },
  {
    id: "st-7",
    slug: "outliers",
    subjectId: "statistics",
    title: "Outliers (Statistical Detection)",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Statistically, outliers are points that lie unusually far from the bulk of the data—measured objectively using Boxplots (IQR) or Z-Scores rather than guessing by eye.",
    whyItMatters:
      "Objective outlier rules let you automate anomaly alerts in Python or Power BI.",
    realLifeExample: {
      industry: "Finance",
      scenario:
        "Flagging any daily expense with a Z-score above `3.0` as an anomaly for Finance review.",
    },
    visual: {
      type: "comparison",
      title: "Two Standard Outlier Methods",
      caption: "Use IQR for skewed data; Z-Score for bell-shaped data.",
      items: [
        { label: "IQR Rule (Boxplots)", detail: "Outlier if < Q1 - 1.5×IQR or > Q3 + 1.5×IQR.", highlight: true },
        { label: "Z-Score", detail: "Z = (Value - Mean) / SD. Outlier if |Z| > 3." },
      ],
    },
    stepByStep: [
      { stepTitle: "Compute Q1 (25th) and Q3 (75th) percentiles", detail: "`IQR = Q3 - Q1`." },
      { stepTitle: "Compute Z-Score", detail: "Tells how many Standard Deviations a value sits from the Mean." },
    ],
    practicalExample: {
      title: "Calculating Z-Score in Excel",
      language: "excel",
      code: `=(A2 - AVERAGE($A$2:$A$100)) / STDEV.S($A$2:$A$100)`,
      explanation: "Any row where `ABS(Z) > 3` is a statistical outlier.",
    },
    commonMistakes: [
      { mistake: "Using Z-score on heavily skewed data (since outliers inflate the Mean and SD themselves!).", fix: "Use the Median/IQR method on skewed data." },
    ],
    practiceExercise: {
      prompt: "Mean = `50`, SD = `5`. What is the Z-score of `65`?",
      hint: "`(65 - 50) / 5`.",
      solution: "`+3.0` (3 Standard Deviations above the mean).",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Boxplot Anatomy",
      prompt: "What does the box in a Boxplot represent?",
      options: [
        "The middle 50% of data (from Q1 to Q3, i.e., the IQR)",
        "Only the Mean",
        "The top 10% only",
      ],
      correctIndex: 0,
      revealExplanation: "The box spans Q1 (25th percentile) to Q3 (75th percentile).",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does a Z-score of `0` mean?",
        options: [
          "The value is exactly equal to the Mean",
          "The value is an outlier",
          "The data is missing",
        ],
        correctIndex: 0,
        explanation: "`(Mean - Mean) / SD = 0`.",
      },
    ],
    keyTakeaways: [
      "IQR rule works on any distribution; Z-score works best on Normal data.",
      "Always investigate outliers before deciding to keep, segment, or remove them.",
    ],
  },
  {
    id: "st-8",
    slug: "correlation",
    subjectId: "statistics",
    title: "Correlation",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "Correlation measures whether two numeric variables move together—like whether higher ad spend is associated with higher sales, or whether higher prices reduce units sold.",
    whyItMatters:
      "Correlation helps you find drivers of business performance, while remembering the golden rule: **Correlation does not imply Causation**.",
    realLifeExample: {
      industry: "Retail",
      scenario:
        "Ice cream sales and sunscreen sales are strongly positively correlated (`r = +0.88`). Buying ice cream doesn't cause sunburn—summer heat drives both!",
    },
    visual: {
      type: "comparison",
      title: "Pearson Correlation Coefficient (r)",
      caption: "Always lies between -1.0 and +1.0.",
      items: [
        { label: "r = +0.8 to +1.0", detail: "Strong positive relationship (both rise together).", highlight: true },
        { label: "r ≈ 0", detail: "No linear relationship." },
        { label: "r = -0.8 to -1.0", detail: "Strong negative relationship (one rises, other falls).", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Plot a Scatter Plot first", detail: "Numbers alone can hide curved relationships." },
      { stepTitle: "Compute `r`", detail: "Use `=CORREL(A2:A50, B2:B50)` in Excel or `df.corr()` in Pandas." },
    ],
    practicalExample: {
      title: "Correlation Matrix in Python Pandas",
      language: "python",
      code: `df[['ad_spend', 'website_visits', 'revenue']].corr()`,
      explanation: "Outputs a clean grid showing pairwise correlations between all numeric columns.",
    },
    commonMistakes: [
      { mistake: "Claiming 'X causes Y' solely because `r = 0.85`.", fix: "Check for confounding variables (like seasonality) or run a controlled experiment." },
    ],
    practiceExercise: {
      prompt: "If `r = -0.91` between `Product_Price` and `Units_Sold`, what happens when price increases?",
      hint: "Negative correlation means opposite directions.",
      solution: "Units sold strongly tends to decrease as price increases.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Correlation vs Causation",
      prompt: "Cities with more firefighters also have more fire damage (`r = +0.82`). Does hiring firefighters cause fires?",
      options: [
        "Yes",
        "No—larger cities/bigger fires drive both numbers up (confounding variable)",
        "Only in winter",
      ],
      correctIndex: 1,
      revealExplanation: "A third variable (city size / fire severity) drives both.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Which chart is best for visually inspecting the correlation between two numeric variables?",
        options: ["Scatter Plot", "Pie Chart", "Treemap"],
        correctIndex: 0,
        explanation: "Scatter plots display pairs of `(X, Y)` values to reveal linear or curved patterns.",
      },
    ],
    keyTakeaways: [
      "Correlation `r` ranges from -1 to +1.",
      "Correlation does NOT prove causation—always check scatter plots and hidden confounders.",
    ],
  },
  {
    id: "st-9",
    slug: "regression-fundamentals",
    subjectId: "statistics",
    title: "Regression Fundamentals",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "Linear regression draws the single best-fitting straight line through a scatter plot so you can quantify relationships and make simple predictions—like estimating sales from ad budget.",
    whyItMatters:
      "Regression moves you from 'Ad spend and sales move together' to 'Every extra \$1,000 in ad spend predicts ~\$4,200 in extra sales.'",
    realLifeExample: {
      industry: "Marketing",
      scenario:
        "Modelling `Sales = 5000 + 4.2 * Ad_Spend` gives Finance a concrete baseline for budget planning.",
    },
    visual: {
      type: "flow",
      title: "Anatomy of Linear Regression: Y = mX + b",
      caption: "Predict Y (Sales) from X (Ad Spend).",
      items: [
        { label: "b (Intercept)", detail: "Baseline sales when Ad Spend = 0" },
        { label: "m (Slope)", detail: "Change in Sales for every +1 unit of Ad Spend", highlight: true },
        { label: "R² (R-Squared)", detail: "% of variation in Y explained by X (0% to 100%)" },
      ],
    },
    stepByStep: [
      { stepTitle: "Check linearity on a scatter plot", detail: "Ensure the pattern looks roughly straight." },
      { stepTitle: "Fit a trendline in Excel or Power BI", detail: "Add Trendline -> Display Equation & R² on chart." },
    ],
    practicalExample: {
      title: "Excel `SLOPE` & `INTERCEPT`",
      language: "excel",
      code: `=SLOPE(B2:B20, A2:A20)       // m
=INTERCEPT(B2:B20, A2:A20)   // b
=RSQ(B2:B20, A2:A20)         // R-squared`,
      explanation: "Three built-in Excel functions give you the full regression line.",
    },
    commonMistakes: [
      { mistake: "Extrapolating far outside your observed data range (e.g., predicting \$10M ad spend from \$1k–\$10k data).", fix: "Keep predictions within or close to your historical range." },
    ],
    practiceExercise: {
      prompt: "Using `Sales = 1000 + 3 * Ads`, what are predicted Sales when `Ads = 500`?",
      hint: "Plug 500 into `Ads`.",
      solution: "`1000 + 3 * 500 = 2,500`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Interpreting R²",
      prompt: "If a regression model has `R² = 0.78`, what does that mean?",
      options: [
        "78% of the variation in Y is explained by X",
        "The model is 78% wrong",
        "Slope equals 0.78",
      ],
      correctIndex: 0,
      revealExplanation: "R-squared measures how well X explains the variation in Y.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "In `Y = mX + b`, what does the slope `m` represent?",
        options: [
          "The expected change in Y for a 1-unit increase in X",
          "The minimum value of Y",
          "The sample size",
        ],
        correctIndex: 0,
        explanation: "The slope quantifies the rate of change per unit of X.",
      },
    ],
    keyTakeaways: [
      "Linear regression fits `Y = mX + b` to quantify and predict relationships.",
      "R² tells how much variation X explains, and never extrapolate blindly.",
    ],
  },
  {
    id: "st-10",
    slug: "sampling",
    subjectId: "statistics",
    title: "Sampling & Bias",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "When you cannot survey all 10 million customers, you study a smaller group called a Sample to learn about the whole Population. How you pick that sample determines whether your conclusions are trustworthy.",
    whyItMatters:
      "A biased sample—even a huge one—gives completely wrong answers. Quality of sampling beats quantity.",
    realLifeExample: {
      industry: "Product Analytics",
      scenario:
        "Asking only users who click a 'Love our app?' popup will massively overestimate customer satisfaction (Selection Bias).",
    },
    visual: {
      type: "comparison",
      title: "Good vs Biased Sampling",
      caption: "Every person in the target population needs a fair chance of being included.",
      items: [
        { label: "Random Sampling", detail: "Every member has an equal chance—gold standard.", highlight: true },
        { label: "Stratified Sampling", detail: "Ensure key groups (e.g., Mobile & Desktop) are proportionally represented.", highlight: true },
        { label: "Selection / Survivorship Bias", detail: "Only surveying active users while ignoring churned users." },
      ],
    },
    stepByStep: [
      { stepTitle: "Define your target population", detail: "All active buyers? Or all site visitors?" },
      { stepTitle: "Pick a random or stratified sample", detail: "In Pandas: `df.sample(n=1000, random_state=42)`." },
    ],
    practicalExample: {
      title: "Reproducible Random Sample in Pandas",
      language: "python",
      code: `sample_df = df.sample(frac=0.10, random_state=42)`,
      explanation: "`random_state=42` ensures you get the exact same random 10% sample every time you run the script.",
    },
    commonMistakes: [
      { mistake: "Studying only loyal customers to figure out why people buy.", fix: "Include churned/non-buying visitors too to avoid Survivorship Bias." },
    ],
    practiceExercise: {
      prompt: "A gym surveys members at 6:00 AM on Monday to measure overall member satisfaction. What bias might affect the result?",
      hint: "Who is at the gym at 6 AM?",
      solution: "Convenience / Selection Bias—6 AM regulars are likely more dedicated than casual evening or weekend members.",
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Spot the Survivorship Bias",
      prompt: "An analyst studies only stores that survived 5+ years to learn what makes a store succeed. What is missing?",
      options: [
        "Stores that failed—they might have shared the exact same traits!",
        "Larger font sizes",
        "More SQL joins",
      ],
      correctIndex: 0,
      revealExplanation: "Ignoring failures creates Survivorship Bias.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "Why is Random Sampling important?",
        options: [
          "It reduces selection bias so the sample represents the whole population",
          "It makes the CSV smaller without losing any rows",
          "It deletes outliers",
        ],
        correctIndex: 0,
        explanation: "Randomisation gives every population member an equal chance of selection.",
      },
    ],
    keyTakeaways: [
      "A biased sample cannot be fixed by making it larger.",
      "Watch out for Selection Bias and Survivorship Bias.",
    ],
  },
  {
    id: "st-11",
    slug: "hypothesis-testing",
    subjectId: "statistics",
    title: "Hypothesis Testing",
    level: "Intermediate",
    estimatedMinutes: 9,
    simpleIntro:
      "Hypothesis testing is a structured courtroom trial for numbers. You start by assuming 'nothing changed' (Null Hypothesis), then check whether your observed difference is big enough to be real—or just random luck.",
    whyItMatters:
      "Businesses run A/B tests on prices, emails, and checkout buttons every week. Hypothesis testing stops teams from celebrating random noise.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "A green Checkout button gets 5.4% conversion vs 4.8% for the old button. Hypothesis testing checks if that +0.6% lift is statistically real (`p < 0.05`) or just random chance.",
    },
    visual: {
      type: "flow",
      title: "How a Hypothesis Test Works",
      caption: "p-value < 0.05 means 'unlikely to be pure luck'.",
      items: [
        { label: "H₀ (Null Hypothesis)", detail: "No real difference between A and B" },
        { label: "H₁ (Alternative)", detail: "There IS a real difference" },
        { label: "Calculate p-value", detail: "If p < 0.05 -> Reject H₀ (Significant!)", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "State H₀ and H₁ before looking at results", detail: "Prevents moving the goalposts." },
      { stepTitle: "Check the p-value", detail: "If `p < 0.05`, there is less than a 5% chance of seeing this result if H₀ were true." },
      { stepTitle: "Check practical significance too", detail: "A 0.01% lift can be 'statistically significant' with 10M users yet worthless to the business." },
    ],
    practicalExample: {
      title: "Two-Sample t-Test in Python (`scipy`)",
      language: "python",
      code: `from scipy import stats
t_stat, p_val = stats.ttest_ind(group_a, group_b)
print(f"p-value: {p_val:.4f}")`,
      explanation: "If `p_val < 0.05`, the difference between Group A and Group B is statistically significant.",
    },
    commonMistakes: [
      { mistake: "Peeking at an A/B test every hour and stopping the moment `p < 0.05`.", fix: "Decide sample size upfront and let the test run its full planned duration." },
    ],
    practiceExercise: {
      prompt: "An A/B test finishes with `p = 0.24`. Using the standard `0.05` threshold, should you declare a winner?",
      hint: "Compare 0.24 to 0.05.",
      solution: "No—`0.24 > 0.05`, meaning there is a 24% chance this difference happened by random luck. Fail to reject H₀.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "p-Value Decision",
      prompt: "Which p-value gives the strongest evidence against the Null Hypothesis (H₀)?",
      options: ["p = 0.45", "p = 0.08", "p = 0.003"],
      correctIndex: 2,
      revealExplanation: "Smaller p-values indicate stronger evidence that the observed difference is real.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What does `p < 0.05` mean in a standard hypothesis test?",
        options: [
          "The result is statistically significant at the 5% level",
          "The Null Hypothesis is 95% proven true",
          "5% of data was deleted",
        ],
        correctIndex: 0,
        explanation: "When `p < 0.05`, we reject H₀ because such a difference is unlikely under random chance alone.",
      },
    ],
    keyTakeaways: [
      "H₀ = no difference; p-value measures how surprising data is if H₀ is true.",
      "Pair statistical significance (`p < 0.05`) with business impact.",
    ],
  },
  {
    id: "st-12",
    slug: "confidence-intervals",
    subjectId: "statistics",
    title: "Confidence Intervals",
    level: "Intermediate",
    estimatedMinutes: 7,
    simpleIntro:
      "Instead of giving a single point estimate like 'Conversion is 5.2%', a Confidence Interval gives an honest range—like 'We are 95% confident true conversion is between 4.8% and 5.6%.'",
    whyItMatters:
      "Showing a range communicates uncertainty clearly and prevents executives from overreacting to tiny sample fluctuations.",
    realLifeExample: {
      industry: "Product",
      scenario:
        "A survey of 100 users shows 60% satisfaction (±9.6% margin of error). Surveying 1,000 users shrinks the 95% Confidence Interval to 57%–63%.",
    },
    visual: {
      type: "comparison",
      title: "Sample Size vs Interval Width",
      caption: "Larger samples produce narrower, more precise confidence intervals.",
      items: [
        { label: "Small Sample (n = 50)", detail: "Wide interval: 46% to 74% (high uncertainty)" },
        { label: "Large Sample (n = 2,000)", detail: "Narrow interval: 58% to 62% (high precision)", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Point Estimate ± Margin of Error", detail: "At 95% confidence, Margin ≈ `1.96 × Standard_Error`." },
      { stepTitle: "Compare intervals", detail: "If two options' intervals are clearly separated, the difference is meaningful." },
    ],
    practicalExample: {
      title: "95% Confidence Interval in Excel",
      language: "excel",
      code: `=CONFIDENCE.T(0.05, STDEV.S(A2:A100), COUNT(A2:A100))`,
      explanation: "Returns the `±` margin of error you add and subtract from the Mean.",
    },
    commonMistakes: [
      { mistake: "Presenting a tiny 20-person survey result without mentioning its wide margin of error.", fix: "Always show sample size `n` and/or confidence interval on survey results." },
    ],
    practiceExercise: {
      prompt: "If average spend is `\$50` with a 95% margin of error of `±\$4`, what is the 95% Confidence Interval?",
      hint: "Subtract and add 4.",
      solution: "`\$46 to \$54`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Precision Check",
      prompt: "How can you make a 95% Confidence Interval narrower (more precise)?",
      options: ["Increase the sample size", "Decrease the sample size", "Remove the Mean"],
      correctIndex: 0,
      revealExplanation: "More observations reduce standard error and narrow the interval.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "What happens to a Confidence Interval when sample size `n` increases?",
        options: ["It becomes narrower", "It becomes wider", "It stays identical"],
        correctIndex: 0,
        explanation: "Larger samples give more precise estimates (narrower intervals).",
      },
    ],
    keyTakeaways: [
      "Confidence Intervals report a realistic range: `Estimate ± Margin of Error`.",
      "Larger samples = narrower, more reliable intervals.",
    ],
  },
  {
    id: "st-13",
    slug: "practical-business-examples",
    subjectId: "statistics",
    title: "Practical Business Statistics Examples",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "Putting statistics to work means combining Mean/Median, Standard Deviation, Correlation, and Hypothesis Testing to solve real company dilemmas.",
    whyItMatters:
      "Employers test statistical thinking with realistic business scenarios, not textbook formulas.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Before launching free express shipping, an analyst checks: Median order value (\$42), 95th percentile shipping cost (\$14), and runs a 2-week A/B test to prove profit per visitor rises.",
    },
    visual: {
      type: "flow",
      title: "Statistical Decision Checklist",
      caption: "4 quick questions before any business recommendation.",
      items: [
        { label: "1. Centre & Shape", detail: "Is it skewed? Use Median if yes." },
        { label: "2. Spread & Outliers", detail: "Are extreme values distorting totals?" },
        { label: "3. Sample Size", detail: "Is n large enough to trust?" },
        { label: "4. Significance", detail: "Could this difference be random luck?", highlight: true },
      ],
    },
    stepByStep: [
      { stepTitle: "Check the baseline", detail: "Compare Median and Mean first." },
      { stepTitle: "Segment before concluding", detail: "Watch for Simpson's Paradox—where overall averages reverse inside segments!" },
    ],
    practicalExample: {
      title: "Checking Summary Stats by Segment in Pandas",
      language: "python",
      code: `df.groupby('channel')['order_value'].agg(['count', 'mean', 'median', 'std'])`,
      explanation: "One line shows sample size, mean, median, and spread for every marketing channel.",
    },
    commonMistakes: [
      { mistake: "Ignoring sample size when comparing percentages (e.g., '100% conversion' from 1 visitor).", fix: "Always display `count` alongside rates." },
    ],
    practiceExercise: {
      prompt: "Channel A had 2 clicks and 1 sale (50% conversion). Channel B had 1,000 clicks and 100 sales (10% conversion). Why shouldn't you shift all budget to Channel A?",
      hint: "Look at sample size and confidence interval.",
      solution: "Channel A only has `n = 2` clicks—its 50% rate has a massive margin of error and isn't statistically reliable yet.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Sample Size Trap",
      prompt: "Which metric should ALWAYS sit next to a conversion rate in an executive table?",
      options: ["Sample size / total denominator (e.g., Visits or Orders)", "Font size", "Row number"],
      correctIndex: 0,
      revealExplanation: "Showing the denominator prevents overreacting to tiny samples like 1/2 = 50%.",
    },
    knowledgeCheck: [
      {
        id: "q1",
        question: "If `Mean = $120` and `Median = $45` for customer spend, which metric better represents a typical customer?",
        options: ["Median ($45)", "Mean ($120)", "Range"],
        correctIndex: 0,
        explanation: "The large gap proves right-skewness, making Median the better typical value.",
      },
    ],
    keyTakeaways: [
      "Always pair rates with sample counts (`n`).",
      "Combine Median, SD, and A/B significance checks for rock-solid business advice.",
    ],
  },
];
