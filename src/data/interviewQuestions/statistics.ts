import { InterviewQuestion } from "@/utils/types";

export const STATISTICS_INTERVIEW_QUESTIONS: Record<string, InterviewQuestion[]> = {
  "statistics/mean-median-and-mode": [
    {
      id: "iq-stat-1-1",
      question:
        "When analyzing customer order values or employee salaries, why can reporting only the Mean be misleading, and how should you present central tendency instead?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding of outlier sensitivity, right-skewed business distributions, and practical executive reporting (Median + Mean together).",
      sampleAnswer:
        "The Mean adds every value and divides by the count, so a tiny number of extreme outliers pulls it strongly toward the tail. For example, if 9 orders are around $40 and 1 wholesale order is $5,000, the Mean jumps to ~$536—which doesn't represent any typical customer—while the Median stays right at $40. Because revenue, salaries, and support wait times are almost always right-skewed, I report the Median to describe a 'typical' observation, while still tracking the Mean (or Total/Count) when Finance cares about total revenue capacity. Reporting both side by side also immediately signals skewness.",
      keyPoints: [
        "Mean is pulled by extreme outliers; Median reflects the 50th-percentile typical case.",
        "Always check Median vs Mean on skewed money or duration metrics.",
        "Mode is best for nominal categories (e.g., most popular payment method or size).",
      ],
      quickCheck: {
        prompt:
          "Five support tickets took `[4, 5, 5, 6, 40]` minutes to resolve. What are the Mean and Median?",
        options: [
          "Mean = 12 min, Median = 5 min",
          "Mean = 5 min, Median = 12 min",
          "Mean = 12 min, Median = 6 min",
          "Mean = 6 min, Median = 5 min",
        ],
        correctIndex: 0,
        explanation:
          "Sum = `4+5+5+6+40 = 60`, so Mean = `60/5 = 12` minutes. Sorted middle value (3rd of 5) is `5` minutes.",
      },
    },
    {
      id: "iq-stat-1-2",
      question:
        "Suppose a product manager asks for 'the average user session length,' and you find a huge gap between Mean (18 mins) and Median (3.5 mins). How do you investigate and explain this?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Diagnostic thinking: checking for data bugs (tabs left open overnight, bots) vs genuine power-user segments before choosing a metric.",
      sampleAnswer:
        "A 5x gap between Mean and Median proves strong right-skewness or outliers. First, I plot a histogram and inspect the top 1% longest sessions to see whether they are data-tracking bugs—like browsers left open for 12 hours without a session timeout—or real binge users. If they are logging artifacts, I cap or clean sessions using a timeout rule; if they are real power users, I segment users (casual vs power users) and report the Median (3.5 mins) for the typical session alongside percentiles like P90 so the PM sees the full picture.",
      keyPoints: [
        "A large `Mean > Median` gap warrants inspecting the upper tail first.",
        "Distinguish tracking bugs (unclosed sessions/bots) from genuine power-user segments.",
        "Percentiles (P50, P90) communicate skewed behavior far better than a single Mean.",
      ],
      followUpTip:
        "Mention Winsorizing or trimmed means as an alternative when comparing skewed metrics over time.",
      quickCheck: {
        prompt:
          "Which measure of central tendency is the ONLY one valid for a non-numeric categorical column like `Payment_Method` (`Card`, `PayPal`, `Apple Pay`)?",
        options: ["Mean", "Median", "Mode"],
        correctIndex: 2,
        explanation:
          "Categories cannot be summed (`Mean`) or meaningfully ordered (`Median`), so `Mode` (most frequent category) is the valid metric.",
      },
    },
    {
      id: "iq-stat-1-3",
      question:
        "When is the Mean actually MORE useful than the Median in a business decision?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Nuance beyond 'Median is always better'—recognizing that total capacity, total cost, and expected value calculations depend directly on the Mean.",
      sampleAnswer:
        "The Mean is essential whenever you need to scale up to a total budget or capacity: `Total = Mean × Count`. For instance, if an airline estimates luggage weight or an ops manager budgets warehouse packing cost per order, using the Median ignores heavy outlier orders that still consume real budget. Similarly, Customer Lifetime Value (LTV) multiplied by total customers uses the Mean because high-spending whales contribute real cash flow to the business.",
      keyPoints: [
        "Mean preserves total sum (`Mean × N = Total`), which Median does not.",
        "Use Mean for revenue forecasting, unit economics, and resource capacity planning.",
      ],
    },
  ],

  "statistics/range-and-variance": [
    {
      id: "iq-stat-2-1",
      question:
        "Two delivery couriers both average 3.0 days per shipment. Why must an analyst check Range and Variance before choosing between them?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding that identical averages can hide wildly different reliability/risk profiles, and why Variance beats Range.",
      sampleAnswer:
        "An average alone hides consistency. Courier A might deliver reliably between 2 and 4 days (low variance), while Courier B delivers half in 1 day and half in 5 days (high variance)—causing missed SLA promises and angry customers even though both average 3.0 days. While `Range = Max - Min` is a quick check, a single freak storm delay inflates the Range dramatically. Variance averages the squared deviations from the mean across every single shipment, giving a full picture of operational consistency.",
      keyPoints: [
        "Center metrics without spread metrics hide reliability and SLA risk.",
        "Range (`Max - Min`) depends on just two extreme points.",
        "Variance captures every observation's squared distance from the Mean.",
      ],
      quickCheck: {
        prompt:
          "Why does the Variance formula square each deviation `(x - mean)²` before averaging?",
        options: [
          "To convert dollars into percentages",
          "Because positive and negative deviations would otherwise cancel out to zero, and squaring penalizes large swings",
          "To make the number smaller than the Mean",
        ],
        correctIndex: 1,
        explanation:
          "The sum of unsquared deviations around the mean is always `0`. Squaring makes all terms non-negative and weights large outliers heavily.",
      },
    },
    {
      id: "iq-stat-2-2",
      question:
        "What is the difference between sample variance (`VAR.S` / `ddof=1`) and population variance (`VAR.P` / `ddof=0`), and which do analysts normally use?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowledge of Bessel's correction (`n - 1` vs `n`) and why sample statistics default to `n - 1`.",
      sampleAnswer:
        "Population variance (`VAR.P`) divides the sum of squared deviations by `N`, which is appropriate only when you possess every single record of the entire group you care about. In practice, analysts almost always analyze a subset (sample) of past orders or users to infer ongoing behavior, so we use Sample Variance (`VAR.S` in Excel, Pandas `.var()` default `ddof=1`), which divides by `n - 1`. Dividing by `n - 1` (Bessel's correction) corrects the slight downward bias caused by measuring spread around a sample mean rather than the true population mean. With large datasets (thousands of rows), the numeric difference is tiny, though `VAR.S` remains best practice.",
      keyPoints: [
        "Sample variance divides by `n - 1` (`VAR.S`); population variance divides by `N` (`VAR.P`).",
        "Using `n - 1` prevents underestimating spread when generalizing from a sample.",
      ],
      quickCheck: {
        prompt:
          "If every single transaction in a dataset equals `$25.00`, what is the Variance?",
        options: ["25", "1", "0", "Undefined"],
        correctIndex: 2,
        explanation:
          "When all values equal the mean (`$25`), every deviation is `0`, so Variance is `0`.",
      },
    },
  ],

  "statistics/standard-deviation": [
    {
      id: "iq-stat-3-1",
      question:
        "Why do analysts prefer presenting Standard Deviation instead of Variance to business stakeholders, and how do you interpret it in plain English?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear explanation of original units (`√Variance`) and using SD as a practical ruler for 'typical vs unusual'.",
      sampleAnswer:
        "Because Variance squares deviations, its units are squared (like 'dollars squared' or 'minutes squared'), which makes no intuitive sense in a boardroom. Taking the square root gives Standard Deviation (SD), restoring the original units. In plain English, SD tells stakeholders the typical wiggle room around the average: if daily support wait time averages 6 minutes with an SD of 1 minute, wait times between 5 and 7 minutes are everyday normal, whereas a 10-minute wait (4 SDs above average) signals a real operational incident.",
      keyPoints: [
        "Standard Deviation = `√Variance`, bringing spread back into original units ($, mins, kg).",
        "In roughly bell-shaped data: ~68% fall within ±1 SD, ~95% within ±2 SD, ~99.7% within ±3 SD.",
      ],
      quickCheck: {
        prompt:
          "Mean daily signups are `400` with Standard Deviation `25` (roughly Normal). Today had `420` signups. How should you interpret this?",
        options: [
          "Extreme positive anomaly (>3 SD)",
          "Within 1 SD of the mean—normal day-to-day variation",
          "Statistically impossible",
        ],
        correctIndex: 1,
        explanation:
          "`420` is only `+0.8` Standard Deviations above `400` (`(420-400)/25 = 0.8`), comfortably inside normal daily fluctuation.",
      },
    },
    {
      id: "iq-stat-3-2",
      question:
        "How would you compare the consistency of two metrics measured on completely different scales—for instance, daily Sales ($ Mean = $10,000, SD = $1,500) vs daily Order Count (Mean = 200, SD = 60)?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Use of Coefficient of Variation (`CV = SD / Mean`) for scale-free comparison of relative variability.",
      sampleAnswer:
        "Comparing raw SDs (`$1,500` vs `60` orders) is meaningless because the units and magnitudes differ. Instead, I compute the Coefficient of Variation (`CV = SD / Mean`), which expresses spread as a percentage of the mean. Sales has `CV = 1,500 / 10,000 = 15%`, while Order Count has `CV = 60 / 200 = 30%`. So Order Count is actually twice as volatile relative to its average as total Sales.",
      keyPoints: [
        "Raw SD depends on measurement units and scale.",
        "Coefficient of Variation (`SD / Mean`) enables apples-to-apples volatility comparisons.",
      ],
      quickCheck: {
        prompt:
          "Product A has Mean = `100` and SD = `10`. Product B has Mean = `1,000` and SD = `50`. Which product has LOWER relative variability (Coefficient of Variation)?",
        options: [
          "Product A (CV = 10%)",
          "Product B (CV = 5%)",
          "Both have identical relative variability",
        ],
        correctIndex: 1,
        explanation:
          "Product B's CV is `50 / 1,000 = 5%`, which is half of Product A's `10 / 100 = 10%`.",
      },
    },
    {
      id: "iq-stat-3-3",
      question:
        "When can applying the 'Mean ± 2 SD' (95%) rule lead to absurd conclusions in business datasets?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Awareness that the Empirical Rule assumes a symmetric, bell-shaped distribution and fails on heavily skewed data (e.g., yielding impossible negative bounds).",
      sampleAnswer:
        "If order values are heavily right-skewed—say Mean = `$45` and SD = `$60` because of occasional large orders—then `Mean - 2×SD` gives `-$75`, which is impossible for an order price! The 68–95–99.7 rule only applies to roughly Normal (symmetric) distributions. Whenever a distribution is strongly skewed (where SD is large relative to the Mean or `Mean >> Median`), I rely on Median and Interquartile Range (IQR / 25th–75th percentiles) instead.",
      keyPoints: [
        "The 68–95–99.7 rule requires an approximately Normal distribution.",
        "Watch for `SD > Mean` on positive-only metrics as a clear warning sign of heavy skewness.",
      ],
    },
  ],

  "statistics/percentages-and-ratios": [
    {
      id: "iq-stat-4-1",
      question:
        "A marketing manager says, 'Our email click rate jumped from 4% to 6%—that's a 2% improvement!' Why is that phrasing ambiguous, and how do you clarify it accurately?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear distinction between percentage points (absolute difference) and relative percentage change.",
      sampleAnswer:
        "Saying '2% improvement' mixes up percentage points with relative percentage change. Moving from 4% to 6% is a `+2 percentage point` (or `+200 basis points`) absolute increase, which equals a `(6 - 4) / 4 = +50%` relative increase in click rate! I always write both or label explicitly: 'Click rate increased by 2 percentage points (a 50% relative lift), from 4.0% to 6.0%.' That prevents executives from underestimating or overstating campaign impact.",
      keyPoints: [
        "Percentage points (`pp`) = simple subtraction (`6% - 4% = +2 pp`).",
        "Relative % change = `(New - Old) / Old` (`(6 - 4) / 4 = +50%`).",
        "State both explicitly in executive summaries to eliminate ambiguity.",
      ],
      quickCheck: {
        prompt:
          "Churn drops from `10%` in Q1 to `8%` in Q2. Which statement is mathematically accurate?",
        options: [
          "Churn fell by 20 percentage points",
          "Churn fell by 2 percentage points (a 20% relative reduction)",
          "Churn fell by 25% relative",
        ],
        correctIndex: 1,
        explanation:
          "`10% - 8% = 2 percentage points`, and `(8 - 10) / 10 = -20%` relative reduction.",
      },
    },
    {
      id: "iq-stat-4-2",
      question:
        "Last month a product sold $0; this month it sold $500. How do you handle percentage growth calculations when the baseline (`Old`) is zero, and why can't you simply average regional % changes?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Safe-division handling (`IFERROR` / `DIVIDE` / `NULLIF`), plus recognizing Simpson's/aggregation mistakes when averaging ratios.",
      sampleAnswer:
        "Mathematically, `(500 - 0) / 0` is undefined because division by zero is infinite. In Excel or SQL/DAX, I use `IFERROR(..., BLANK())` or `NULLIF(old_val, 0)` to display `'New'` or `N/A` rather than `#DIV/0!`—or avoid showing `0%` growth, which falsely implies zero improvement! Also, you should never take a simple average of percentages across regions (e.g., averaging `+50%` in a tiny $1k market and `-5%` in a $1M market); always compute `(Total_New - Total_Old) / Total_Old` from the underlying totals.",
      keyPoints: [
        "Guard against zero baselines with `IFERROR`, `DIVIDE`, or SQL `NULLIF`.",
        "Return `'N/A'` or `'New'` rather than `0%` when baseline was zero.",
        "Never average percentage changes across unequal group sizes—aggregate numerators and denominators first.",
      ],
      quickCheck: {
        prompt:
          "Region A grew `+100%` (from `$100` to `$200`). Region B shrank `-10%` (from `$10,000` to `$9,000`). What is the true total company % change?",
        options: [
          "+45.0% (average of +100% and -10%)",
          "-8.9% (Total went from $10,100 to $9,200)",
          "+90.0%",
        ],
        correctIndex: 1,
        explanation:
          "Total Old = `$10,100`, Total New = `$9,200`, so `(9,200 - 10,100) / 10,100 = -8.91%`.",
      },
    },
    {
      id: "iq-stat-4-3",
      question:
        "Suppose a stock or revenue metric drops by 50% one month and grows by 50% the next month. Are you back to the starting value?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Understanding of asymmetric percentage bases.",
      sampleAnswer:
        "No—you end up 25% below where you started! Starting at `$100`, a 50% drop takes you to `$50`. A subsequent 50% increase is calculated on the new `$50` base (`50 × 1.5 = $75`), not the original `$100`. To recover from a 50% drop, you actually need a `+100%` gain (`$50` back to `$100`). Keeping track of changing denominators prevents misreading recovery trends.",
      keyPoints: [
        "Percentage changes are not symmetric because the denominator changes.",
        "A `-x%` drop requires more than `+x%` growth to return to baseline.",
      ],
    },
  ],

  "statistics/probability-basics": [
    {
      id: "iq-stat-5-1",
      question:
        "How do you use conditional probability (`P(A | B)`) to diagnose drop-offs in an e-commerce checkout funnel?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Connecting `P(Step 2 | Step 1)` directly to step-by-step funnel conversion rates and bottleneck identification.",
      sampleAnswer:
        "Overall conversion `P(Purchase)` might be 3%, which doesn't tell a team what to fix. By breaking the journey into conditional probabilities—`P(Add to Cart | Product View)`, `P(Checkout | Cart)`, and `P(Purchase | Checkout)`—we isolate the exact bottleneck. For instance, if `P(Cart | View) = 20%`, `P(Checkout | Cart) = 60%`, and `P(Purchase | Checkout) = 25%`, we immediately see that 75% of users who already decided to buy are abandoning during checkout (perhaps due to surprise shipping fees or payment errors). Multiplying those conditional steps equals the overall 3% rate (`0.20 × 0.60 × 0.25 = 0.03`).",
      keyPoints: [
        "Conditional probability `P(A | B)` narrows the denominator to users who reached step B.",
        "Sequential funnel conversion multiplies step-by-step conditional probabilities.",
      ],
      quickCheck: {
        prompt:
          "Out of 1,000 site visitors, 250 add an item to their cart, and 50 of those complete a purchase. What is `P(Purchase | Added to Cart)`?",
        options: ["5%", "20%", "25%", "50%"],
        correctIndex: 1,
        explanation:
          "Given the user added to cart (250 users), 50 purchased: `50 / 250 = 0.20 = 20%`.",
      },
    },
    {
      id: "iq-stat-5-2",
      question:
        "Explain the difference between `P(A | B)` and `P(B | A)` using a real business example—why is confusing the two dangerous?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Awareness of base-rate fallacy / prosecutor's fallacy in churn, fraud, or marketing attribution.",
      sampleAnswer:
        "`P(A | B)` and `P(B | A)` reverse the denominator and can differ massively. For example, suppose 90% of churned customers contacted Support in their last month: `P(Contacted Support | Churned) = 90%`. A manager might mistakenly panic and assume contacting Support means a customer has a 90% chance of churning! However, if 5,000 happy customers also contacted Support and only 90 churned, then `P(Churned | Contacted Support)` is under 2%. Always verify which group sits in the denominator before triggering business actions.",
      keyPoints: [
        "`P(A | B) ≠ P(B | A)` unless base rates match.",
        "Always check the denominator (base rate) before acting on 'profile of churners' stats.",
      ],
      followUpTip:
        "Mention Bayes' Theorem conceptually as the bridge that connects `P(A | B)` and `P(B | A)` using base rates.",
      quickCheck: {
        prompt:
          "If historical churn probability is `P(Churn) = 0.12`, what is the complement probability `P(Retained)`?",
        options: ["0.12", "0.88", "1.12"],
        correctIndex: 1,
        explanation:
          "By the complement rule, `P(Not A) = 1 - P(A) = 1 - 0.12 = 0.88` (88%).",
      },
    },
    {
      id: "iq-stat-5-3",
      question:
        "When can you multiply `P(A) × P(B)` to find the probability that both events happen, and when does that fail?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding of statistical independence vs dependent events.",
      sampleAnswer:
        "You can multiply `P(A) × P(B)` only when events A and B are independent—meaning knowing A happened gives zero information about whether B happens. For example, two random visitors independently converting might be treated as independent. However, if A is 'Customer bought a laptop' and B is 'Customer bought a laptop sleeve,' those events are strongly dependent (`P(B | A) >> P(B)`), so multiplying `P(A) × P(B)` drastically underestimates joint purchases. For dependent events, you must use `P(A and B) = P(A) × P(B | A)`.",
      keyPoints: [
        "`P(A and B) = P(A) × P(B)` holds ONLY for independent events.",
        "Use `P(A) × P(B | A)` whenever events influence each other (e.g., repeat purchases or basket affinity).",
      ],
    },
  ],

  "statistics/distributions": [
    {
      id: "iq-stat-6-1",
      question:
        "How do you quickly tell whether a numeric dataset is symmetric, right-skewed, or left-skewed before even plotting a chart, and why does that shape matter for downstream analysis?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Comparing Mean vs Median, plus checking histograms/skewness for choosing parametric vs non-parametric summaries and transformations.",
      sampleAnswer:
        "A fast diagnostic is comparing Mean and Median: in a symmetric Normal distribution, `Mean ≈ Median`; in a right-skewed distribution (long upper tail like income or order spend), extreme high values pull `Mean > Median`; and in a left-skewed distribution (like delivery on-time scores or age at retirement), low outliers pull `Mean < Median`. I still plot a histogram (or KDE) to check for bimodal peaks—two distinct clusters like 'weekday commuters vs weekend shoppers' can make `Mean ≈ Median` look symmetric on paper while hiding two completely separate user groups! Shape dictates whether to use Mean/SD/Z-score vs Median/IQR, or apply a log transform in modeling.",
      keyPoints: [
        "`Mean > Median` indicates right skew; `Mean < Median` indicates left skew.",
        "Always plot a histogram too—bimodal distributions can have `Mean ≈ Median`.",
        "Skewed distributions favor Median/IQR over Mean/SD.",
      ],
      quickCheck: {
        prompt:
          "Customer spend has `Mean = $145` and `Median = $52`. Which distribution shape does this indicate?",
        options: [
          "Symmetric Normal distribution",
          "Right-skewed (positively skewed) distribution",
          "Left-skewed (negatively skewed) distribution",
        ],
        correctIndex: 1,
        explanation:
          "Because extreme high spenders pull the Mean (`$145`) well above the Median (`$52`), the distribution has a long right tail.",
      },
    },
    {
      id: "iq-stat-6-2",
      question:
        "Which chart types reveal distribution shape best, and why is choosing the wrong bin width in a histogram dangerous?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Understanding histograms, boxplots, and violin plots, plus how too few or too many histogram bins distort interpretation.",
      sampleAnswer:
        "A histogram or density (KDE) plot is best for inspecting the full shape, modality, and tails of a single continuous variable, while a boxplot summarizes quartiles and outliers compactly across many segments side by side. In a histogram, bin width matters enormously: choosing only 3 huge bins smooths away bimodal peaks or gaps, making skewed or grouped data look uniform; choosing 500 tiny bins turns the chart into noisy spikes. I test multiple bin counts (or Seaborn's default auto-binning plus `kde=True`) to confirm patterns are real.",
      keyPoints: [
        "Use Histograms/KDE for detailed shape; Boxplots for comparing distributions across groups.",
        "Too few bins hide bimodal clusters; too many bins create visual noise.",
      ],
      quickCheck: {
        prompt:
          "If a boxplot has a very long upper whisker and many dots above it, while the median line sits near the bottom of the box, the data is:",
        options: [
          "Left-skewed",
          "Right-skewed",
          "Uniformly distributed",
        ],
        correctIndex: 1,
        explanation:
          "A compressed lower half and stretched upper whisker/outliers indicate a long right tail (right-skewed).",
      },
    },
    {
      id: "iq-stat-6-3",
      question:
        "Why does the Normal distribution show up so often in A/B testing even when underlying user metrics (like revenue per user) are heavily right-skewed?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Intuitive explanation of the Central Limit Theorem (distribution of sample means becomes Normal as `n` grows).",
      sampleAnswer:
        "Even when individual user spend is heavily right-skewed, the Central Limit Theorem tells us that if we take sufficiently large random samples (typically `n >= 30`, or larger for extreme skew), the distribution of the *sample mean* itself approaches a Normal bell curve. That is why t-tests and z-tests on average revenue per visitor still work well in large-scale A/B experiments—though for extreme skew or small samples, checking with a Mann-Whitney test or bootstrap confidence interval is safer.",
      keyPoints: [
        "The Central Limit Theorem applies to sample averages, not raw individual values.",
        "For small samples with heavy skew, prefer non-parametric or bootstrap methods.",
      ],
    },
  ],

  "statistics/outliers": [
    {
      id: "iq-stat-7-1",
      question:
        "Compare the IQR (`1.5 × IQR`) rule and the Z-score (`|Z| > 3`) method for detecting outliers. Which should you use on skewed revenue data and why?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Knowing that extreme outliers inflate Mean and SD (masking themselves in Z-scores), whereas Median and IQR are robust.",
      sampleAnswer:
        "The Z-score method flags values more than 3 Standard Deviations from the Mean (`Z = (x - Mean)/SD`), which works great for roughly Normal data. However, on skewed data like order revenue, extreme outliers themselves inflate both the Mean and the Standard Deviation—a phenomenon called masking—causing genuine outliers to fall below `Z = 3`. By contrast, the IQR rule uses `Q1` (25th percentile) and `Q3` (75th percentile), flagging points below `Q1 - 1.5×IQR` or above `Q3 + 1.5×IQR`. Because quartiles ignore extreme tails, the IQR rule is far more robust for skewed business data.",
      keyPoints: [
        "Z-score uses Mean and SD, making it sensitive to the very outliers it tries to detect.",
        "IQR (`Q3 - Q1`) uses percentiles, making it robust for skewed data.",
        "In Excel, use `PERCENTILE.INC` for Q1/Q3 or `(x - AVERAGE)/STDEV.S` for Z-scores.",
      ],
      quickCheck: {
        prompt:
          "In a dataset with `Q1 = 20` and `Q3 = 40`, what is the upper IQR fence (`Q3 + 1.5 × IQR`) above which points are flagged as outliers?",
        options: ["50", "60", "70", "80"],
        correctIndex: 2,
        explanation:
          "`IQR = 40 - 20 = 20`. Upper fence = `Q3 + 1.5 × 20 = 40 + 30 = 70`.",
      },
    },
    {
      id: "iq-stat-7-2",
      question:
        "You detect 15 extreme values in a customer spend table using the IQR rule. Should you automatically delete them before reporting?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Critical judgment: never blindly drop outliers; investigate root causes (data error vs genuine VIP/B2B whale) and handle accordingly.",
      sampleAnswer:
        "Never delete outliers blindly—they are often the most valuable or most broken records in the table! First, I investigate what caused those 15 rows: are they data entry typos (e.g., `$999999` placeholder or extra zero), test transactions, or legitimate B2B wholesale buyers? If they are clear data errors or internal test orders, I remove or correct them and document the rule. If they are real whale customers, deleting them hides critical revenue! Instead, I segment B2B vs B2C customers, or report Median/IQR alongside total revenue so outliers don't distort typical customer behavior without erasing real money.",
      keyPoints: [
        "Classify outliers first: measurement/entry errors vs true rare events.",
        "Only remove verified errors or out-of-scope test records.",
        "For real extreme customers, segment them or use robust statistics (Median/IQR).",
      ],
      followUpTip:
        "Mention running sensitivity checks—showing key findings both with and without extreme outliers—to build stakeholder trust.",
      quickCheck: {
        prompt:
          "A metric has Mean = `80` and Standard Deviation = `10`. What is the Z-score of an observation equal to `50`?",
        options: ["+3.0", "-3.0", "-0.3", "0"],
        correctIndex: 1,
        explanation:
          "`Z = (50 - 80) / 10 = -30 / 10 = -3.0` (3 Standard Deviations below the mean).",
      },
    },
    {
      id: "iq-stat-7-3",
      question:
        "What is the Modified Z-Score (using Median and MAD), and when might an analyst use it instead of standard Z-scores?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowledge of robust z-scoring (`MAD` = Median Absolute Deviation) when data is non-Normal or small-sample.",
      sampleAnswer:
        "Standard Z-scores rely on Mean and SD, which break down when multiple outliers cluster in the same tail. A Modified Z-Score replaces Mean with Median and SD with Median Absolute Deviation (`MAD = median(|x - median|)`), scaled by `0.6745`: `M_i = 0.6745 * (x_i - Median) / MAD`, typically flagging `|M_i| > 3.5`. It gives a Z-score-like threshold without letting outliers corrupt the baseline scale.",
      keyPoints: [
        "Replaces Mean/SD with Median/MAD so outliers don't distort the detector itself.",
        "Common anomaly threshold is `|Modified Z| > 3.5`.",
      ],
    },
  ],

  "statistics/correlation": [
    {
      id: "iq-stat-8-1",
      question:
        "An analyst finds a correlation of `r = 0.02` between `Discount %` and `Customer Satisfaction` and concludes there is no relationship. Why could that conclusion be wrong?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding that Pearson `r` only measures LINEAR relationships and fails on U-shaped/curved patterns or unplotted data (Anscombe's Quartet).",
      sampleAnswer:
        "Pearson correlation `r` only measures straight-line (linear) association! Always plot a scatter plot before concluding 'no relationship.' For example, moderate discounts (10–20%) might boost satisfaction, while huge 70% clearance discounts might signal low-quality damaged goods and hurt satisfaction—forming an inverted U-shape where positive and negative slopes cancel out to `r ≈ 0`. Similarly, a single extreme outlier or distinct sub-clusters can collapse or inflate `r` completely, as famously shown by Anscombe's Quartet.",
      keyPoints: [
        "Pearson `r` detects linear correlation only, not curves or U-shapes.",
        "Always inspect a Scatter Plot alongside `CORREL()` or `df.corr()`.",
        "Use Spearman rank correlation when relationships are monotonic but non-linear.",
      ],
      quickCheck: {
        prompt:
          "You compute Pearson correlation between `Product_Price` and `Units_Sold` and get `r = -0.86`. What does this tell you?",
        options: [
          "There is a weak positive relationship",
          "Higher prices are strongly associated with lower units sold linearly",
          "Higher prices definitely cause zero sales",
        ],
        correctIndex: 1,
        explanation:
          "`r = -0.86` is close to `-1.0`, indicating a strong negative linear association (though causation still requires checking confounders).",
      },
    },
    {
      id: "iq-stat-8-2",
      question:
        "Walk through an example of 'Correlation does not imply Causation' in a business analytics setting, and how you would test whether a relationship is actually causal.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Ability to identify confounding variables (like seasonality or user intent) and suggest controlled A/B tests or quasi-experimental checks.",
      sampleAnswer:
        "Suppose we find a strong positive correlation (`r = +0.84`) between 'Users viewing the Help Center' and 'Customer Churn.' Does reading Help articles cause users to cancel? Almost certainly not—the confounding variable is 'experiencing a product bug or frustration,' which drives both Help visits and cancellations! Another classic example is paid search ads correlating strongly with December sales when holiday seasonality drives both. To prove causation rather than mere association, we need a randomized controlled experiment (A/B test) or, when randomization isn't possible, time-lag/difference-in-differences analysis controlling for confounders.",
      keyPoints: [
        "Confounding variables (seasonality, intent, city size) create spurious correlations.",
        "Reverse causality (`churn risk -> support visits`) is common in product analytics.",
        "Randomized A/B tests are the gold standard for establishing causation.",
      ],
      quickCheck: {
        prompt:
          "Ice cream sales and drowning incidents show `r = +0.89` over 12 months. What is the most likely explanation?",
        options: [
          "Ice cream causes drowning",
          "Hot summer weather is a confounding variable driving both up simultaneously",
          "Pearson correlation cannot exceed 0.5",
        ],
        correctIndex: 1,
        explanation:
          "Temperature/seasonality is a classic third (confounding) variable affecting both metrics independently.",
      },
    },
    {
      id: "iq-stat-8-3",
      question:
        "When would you use Spearman's rank correlation instead of Pearson's `r`?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowing Spearman measures monotonic rank order and resists outliers and non-linear monotonic curves.",
      sampleAnswer:
        "Pearson `r` is sensitive to extreme outliers and requires linear scaling. Spearman correlation converts both variables into ranks first (`df.corr(method='spearman')`), so it captures any consistently increasing or decreasing (monotonic) relationship—even curved ones like diminishing returns on ad spend—and prevents a few extreme billionaire or whale outliers from dominating the correlation coefficient.",
      keyPoints: [
        "Spearman operates on ranks, handling ordinal data, outliers, and monotonic curves.",
        "Pearson operates on raw values for strictly linear relationships.",
      ],
    },
  ],

  "statistics/regression-fundamentals": [
    {
      id: "iq-stat-9-1",
      question:
        "You fit a simple linear regression predicting monthly Sales from Ad Spend: `Sales = 12,000 + 3.8 * Ad_Spend` with `R² = 0.74`. Explain each number to a non-technical Marketing Director.",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Plain-English translation of intercept, slope, and R-squared without statistical jargon, plus noting model boundaries.",
      sampleAnswer:
        "In plain English: `$12,000` (the intercept) is our baseline monthly revenue from organic/repeat traffic even if we spend `$0` on ads—assuming `$0` is close to our observed range. The slope `3.8` means that within our historical budget range, every additional `$1` spent on ads is associated with roughly `$3.80` in additional monthly sales. And `R² = 0.74` means 74% of the month-to-month variation in sales is explained by changes in ad spend, while the remaining 26% comes from other factors like seasonality, pricing, or competitor promos.",
      keyPoints: [
        "Slope (`m`) = predicted change in Y per `+1` unit of X.",
        "Intercept (`b`) = baseline Y when `X = 0` (only meaningful if `0` is realistic).",
        "`R²` = proportion of variance in Y explained by the model (`0%` to `100%`).",
      ],
      quickCheck: {
        prompt:
          "Using `Sales = 12,000 + 3.8 * Ad_Spend`, what are predicted Sales when `Ad_Spend = $5,000`?",
        options: ["$19,000", "$23,400", "$31,000", "$60,000"],
        correctIndex: 2,
        explanation:
          "`12,000 + 3.8 × 5,000 = 12,000 + 19,000 = $31,000`.",
      },
    },
    {
      id: "iq-stat-9-2",
      question:
        "Your historical Ad Spend data ranges from `$2,000` to `$15,000` per month, and Finance wants to use your linear regression `Sales = 12,000 + 3.8 * Ad_Spend` to forecast what happens if they spend `$200,000` next month. What warning do you give them?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Recognizing the danger of extrapolation beyond observed data and diminishing marginal returns in marketing.",
      sampleAnswer:
        "I would strongly warn against extrapolating to `$200,000`, which is more than 13x our highest observed spend (`$15,000`). A linear equation assumes constant returns forever (`$3.80` per dollar), whereas real marketing channels hit saturation and diminishing returns—eventually running out of target audience so incremental ROAS drops sharply. Predictions are only trustworthy near our observed `$2k–$15k` range; scaling to `$200k` requires testing incremental budget steps or fitting a diminishing-returns (log/saturation) curve.",
      keyPoints: [
        "Linear models only approximate reality inside the observed X range.",
        "Extrapolation ignores saturation, capacity limits, and diminishing returns.",
      ],
      quickCheck: {
        prompt:
          "If a model predicting Revenue from Temperature has `R² = 0.85`, what does `0.85` mean?",
        options: [
          "The slope of the line is 0.85",
          "85% of the variation in Revenue is explained by Temperature",
          "Temperature causes 85% of sales",
        ],
        correctIndex: 1,
        explanation:
          "`R²` measures the fraction of variance in the outcome explained by the predictor(s), not slope and not causation.",
      },
    },
    {
      id: "iq-stat-9-3",
      question:
        "How do you check whether a linear regression model is actually a good fit beyond just looking at `R²`?",
      difficulty: "Advanced",
      category: "Technical",
      whatInterviewerLooksFor:
        "Inspecting residual plots (checking for random scatter vs curves/heteroscedasticity) and evaluating RMSE/MAE.",
      sampleAnswer:
        "A high `R²` alone can hide a curved pattern or extreme leverage points. First, I plot the residuals (`Actual - Predicted`) against Predicted values: in a healthy linear model, residuals look like random noise centered around zero with constant spread. If residuals form a U-shape, the true relationship is non-linear; if they fan out like a cone, variance is uneven (heteroscedasticity). Second, I check error metrics in business units—like RMSE or MAE (`$1,200` average error)—so stakeholders know the practical prediction accuracy.",
      keyPoints: [
        "Inspect residual plots for curves, cones, or outliers.",
        "Pair `R²` with practical error metrics like MAE or RMSE in original units.",
      ],
    },
  ],

  "statistics/sampling": [
    {
      id: "iq-stat-10-1",
      question:
        "A SaaS company sends an in-app NPS survey popup to active users on Tuesday morning, gets 5,000 responses, and reports '92% customer satisfaction!' What sampling biases make this number untrustworthy, and does getting 50,000 responses fix it?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Identifying Selection/Active-User Bias and Voluntary Response Bias, and understanding that bigger sample size does NOT cure biased sampling.",
      sampleAnswer:
        "Two major biases skew this result. First, Survivorship / Active-User Bias: users who already churned, couldn't log in, or abandoned onboarding never even see the Tuesday popup! Second, Voluntary Response Bias: only engaged or strongly opinionated users click popups. Crucially, increasing responses from 5,000 to 50,000 does NOT fix bias—a larger biased sample only makes you *more precisely wrong*. To fix it, we need a stratified random sample across all cohorts (new, infrequent, mobile, desktop, and recently churned users via email) rather than relying on in-app popups alone.",
      keyPoints: [
        "Bias comes from HOW a sample is collected, not how small it is.",
        "Bigger `n` reduces random noise (variance), NOT systematic bias.",
        "Watch for Survivorship Bias (ignoring churned/failed entities) and Selection Bias.",
      ],
      quickCheck: {
        prompt:
          "An analyst studies the habits of the top 50 retail stores that stayed open for 10+ years to list 'Guaranteed Secrets of Store Success.' Which bias is this?",
        options: [
          "Survivorship Bias",
          "Multicollinearity",
          "Recall Bias",
        ],
        correctIndex: 0,
        explanation:
          "Studying only survivors while omitting failed stores (which may have shared identical traits) is classic Survivorship Bias.",
      },
    },
    {
      id: "iq-stat-10-2",
      question:
        "When would you choose Stratified Random Sampling over Simple Random Sampling?",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Ensuring representation of important minority segments (e.g., Enterprise tier, iOS vs Android) when simple random sampling might miss them.",
      sampleAnswer:
        "In Simple Random Sampling, every user has an equal chance, which works well when subgroups are large and balanced. However, suppose Enterprise customers make up only 4% of your user base but generate 50% of revenue. A small simple random sample of 200 users might accidentally include only 2 or 3 Enterprise accounts—too few for reliable subgroup insights. With Stratified Random Sampling, we divide the population into key strata (e.g., Free, Pro, Enterprise, or Mobile vs Desktop) and randomly sample within each stratum proportionally—or oversample small critical strata and re-weight afterward.",
      keyPoints: [
        "Stratified sampling guarantees accurate representation across key business segments.",
        "Especially valuable when small segments (Enterprise, specific regions) drive big impact.",
      ],
      quickCheck: {
        prompt:
          "In Python Pandas, why do analysts pass `random_state=42` inside `df.sample(frac=0.10, random_state=42)`?",
        options: [
          "It always picks the top 42 rows",
          "It ensures the exact same random sample is reproduced every time the code runs",
          "It removes duplicates before sampling",
        ],
        correctIndex: 1,
        explanation:
          "Setting `random_state` fixes the random seed so audits and teammates get reproducible results.",
      },
    },
    {
      id: "iq-stat-10-3",
      question:
        "You are pulling a random 10% sample from a SQL table of 10 million user events to inspect session duration. Why is `LIMIT 1000000` NOT a random sample?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Recognizing storage/insertion ordering bias in database tables (oldest rows, specific batch loads, or sorted regions).",
      sampleAnswer:
        "`SELECT * FROM events LIMIT 1000000` returns whichever rows sit first on disk—often the oldest dates from 2021, a single batch import, or users sorted by ID. That introduces severe temporal or cohort bias. Instead, you should sample randomly (e.g., `TABLESAMPLE` in warehouses, or hashing `user_id` modulo 10 to sample 10% of users cleanly without splitting a single user's sessions).",
      keyPoints: [
        "`LIMIT N` pulls ordered/oldest rows, never a random sample.",
        "Sample at the user level (hashing `user_id`) when analyzing user-level behavior.",
      ],
    },
  ],

  "statistics/hypothesis-testing": [
    {
      id: "iq-stat-11-1",
      question:
        "Explain what a p-value of `0.03` actually means—and what common misconception non-technical stakeholders have about it.",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Precise definition ('probability of observing data at least this extreme *assuming H₀ is true*') vs the common myth ('97% chance B is better' or '3% chance H₀ is true').",
      sampleAnswer:
        "A p-value of `0.03` means: *assuming there is truly no difference between A and B (the Null Hypothesis H₀ is true)*, there is only a 3% probability of seeing a difference as large as—or larger than—what our experiment observed just from random luck. Because `0.03 < 0.05`, we reject H₀ at the 5% significance level. The biggest misconception stakeholders have is thinking `p = 0.03` means 'there is a 3% chance the Null Hypothesis is true' or '97% probability that our new button caused the lift.' P-value is conditional on H₀ being true; it does not directly measure the probability of a hypothesis itself.",
      keyPoints: [
        "p-value = `P(Data this extreme | H₀ is true)`, NOT `P(H₀ is true | Data)`.",
        "Compare `p` against pre-set significance threshold `alpha` (commonly `0.05`).",
      ],
      quickCheck: {
        prompt:
          "An A/B test on checkout conversion finishes with `p = 0.18` at `alpha = 0.05`. What is the correct decision?",
        options: [
          "Declare Variant B the winner because p > 0.05",
          "Fail to reject H₀—the observed difference could plausibly be random variation",
          "Prove that Variant A and B are 100% identical",
        ],
        correctIndex: 1,
        explanation:
          "With `p = 0.18 > 0.05`, we lack sufficient evidence against H₀—we fail to reject H₀ (which is different from proving zero effect).",
      },
    },
    {
      id: "iq-stat-11-2",
      question:
        "An A/B test with 5 million visitors finds a `+0.04%` lift in click-through rate with `p = 0.001`. Should the company definitely ship the feature?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Distinguishing statistical significance (`p < 0.05`) from practical/business significance (ROI, engineering cost, risk).",
      sampleAnswer:
        "Not automatically. With 5 million users, statistical power is huge, so even a microscopic `+0.04%` lift becomes 'statistically significant' (`p = 0.001`). That tells us the lift is unlikely to be zero, NOT that it is worth shipping! I would convert `+0.04%` into estimated incremental annual profit and compare it against engineering maintenance, page-load latency, or UX clutter. Only ship if both statistical significance AND practical business value justify the change.",
      keyPoints: [
        "Huge sample sizes make tiny, trivial differences statistically significant.",
        "Always evaluate effect size and business ROI alongside the p-value.",
      ],
      followUpTip:
        "Mention checking guardrail metrics (e.g., page load speed, refund rate, unsubscribe rate) before recommending a rollout.",
      quickCheck: {
        prompt:
          "Which issue occurs if a team checks an A/B test dashboard every morning and stops the test the very first day `p` drops below `0.05`?",
        options: [
          "Peeking bias—drastically inflating the false-positive (Type I error) rate",
          "Survivorship bias",
          "Zero variance error",
        ],
        correctIndex: 0,
        explanation:
          "Repeatedly peeking and stopping early when `p < 0.05` causes false-positive rates to jump well above 5% (often 20–30%). Always run to the pre-calculated sample size.",
      },
    },
    {
      id: "iq-stat-11-3",
      question:
        "Explain Type I (False Positive) vs Type II (False Negative) errors in a product or fraud context, and how you balance them.",
      difficulty: "Intermediate",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Clear definition of alpha (false alarm) vs beta/power (missed real effect) tied to business cost.",
      sampleAnswer:
        "A Type I error (false positive, probability `alpha`) happens when we reject H₀ even though nothing really changed—for example, shipping a complex redesign thinking it boosted sales when it was pure luck. A Type II error (false negative, probability `beta`) happens when a real improvement exists, yet our test fails to detect it (often because sample size was too small). If shipping a change is expensive or risky, we tighten `alpha` (e.g., `0.01`) to avoid false positives; if missing a real win or missing fraud is costly, we increase sample size to boost statistical power (`1 - beta`, typically 80%+).",
      keyPoints: [
        "Type I = false positive (`alpha`, typically 5%); Type II = missed real effect (`beta`).",
        "Increasing sample size reduces Type II error (increases statistical power) without hurting `alpha`.",
      ],
    },
  ],

  "statistics/confidence-intervals": [
    {
      id: "iq-stat-12-1",
      question:
        "Why is reporting a 95% Confidence Interval (e.g., `'Lift is +1.2% ± 0.8%, or +0.4% to +2.0%'`) better than reporting a single point estimate (`'+1.2%'`)?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Communicating estimation precision/uncertainty and linking CI width directly to sample size.",
      sampleAnswer:
        "A point estimate like `'+1.2%'` creates false precision—executives treat it as exact truth whether it came from 50 users or 50,000 users. A 95% Confidence Interval (`Estimate ± Margin of Error`) shows both the best estimate and the uncertainty range plausible given the sample size. If Variant B's lift is `+1.2%` with a 95% CI of `[-1.5%, +3.9%]`, leadership immediately sees the true effect could still be negative, whereas `[+0.8%, +1.6%]` from a larger sample gives high confidence the lift is genuinely positive.",
      keyPoints: [
        "Confidence Intervals express both magnitude AND precision (`Estimate ± Margin of Error`).",
        "If a 95% CI for a difference excludes `0`, it aligns with `p < 0.05`.",
        "Larger sample sizes shrink Standard Error (`SD / √n`), narrowing the interval.",
      ],
      quickCheck: {
        prompt:
          "To cut the Margin of Error of a survey's Confidence Interval in HALF (make it twice as precise), how must you change the sample size `n`?",
        options: [
          "Double the sample size (`2n`)",
          "Quadruple the sample size (`4n`)",
          "Increase sample size by 50%",
        ],
        correctIndex: 1,
        explanation:
          "Because Standard Error scales with `1 / √n`, halving the margin of error requires `√4 = 2`, meaning `4×` as many observations.",
      },
    },
    {
      id: "iq-stat-12-2",
      question:
        "What is the strictly correct interpretation of a 95% Confidence Interval `[4.8%, 5.6%]` for website conversion rate, and what misconception should you avoid?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Knowing that the true population parameter is fixed (not random), and the 95% refers to the long-run reliability of the sampling procedure.",
      sampleAnswer:
        "The true conversion rate is a fixed unknown number, not a moving target—so strictly speaking, it's either inside `[4.8%, 5.6%]` or not. What '95% confident' means is that if we repeated the exact same random sampling and interval formula 100 times, roughly 95 of those constructed intervals would capture the true population conversion rate. In stakeholder conversations, it's fine to say 'We are 95% confident the true conversion rate lies between 4.8% and 5.6%,' as long as you don't claim '95% of individual users fall between 4.8% and 5.6%.'",
      keyPoints: [
        "Confidence applies to the estimation method over repeated samples, not individual data points.",
        "Never confuse a 95% Confidence Interval (precision of the mean) with a 95% data range (`±2 SD`).",
      ],
      quickCheck: {
        prompt:
          "An A/B test reports a 95% Confidence Interval for `(Variant B - Variant A)` revenue per user of `[-$0.40, +$1.80]`. What does this imply at `alpha = 0.05`?",
        options: [
          "Variant B is statistically significantly better than A",
          "Because `0` lies inside the interval, the difference is NOT statistically significant at the 5% level",
          "Variant A is guaranteed to win",
        ],
        correctIndex: 1,
        explanation:
          "When `0` (no difference) sits inside the 95% CI for the difference, we cannot reject H₀ at the 5% level.",
      },
    },
    {
      id: "iq-stat-12-3",
      question:
        "In Excel, how do `CONFIDENCE.NORM` and `CONFIDENCE.T` differ, and which should you use?",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor:
        "Using `CONFIDENCE.T` when population SD is unknown and estimated from a sample.",
      sampleAnswer:
        "`CONFIDENCE.NORM` assumes you already know the true population standard deviation `σ`, which almost never happens in real business data. `CONFIDENCE.T(0.05, STDEV.S(range), COUNT(range))` uses the Student's t-distribution with `n - 1` degrees of freedom to account for estimating SD from the sample itself. For large `n` they converge closely, and for smaller samples `CONFIDENCE.T` gives appropriately wider, safer margins.",
      keyPoints: [
        "Prefer `CONFIDENCE.T` when estimating spread from a sample (`STDEV.S`).",
        "Add and subtract the returned margin from `AVERAGE(range)` to get `[Lower, Upper]`.",
      ],
    },
  ],

  "statistics/practical-business-examples": [
    {
      id: "iq-stat-13-1",
      question:
        "A marketing dashboard shows Paid Search has a 50% conversion rate while Email has an 11% conversion rate, and a stakeholder wants to move the entire Email budget into Paid Search. What statistical checks do you run first?",
      difficulty: "Beginner",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Checking denominators (`n`), confidence intervals, attribution/selection differences, and marginal volume before reallocating budget.",
      sampleAnswer:
        "First, I immediately check the raw denominators (`n`): Paid Search might have 2 clicks and 1 purchase (`50%` with an enormous margin of error from ~9% to ~91%), while Email drove 10,000 clicks and 1,100 purchases (`11%`). Second, even if Paid Search has high volume, conversion rate alone ignores cost per acquisition (CPA) and margin—a cheap Email campaign with 11% conversion can be far more profitable than expensive Paid Search clicks. Third, I check whether Paid Search is capturing high-intent brand searches (users already planning to buy) rather than generating incremental new demand.",
      keyPoints: [
        "Always display sample counts (`n`) alongside conversion rates.",
        "Pair rate metrics with volume, CPA, and incrementality before shifting budgets.",
      ],
      quickCheck: {
        prompt:
          "Channel X has `2` conversions out of `4` visits (`50%`). Channel Y has `450` conversions out of `3,000` visits (`15%`). What should sit next to every conversion rate in an executive table?",
        options: [
          "The font size",
          "The denominator / sample size (Visits and Conversions)",
          "The alphabetical rank",
        ],
        correctIndex: 1,
        explanation:
          "Displaying total volume (`n`) prevents executives from overreacting to noisy tiny-sample rates like `2/4 = 50%`.",
      },
    },
    {
      id: "iq-stat-13-2",
      question:
        "Explain Simpson's Paradox with a realistic business example—how can every single segment favor Option B, yet overall aggregated numbers favor Option A?",
      difficulty: "Advanced",
      category: "Conceptual",
      whatInterviewerLooksFor:
        "Ability to spot confounding segment weights when aggregating rates across unequal group sizes.",
      sampleAnswer:
        "Simpson's Paradox happens when a trend inside every subgroup reverses once the data is combined, caused by unequal subgroup sizes. For example, suppose Checkout Flow B has a HIGHER conversion rate than Flow A on Desktop (`12%` vs `10%`) AND a HIGHER rate on Mobile (`4%` vs `3%`). Yet in the overall rollup, Flow A looks better (`8.6%` vs `5.6%`)! How? Because 80% of Flow A's traffic happened to be high-converting Desktop users, whereas 80% of Flow B's traffic came from lower-converting Mobile users. Always segment key metrics by major confounders (device, region, user tier) before declaring a winner.",
      keyPoints: [
        "Unequal segment mix can invert overall averages even when every segment moves the opposite way.",
        "Always segment by major drivers (device, plan tier, region) and verify randomization in tests.",
      ],
      quickCheck: {
        prompt:
          "A new UI beats the old UI in BOTH the US segment and the EU segment individually, yet loses in the combined global average. What is this phenomenon called?",
        options: [
          "Survivorship Bias",
          "Simpson's Paradox",
          "Bessel's Correction",
        ],
        correctIndex: 1,
        explanation:
          "Simpson's Paradox occurs when subgroup trends reverse upon aggregation due to differing subgroup weights.",
      },
    },
    {
      id: "iq-stat-13-3",
      question:
        "Walk through your 4-step statistical checklist before presenting a business recommendation from a messy company dataset.",
      difficulty: "Intermediate",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Structured analytical workflow combining data quality, shape/spread, sample size, and significance/practical impact.",
      sampleAnswer:
        "I follow a four-step checklist before any recommendation. First, **Data & Sampling check**: are there duplicates, missing segments, or selection bias in how these rows were captured? Second, **Center & Shape**: I compare Mean vs Median and plot a histogram—if skewed, I use Median and IQR rather than Mean/SD. Third, **Volume & Segments**: I check sample sizes (`n`) and slice by major segments (device, tier, region) to guard against Simpson's Paradox or tiny-sample noise. Fourth, **Significance & Business Impact**: if comparing groups or tests, I verify whether differences exceed random chance (`p < 0.05` / Confidence Interval) and translate the effect size into actual dollar impact.",
      keyPoints: [
        "Check sampling bias and denominators before trusting headline rates.",
        "Match summary metrics (Mean/SD vs Median/IQR) to the distribution shape.",
        "Segment data and translate statistical findings into concrete financial impact.",
      ],
    },
  ],
};
