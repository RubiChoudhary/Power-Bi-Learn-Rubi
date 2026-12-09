import { Lesson } from "@/utils/types";

export const JAVASCRIPT_LESSONS: Lesson[] = [
  // =========================================================================
  // BEGINNER (1 - 5)
  // =========================================================================
  {
    id: "js-1",
    slug: "javascript-fundamentals",
    subjectId: "javascript",
    title: "JavaScript Fundamentals",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "JavaScript is the programming language of the web. While HTML builds the structure and CSS styles the page, JavaScript brings the page to life—handling clicks, validating forms, fetching live data, and updating the UI without reloading.",
    whyItMatters:
      "Every modern frontend framework (React, Next.js, Vue) and Node.js backend runs on JavaScript. Strong fundamentals make every framework easy to learn.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "When you click 'Add to Cart', JavaScript updates the cart badge count, calculates the new subtotal, and shows a confirmation banner immediately.",
    },
    visual: {
      type: "flow",
      title: "How a Browser Runs JavaScript",
      caption: "From source code to live page updates inside the JS Engine.",
      items: [
        { label: "HTML + CSS", detail: "Page structure & visual styling" },
        { label: "JS Engine (V8)", detail: "Parses and executes JavaScript code", highlight: true },
        { label: "DOM & Web APIs", detail: "Updates UI, handles clicks & network calls" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Syntax: Outputting to the Console",
        detail: "Use `console.log(...)` to print values and inspect program state while debugging.",
      },
      {
        stepTitle: "Single-Threaded & Dynamically Typed",
        detail: "Interview Point: JavaScript runs on a single main thread (one call stack) and determines variable types at runtime.",
      },
      {
        stepTitle: "Script Placement (`defer`)",
        detail: "Interview Point: Using `<script src=\"app.js\" defer></script>` downloads the script in parallel and executes it after HTML parsing finishes.",
      },
    ],
    practicalExample: {
      title: "First JavaScript Program & Console Output",
      language: "javascript",
      code: `const platform = "Skill Bloom";
const lessonCount = 13;

console.log("Welcome to " + platform + "!");
console.log(\`Modules ready: \${lessonCount}\`);`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [
          ["Welcome to Skill Bloom!"],
          ["Modules ready: 13"],
        ],
      },
      explanation:
        "Template literals (backticks `` `...` ``) embed expressions cleanly using `${...}` without messy string concatenation.",
    },
    commonMistakes: [
      {
        mistake: "Forgetting that JavaScript is case-sensitive (`console.Log` instead of `console.log`).",
        fix: "Always match exact casing for keywords, built-in methods, and variable names.",
      },
      {
        mistake: "Putting a blocking `<script>` in `<head>` without `defer`, causing `null` DOM queries.",
        fix: "Add `defer` to `<script>` tags or place scripts at the end of `<body>`.",
      },
    ],
    practiceExercise: {
      prompt: "Write two lines of JavaScript that store your name in a `const` and print `Hello, <name>!` using a template literal.",
      hint: "Use backticks: ``console.log(`Hello, ${name}!`)``.",
      solution: `const name = "Alex";\nconsole.log(\`Hello, \${name}!\`);`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Script Execution Order",
      prompt: "Which `<script>` attribute downloads the JS file in parallel and waits until HTML parsing is complete before running?",
      options: ["defer", "inline", "strict"],
      correctIndex: 0,
      revealExplanation: "`defer` prevents render-blocking and guarantees the DOM is ready before the script executes.",
    },
    knowledgeCheck: [
      {
        id: "js-1-q1",
        question: "What does `console.log(\`Total: ${2 + 3}\`)` print?",
        options: ["Total: 5", "Total: 2 + 3", "Total: ${2 + 3}"],
        correctIndex: 0,
        explanation: "Inside backtick template literals, `${...}` evaluates the JavaScript expression `2 + 3` to `5`.",
      },
      {
        id: "js-1-q2",
        question: "Why is JavaScript described as dynamically typed?",
        options: [
          "Variable types are checked at runtime rather than fixed at compile time",
          "It can only store numbers",
          "It runs on multiple CPU threads automatically",
        ],
        correctIndex: 0,
        explanation: "A variable in JS can hold a string at one moment and a number later because types belong to values, not declarations.",
      },
    ],
    keyTakeaways: [
      "JavaScript is single-threaded, dynamically typed, and powers interactive web apps.",
      "Use `console.log()` and template literals `` `...${val}` `` for clean output.",
      "Interview tip: know the difference between `<script>`, `async`, and `defer`.",
    ],
  },
  {
    id: "js-2",
    slug: "variables-and-data-types",
    subjectId: "javascript",
    title: "Variables and Data Types",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Variables are named containers for storing data. Modern JavaScript gives you `const` (for values that shouldn't be reassigned) and `let` (for values that change), plus 7 primitive types and reference objects.",
    whyItMatters:
      "Choosing `const` vs `let` prevents accidental bugs, and understanding primitive vs reference types is one of the most common frontend interview questions.",
    realLifeExample: {
      industry: "SaaS Checkout",
      scenario:
        "The tax rate is stored in `const taxRate = 0.18` (never reassigned), while the cart item count uses `let items = 0` as the user adds products.",
    },
    visual: {
      type: "comparison",
      title: "var vs let vs const",
      caption: "Always prefer `const` by default, `let` when reassigning, and avoid `var`.",
      items: [
        { label: "const", detail: "Block-scoped, cannot be reassigned (default choice)", highlight: true },
        { label: "let", detail: "Block-scoped, can be reassigned" },
        { label: "var", detail: "Function-scoped, hoisted as undefined (legacy)" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "7 Primitive Types",
        detail: "`string`, `number`, `boolean`, `undefined`, `null`, `symbol`, and `bigint`—copied by value.",
      },
      {
        stepTitle: "Reference Types (Objects & Arrays)",
        detail: "Interview Point: Objects, arrays, and functions are copied by reference; `const obj = {}` prevents reassigning `obj`, not mutating `obj.name`.",
      },
      {
        stepTitle: "Interview Quirk: `typeof null`",
        detail: "Interview Point: `typeof null` returns `'object'` due to a historic JS bug—check for null explicitly with `value === null`.",
      },
    ],
    practicalExample: {
      title: "Checking Types & Reference Behavior",
      language: "javascript",
      code: `const user = "Maya";
let score = 95;
const isActive = true;
const empty = null;
let notAssigned;

console.log(typeof user, typeof score, typeof isActive);
console.log(typeof empty, typeof notAssigned);`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [
          ["string number boolean"],
          ["object undefined"],
        ],
      },
      explanation:
        "Primitives report their expected `typeof` except `null` (which returns `'object'`). Uninitialized `let` variables are `undefined`.",
    },
    commonMistakes: [
      {
        mistake: "Using `var` inside loops or `if` blocks, causing accidental leaks into the outer function scope.",
        fix: "Use `const` by default and `let` only when you need to reassign.",
      },
      {
        mistake: "Assuming `const arr = [1, 2]` makes the array immutable.",
        fix: "`const` locks the variable binding, not the contents; use `Object.freeze()` or spread copies (`[...arr]`) when immutability is needed.",
      },
    ],
    practiceExercise: {
      prompt: "Declare a `const` object `course` with `title: \"JS\"` and `lessons: 13`, then update `course.lessons` to `14` and log `course.lessons`.",
      hint: "Mutating a property on a `const` object is allowed; reassigning `course = ...` is not.",
      solution: `const course = { title: "JS", lessons: 13 };\ncourse.lessons = 14;\nconsole.log(course.lessons); // 14`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "The Classic `typeof null` Interview Question",
      prompt: "What does `typeof null` evaluate to in JavaScript?",
      options: ['"object"', '"null"', '"undefined"'],
      correctIndex: 0,
      revealExplanation: "Due to a legacy implementation detail in the first version of JS, `typeof null` returns `'object'`.",
    },
    knowledgeCheck: [
      {
        id: "js-2-q1",
        question: "Which declaration should be your default choice in modern JavaScript?",
        options: ["const", "var", "let"],
        correctIndex: 0,
        explanation: "`const` communicates intent clearly and prevents accidental reassignment.",
      },
      {
        id: "js-2-q2",
        question: "What happens if you try to reassign a `const` primitive variable?",
        options: ["JavaScript throws a TypeError", "It silently ignores the change", "It converts it to `let`"],
        correctIndex: 0,
        explanation: "Reassigning a `const` binding throws `TypeError: Assignment to constant variable.`",
      },
    ],
    keyTakeaways: [
      "Use `const` by default, `let` for reassignment, and avoid `var`.",
      "Primitives are copied by value; objects and arrays are copied by reference.",
      "Interview tip: `typeof null === 'object'`, and `const` prevents reassignment, not object mutation.",
    ],
  },
  {
    id: "js-3",
    slug: "operators-and-conditions",
    subjectId: "javascript",
    title: "Operators and Conditions",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Operators let you compare values and combine logic, while conditional statements (`if/else`, ternary `? :`, `switch`) let your code make decisions based on data.",
    whyItMatters:
      "Real apps constantly branch on conditions—checking login state, applying discounts, or rendering empty states when data is missing.",
    realLifeExample: {
      industry: "FinTech",
      scenario:
        "Checking `if (balance >= amount && isVerified)` before approving a payment, or using `user?.name ?? 'Guest'` to safely display a fallback name.",
    },
    visual: {
      type: "comparison",
      title: "Strict Equality (===) vs Loose Equality (==)",
      caption: "Always use `===` to avoid surprising type coercion bugs.",
      items: [
        { label: "5 === '5'", detail: "false (different types: number vs string)", highlight: true },
        { label: "5 == '5'", detail: "true (JS coerces string '5' to number 5)" },
        { label: "null ?? 'Guest'", detail: "'Guest' (Nullish coalescing checks null/undefined only)" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Strict Equality (`===` and `!==`)",
        detail: "Interview Point: `===` compares both value and type without coercion; `==` performs implicit type coercion.",
      },
      {
        stepTitle: "Truthy and Falsy Values",
        detail: "Interview Point: Only 6 values are falsy in JS: `false`, `0`, `\"\"`, `null`, `undefined`, and `NaN`. Everything else (even `[]` and `{}`) is truthy!",
      },
      {
        stepTitle: "Ternary & Nullish Coalescing (`??`)",
        detail: "`cond ? a : b` writes concise inline conditions, while `val ?? fallback` falls back only on `null` or `undefined` (preserving `0` and `\"\"`).",
      },
    ],
    practicalExample: {
      title: "Access Check with Ternary & Nullish Coalescing",
      language: "javascript",
      code: `const score = 0;
const displayScore = score ?? 100;
const status = score >= 60 ? "Passed" : "Needs Review";

console.log("Score:", displayScore);
console.log("Status:", status);
console.log("5 === '5':", 5 === "5");`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [
          ["Score: 0"],
          ["Status: Needs Review"],
          ["5 === '5': false"],
        ],
      },
      explanation:
        "Using `??` preserves `0` as a valid score (whereas `0 || 100` would mistakenly turn `0` into `100`).",
    },
    commonMistakes: [
      {
        mistake: "Using `||` instead of `??` for numeric defaults (`0 || 10` evaluates to `10`).",
        fix: "Use `??` when `0`, `false`, or `\"\"` are valid values.",
      },
      {
        mistake: "Checking `if (arr)` expecting an empty array `[]` to be falsy.",
        fix: "Check `if (arr.length > 0)` because `Boolean([])` is `true`.",
      },
    ],
    practiceExercise: {
      prompt: "Write a ternary expression that sets `badge` to `'Pro'` if `points >= 100` and `'Starter'` otherwise.",
      hint: "`const badge = points >= 100 ? ... : ...;`",
      solution: `const badge = points >= 100 ? "Pro" : "Starter";`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Truthy vs Falsy Trap",
      prompt: "What does `Boolean([])` evaluate to in JavaScript?",
      options: ["true", "false", "undefined"],
      correctIndex: 0,
      revealExplanation: "All objects—including empty arrays `[]` and empty objects `{}`—are truthy in JavaScript.",
    },
    knowledgeCheck: [
      {
        id: "js-3-q1",
        question: "What does `0 ?? 50` return?",
        options: ["0", "50", "undefined"],
        correctIndex: 0,
        explanation: "Nullish coalescing (`??`) only falls back when the left side is `null` or `undefined`.",
      },
      {
        id: "js-3-q2",
        question: "Which of these is NOT falsy in JavaScript?",
        options: ['"0"', "0", "NaN"],
        correctIndex: 0,
        explanation: 'A non-empty string like `"0"` is truthy; only `""` (empty string) is falsy.',
      },
    ],
    keyTakeaways: [
      "Prefer `===` and `!==` over `==` and `!=`.",
      "Memorize the 6 falsy values: `false`, `0`, `\"\"`, `null`, `undefined`, `NaN`.",
      "Use `??` instead of `||` when `0` or `\"\"` should not trigger a fallback.",
    ],
  },
  {
    id: "js-4",
    slug: "loops",
    subjectId: "javascript",
    title: "Loops",
    level: "Beginner",
    estimatedMinutes: 7,
    simpleIntro:
      "Loops repeat a block of code automatically so you can process lists of items, retry tasks, or aggregate totals without writing repetitive lines.",
    whyItMatters:
      "Whether rendering 50 product cards or summing daily sales, loops are the backbone of data processing in JavaScript.",
    realLifeExample: {
      industry: "EdTech",
      scenario:
        "Iterating through a learner's completed lesson array with `for...of` to calculate total study minutes.",
    },
    visual: {
      type: "comparison",
      title: "Choosing the Right Loop",
      caption: "Pick the loop that matches your data structure.",
      items: [
        { label: "for (let i = 0; i < n; i++)", detail: "Best when you need the numeric index or custom step" },
        { label: "for (const item of arr)", detail: "Cleanest way to loop over array values", highlight: true },
        { label: "for (const key in obj)", detail: "Loops over enumerable object keys" },
        { label: "while (cond)", detail: "Runs while a condition stays true (unknown count)" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "`for...of` vs `for...in`",
        detail: "Interview Point: `for...of` iterates over values of iterables (Arrays, Strings, Sets); `for...in` iterates over enumerable property keys of an object.",
      },
      {
        stepTitle: "`break` and `continue`",
        detail: "`break` exits the loop immediately; `continue` skips the current iteration and jumps to the next one.",
      },
    ],
    practicalExample: {
      title: "Summing Scores with `for...of` and `continue`",
      language: "javascript",
      code: `const scores = [80, -1, 95, 70]; // -1 = skipped
let total = 0;

for (const s of scores) {
  if (s < 0) continue;
  total += s;
}

console.log("Valid total:", total);`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [["Valid total: 245"]],
      },
      explanation: "`continue` skips `-1` cleanly, and `for...of` gives direct access to each score without managing an index.",
    },
    commonMistakes: [
      {
        mistake: "Using `for...in` on an Array and getting string indices (`'0'`, `'1'`) instead of values.",
        fix: "Use `for...of` (or `.forEach` / `.map`) for arrays and `for...in` (or `Object.keys()`) for objects.",
      },
      {
        mistake: "Writing an infinite `while` loop by forgetting to update the loop condition variable.",
        fix: "Always verify that the loop variable moves toward the exit condition on every iteration.",
      },
    ],
    practiceExercise: {
      prompt: "Use a `for...of` loop to count how many numbers in `[3, 12, 7, 25, 9]` are greater than `10`.",
      hint: "Initialize `let count = 0;` and increment when `n > 10`.",
      solution: `let count = 0;\nfor (const n of [3, 12, 7, 25, 9]) {\n  if (n > 10) count++;\n}\nconsole.log(count); // 2`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "for...of vs for...in",
      prompt: "If `const arr = ['a', 'b']`, what does `for (const x in arr) console.log(x)` log?",
      options: ['"0" and "1"', '"a" and "b"', "Throws an error"],
      correctIndex: 0,
      revealExplanation: "`for...in` iterates over property keys (the string indices `'0'` and `'1'`). Use `for...of` for values.",
    },
    knowledgeCheck: [
      {
        id: "js-4-q1",
        question: "Which statement skips only the current iteration of a loop?",
        options: ["continue", "break", "return"],
        correctIndex: 0,
        explanation: "`continue` jumps to the next iteration, whereas `break` exits the entire loop.",
      },
      {
        id: "js-4-q2",
        question: "Which loop is best for iterating directly over values in an array?",
        options: ["for...of", "for...in", "do...while"],
        correctIndex: 0,
        explanation: "`for...of` iterates directly over iterable values like array elements.",
      },
    ],
    keyTakeaways: [
      "Use `for...of` for array values and `Object.entries()` / `for...in` for object keys.",
      "Use `break` to stop early and `continue` to skip invalid items.",
    ],
  },
  {
    id: "js-5",
    slug: "functions-and-scope",
    subjectId: "javascript",
    title: "Functions and Scope",
    level: "Beginner",
    estimatedMinutes: 8,
    simpleIntro:
      "Functions are reusable blocks of logic that take inputs (parameters), do work, and return an output. Scope determines where variables are visible and accessible.",
    whyItMatters:
      "Clean, small functions keep code modular, and understanding lexical scope and arrow functions is essential for React and frontend interviews.",
    realLifeExample: {
      industry: "SaaS Billing",
      scenario:
        "A reusable `formatPrice(amount, currency = 'USD')` helper formats prices consistently across checkout, invoices, and emails.",
    },
    visual: {
      type: "comparison",
      title: "Function Declarations vs Arrow Functions",
      caption: "Key differences interviewers ask about.",
      items: [
        { label: "Function Declaration", detail: "Hoisted completely; has its own `this` binding" },
        { label: "Function Expression", detail: "Not hoisted as callable; stored in a variable" },
        { label: "Arrow Function (`=>`)", detail: "Concise syntax; inherits `this` from surrounding scope", highlight: true },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Default Parameters & Return Values",
        detail: "Parameters can have defaults (`rate = 0.1`). A function without `return` returns `undefined`.",
      },
      {
        stepTitle: "Global, Function, and Block Scope",
        detail: "Variables declared inside `{ ... }` with `let`/`const` belong to block scope and cannot be accessed outside.",
      },
      {
        stepTitle: "Lexical Scope",
        detail: "Interview Point: Inner functions can access variables from outer functions where they were defined—not where they are called.",
      },
    ],
    practicalExample: {
      title: "Arrow Function with Default Parameter",
      language: "javascript",
      code: `const applyDiscount = (price, pct = 10) => {
  const finalPrice = price - (price * pct) / 100;
  return finalPrice;
};

console.log(applyDiscount(200));
console.log(applyDiscount(200, 25));`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [
          ["180"],
          ["150"],
        ],
      },
      explanation:
        "When `pct` is omitted, it defaults to `10`. `finalPrice` is block-scoped inside `applyDiscount` and cannot leak outside.",
    },
    commonMistakes: [
      {
        mistake: "Forgetting `return` inside an arrow function with curly braces `{ ... }`.",
        fix: "Either write `return value;` inside `{ ... }` or use an implicit return `(x) => x * 2` without braces.",
      },
      {
        mistake: "Returning an object literal from an arrow function without parentheses: `() => { a: 1 }`.",
        fix: "Wrap the object in parentheses: `() => ({ a: 1 })`.",
      },
    ],
    practiceExercise: {
      prompt: "Convert `function double(n) { return n * 2; }` into a one-line arrow function with implicit return.",
      hint: "Omit `{}` and `return`.",
      solution: `const double = (n) => n * 2;`,
    },
    interactiveActivity: {
      type: "spot-mistake",
      title: "Missing Return in Arrow Function",
      prompt: "Why does `const add = (a, b) => { a + b }; console.log(add(2, 3));` log `undefined`?",
      options: [
        "Curly braces require an explicit `return` keyword",
        "Arrow functions cannot accept two parameters",
        "`const` cannot hold a function",
      ],
      correctIndex: 0,
      revealExplanation: "When using `{ ... }` in an arrow function, you must explicitly write `return a + b;`.",
    },
    knowledgeCheck: [
      {
        id: "js-5-q1",
        question: "What does a JavaScript function return if it has no `return` statement?",
        options: ["undefined", "null", "0"],
        correctIndex: 0,
        explanation: "Functions without an explicit `return` always return `undefined`.",
      },
      {
        id: "js-5-q2",
        question: "How do arrow functions handle `this`?",
        options: [
          "They inherit `this` from their surrounding lexical scope",
          "They always bind `this` to `window`",
          "They create a new `this` on every call",
        ],
        correctIndex: 0,
        explanation: "Arrow functions do not have their own `this`; they capture `this` from the enclosing scope.",
      },
    ],
    keyTakeaways: [
      "Prefer pure functions that take parameters and return values without mutating outer state.",
      "Block scope (`let`/`const`) keeps variables contained inside `{ ... }`.",
      "Interview tip: know the difference between function declarations, expressions, and arrow functions (`this` + hoisting).",
    ],
  },

  // =========================================================================
  // INTERMEDIATE (6 - 10)
  // =========================================================================
  {
    id: "js-6",
    slug: "arrays-and-array-methods",
    subjectId: "javascript",
    title: "Arrays and Array Methods",
    level: "Intermediate",
    estimatedMinutes: 9,
    simpleIntro:
      "Arrays store ordered lists of items. Modern JavaScript gives you declarative array methods—`map`, `filter`, `reduce`, `find`, `some`, and `every`—to transform data cleanly without manual `for` loops.",
    whyItMatters:
      "Almost every React UI renders arrays with `.map()` and filters state with `.filter()`. Interviewers also frequently ask you to chain `map`, `filter`, and `reduce`.",
    realLifeExample: {
      industry: "E-Commerce",
      scenario:
        "Filtering in-stock products (`filter`), extracting prices (`map`), and summing the cart total (`reduce`).",
    },
    visual: {
      type: "table-transform",
      title: "The Big Three: map, filter, reduce",
      caption: "Each method returns a new value without mutating the original array.",
      beforeTable: {
        headers: ["Method", "Purpose", "Return Value"],
        rows: [
          ["map()", "Transform every item", "New array (same length)"],
          ["filter()", "Keep items matching condition", "New array (<= length)"],
          ["reduce()", "Combine items into one result", "Single value (number, object, etc.)"],
        ],
      },
      afterTable: {
        headers: ["Method", "Short-Circuit?", "Return Value"],
        rows: [
          ["find()", "Yes (stops at first match)", "First matching item or undefined"],
          ["some()", "Yes", "true if >= 1 item matches"],
          ["every()", "Yes", "true if all items match"],
        ],
      },
    },
    stepByStep: [
      {
        stepTitle: "Immutability: Non-Mutating vs Mutating Methods",
        detail: "Interview Point: `map`, `filter`, `slice`, and `concat` return new arrays. `push`, `pop`, `splice`, and `sort()` mutate the original array in place!",
      },
      {
        stepTitle: "Chaining Methods Cleanly",
        detail: "Combine `items.filter(...).map(...)` to keep transformations readable step by step.",
      },
      {
        stepTitle: "Always Pass an Initial Value to `reduce`",
        detail: "Pass `0` or `{}` as the second argument to `reduce((acc, item) => ..., 0)` to avoid errors on empty arrays.",
      },
    ],
    practicalExample: {
      title: "Filtering & Summing Completed Orders",
      language: "javascript",
      code: `const orders = [
  { id: 1, paid: true, amount: 120 },
  { id: 2, paid: false, amount: 80 },
  { id: 3, paid: true, amount: 230 },
];

const paidRevenue = orders
  .filter((o) => o.paid)
  .map((o) => o.amount)
  .reduce((sum, amt) => sum + amt, 0);

console.log("Paid revenue:", paidRevenue);`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [["Paid revenue: 350"]],
      },
      explanation:
        "`filter` keeps only paid orders (`120` and `230`), `map` extracts amounts, and `reduce` sums them starting from `0`.",
    },
    commonMistakes: [
      {
        mistake: "Using `.sort()` directly on numbers (`[10, 2, 1].sort()` gives `[1, 10, 2]`).",
        fix: "Pass a numeric comparator: `[...nums].sort((a, b) => a - b)` (or use `.toSorted((a, b) => a - b)`).",
      },
      {
        mistake: "Using `.map()` when you only want side effects (no return value).",
        fix: "Use `.forEach()` or `for...of` for side effects; reserve `.map()` for creating a new transformed array.",
      },
    ],
    practiceExercise: {
      prompt: "Given `const nums = [1, 2, 3, 4, 5]`, return a new array of squares of only the even numbers (`[4, 16]`).",
      hint: "Chain `.filter((n) => n % 2 === 0).map((n) => n * n)`.",
      solution: `const result = [1, 2, 3, 4, 5]\n  .filter((n) => n % 2 === 0)\n  .map((n) => n * n);\nconsole.log(result); // [4, 16]`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Array Sort Gotcha",
      prompt: "What does `[10, 2, 30].sort()` return when called without a comparator function?",
      options: ["[10, 2, 30]", "[2, 10, 30]", "[30, 10, 2]"],
      correctIndex: 0,
      revealExplanation: "By default, `.sort()` converts elements to strings and sorts lexicographically (`'10' < '2' < '30'`).",
    },
    knowledgeCheck: [
      {
        id: "js-6-q1",
        question: "Which array method returns a single accumulated value (such as a sum or grouped object)?",
        options: ["reduce", "filter", "find"],
        correctIndex: 0,
        explanation: "`reduce` folds an array into a single value using an accumulator.",
      },
      {
        id: "js-6-q2",
        question: "Which of these methods mutates the original array?",
        options: ["splice", "map", "slice"],
        correctIndex: 0,
        explanation: "`splice()` modifies the array in place, whereas `slice()` and `map()` return new arrays.",
      },
    ],
    keyTakeaways: [
      "Use `map`, `filter`, and `reduce` for clean, immutable array transformations.",
      "Always provide a comparator `(a, b) => a - b` when sorting numbers.",
      "Interview tip: know which methods mutate (`push`, `pop`, `splice`, `sort`) vs don't mutate (`map`, `filter`, `slice`).",
    ],
  },
  {
    id: "js-7",
    slug: "objects-and-destructuring",
    subjectId: "javascript",
    title: "Objects and Destructuring",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "Objects store key-value pairs representing real-world entities (like a user or product). Destructuring lets you unpack properties into variables in one clean line.",
    whyItMatters:
      "API JSON responses and React props are objects. Destructuring, spread (`...`), and optional chaining (`?.`) make working with nested data effortless.",
    realLifeExample: {
      industry: "Web App",
      scenario:
        "Unpacking `{ id, name, role = 'LEARNER' }` from an API user response and updating state immutably with `{ ...user, name: 'New Name' }`.",
    },
    visual: {
      type: "flow",
      title: "Object Unpacking & Safe Access",
      caption: "Three essential patterns for modern JS objects.",
      items: [
        { label: "Destructuring", detail: "const { name, role = 'Guest' } = user;", highlight: true },
        { label: "Spread Copy", detail: "const updated = { ...user, active: true };" },
        { label: "Optional Chaining", detail: "const city = user?.address?.city;" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Object Destructuring & Renaming",
        detail: "Use `const { name: userName, role = 'LEARNER' } = user;` to extract, rename, and provide defaults.",
      },
      {
        stepTitle: "Shallow Copy with Spread (`...`)",
        detail: "Interview Point: `{ ...obj }` creates a shallow copy—top-level properties are copied, but nested objects still share references!",
      },
      {
        stepTitle: "Iterating Objects",
        detail: "Use `Object.keys(obj)`, `Object.values(obj)`, and `Object.entries(obj)` to loop cleanly over objects.",
      },
    ],
    practicalExample: {
      title: "Destructuring, Spread & Optional Chaining",
      language: "javascript",
      code: `const profile = {
  name: "Priya",
  track: "JavaScript",
  stats: { streak: 7 },
};

const { name, role = "Learner" } = profile;
const updated = { ...profile, track: "Frontend" };

console.log(name, role, updated.track);
console.log("City:", profile?.address?.city ?? "Remote");`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [
          ["Priya Learner Frontend"],
          ["City: Remote"],
        ],
      },
      explanation:
        "Optional chaining (`?.`) prevents a `TypeError` when `address` is missing, and `??` supplies `'Remote'`.",
    },
    commonMistakes: [
      {
        mistake: "Assuming `{ ...obj }` performs a deep clone of nested objects.",
        fix: "Use `structuredClone(obj)` when you need a true deep copy of nested objects/arrays.",
      },
      {
        mistake: "Using dot notation `obj.key` when `key` is stored in a variable.",
        fix: "Use bracket notation `obj[key]` for dynamic property names.",
      },
    ],
    practiceExercise: {
      prompt: "Extract `title` and `level` from `const lesson = { title: 'Closures', level: 'Intermediate' }` using destructuring, and rename `level` to `difficulty`.",
      hint: "Use `{ title, level: difficulty } = lesson`.",
      solution: `const { title, level: difficulty } = lesson;\nconsole.log(title, difficulty);`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Shallow Copy Check",
      prompt: "If `const a = { nested: { x: 1 } }; const b = { ...a }; b.nested.x = 99;`, what is `a.nested.x`?",
      options: ["99", "1", "undefined"],
      correctIndex: 0,
      revealExplanation: "Spread (`...`) creates a shallow copy, so `a.nested` and `b.nested` point to the same nested object.",
    },
    knowledgeCheck: [
      {
        id: "js-7-q1",
        question: "Which built-in function creates a true deep clone of nested plain objects in modern JS?",
        options: ["structuredClone(obj)", "Object.assign({}, obj)", "{ ...obj }"],
        correctIndex: 0,
        explanation: "`structuredClone()` deep-clones nested structures, whereas spread and `Object.assign` only shallow-copy.",
      },
      {
        id: "js-7-q2",
        question: "What does `user?.profile?.avatar` return if `user.profile` is `undefined`?",
        options: ["undefined", "Throws TypeError", "null"],
        correctIndex: 0,
        explanation: "Optional chaining (`?.`) short-circuits and returns `undefined` instead of throwing.",
      },
    ],
    keyTakeaways: [
      "Use destructuring for clean access and defaults.",
      "Use `?.` + `??` for safe nested property reads.",
      "Interview tip: spread (`...`) is a shallow copy; use `structuredClone()` for deep copies.",
    ],
  },
  {
    id: "js-8",
    slug: "closures-and-hoisting",
    subjectId: "javascript",
    title: "Closures and Hoisting",
    level: "Intermediate",
    estimatedMinutes: 10,
    simpleIntro:
      "Hoisting is how JavaScript sets up declarations in memory before running code. A closure happens when an inner function remembers variables from its outer function even after the outer function has finished running.",
    whyItMatters:
      "Closures and hoisting are the #1 most asked conceptual topic in JavaScript interviews—and closures power React hooks, event handlers, debouncing, and private state.",
    realLifeExample: {
      industry: "Frontend Engineering",
      scenario:
        "A `createRateLimiter()` or `debounce(fn, delay)` utility uses a closure to remember the `timerId` between rapid search keystrokes.",
    },
    visual: {
      type: "flow",
      title: "How a Closure Works",
      caption: "The returned function carries a private backpack (lexical environment) of outer variables.",
      items: [
        { label: "Outer Function Runs", detail: "Creates `let count = 0` in memory" },
        { label: "Inner Function Returned", detail: "Keeps a live reference to `count`", highlight: true },
        { label: "Later Calls", detail: "Can still read & update `count` privately" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Hoisting & the Temporal Dead Zone (TDZ)",
        detail: "Interview Point: `function` declarations are hoisted with their body. `var` is hoisted as `undefined`. `let` and `const` are hoisted into the Temporal Dead Zone—accessing them before declaration throws `ReferenceError`.",
      },
      {
        stepTitle: "Closures for Private State",
        detail: "Interview Point: A closure is a function bundled with its lexical environment, allowing private variables without exposing them globally.",
      },
    ],
    practicalExample: {
      title: "Private Counter Using a Closure",
      language: "javascript",
      code: `function createCounter(start = 0) {
  let count = start;
  return () => {
    count += 1;
    return count;
  };
}

const nextStep = createCounter(10);
console.log(nextStep());
console.log(nextStep());`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [
          ["11"],
          ["12"],
        ],
      },
      explanation:
        "Even though `createCounter` finished executing, `nextStep` still remembers and updates `count` via its closure.",
    },
    commonMistakes: [
      {
        mistake: "Using `var` in a `for` loop with `setTimeout`, causing every callback to log the final loop value.",
        fix: "Use `let i = 0` so each loop iteration creates a fresh block-scoped binding for the closure.",
      },
      {
        mistake: "Calling a `const fn = () => {}` arrow function before the line where it is declared.",
        fix: "Declare `const`/`let` functions above their call sites (or use a hoisted `function` declaration).",
      },
    ],
    practiceExercise: {
      prompt: "Write a function `makeMultiplier(factor)` that returns a new function multiplying any input `n` by `factor`.",
      hint: "`return (n) => n * factor;`",
      solution: `function makeMultiplier(factor) {\n  return (n) => n * factor;\n}\nconst triple = makeMultiplier(3);\nconsole.log(triple(5)); // 15`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Temporal Dead Zone (TDZ)",
      prompt: "What happens when you run `console.log(x); let x = 5;`?",
      options: ["Throws ReferenceError", "Logs undefined", "Logs 5"],
      correctIndex: 0,
      revealExplanation: "`let` and `const` live in the Temporal Dead Zone from the start of the block until their declaration line.",
    },
    knowledgeCheck: [
      {
        id: "js-8-q1",
        question: "What is a closure in JavaScript?",
        options: [
          "A function that retains access to variables from its outer lexical scope after the outer function returns",
          "A way to close a browser tab using `window.close()`",
          "A syntax error when a bracket is missing",
        ],
        correctIndex: 0,
        explanation: "Closures allow inner functions to remember and access their lexical scope even when invoked later.",
      },
      {
        id: "js-8-q2",
        question: "Which declaration can be called BEFORE its line of definition without throwing an error?",
        options: ["function greet() {}", "const greet = () => {}", "let greet = function() {}"],
        correctIndex: 0,
        explanation: "Function declarations are hoisted with their full definition; `const`/`let` expressions are in the TDZ.",
      },
    ],
    keyTakeaways: [
      "Closures let functions retain private state from their outer scope.",
      "`let` and `const` are hoisted into the Temporal Dead Zone (`ReferenceError` if accessed early).",
      "Always use `let` (never `var`) in loops that create async callbacks.",
    ],
  },
  {
    id: "js-9",
    slug: "promises-and-async-await",
    subjectId: "javascript",
    title: "Promises and Async/Await",
    level: "Intermediate",
    estimatedMinutes: 9,
    simpleIntro:
      "A Promise represents a value that will arrive in the future (like data from an API). `async/await` is clean syntax built on top of Promises so asynchronous code reads like normal top-to-bottom code.",
    whyItMatters:
      "Every network request, database query, and timer in modern JavaScript uses Promises and `async/await`.",
    realLifeExample: {
      industry: "Dashboard App",
      scenario:
        "Loading user stats and achievements simultaneously with `Promise.all([fetchStats(), fetchAchievements()])` instead of waiting for them one after another.",
    },
    visual: {
      type: "flow",
      title: "The 3 States of a Promise",
      caption: "Once settled (fulfilled or rejected), a Promise never changes state again.",
      items: [
        { label: "Pending", detail: "Initial state—operation still running" },
        { label: "Fulfilled", detail: "Operation succeeded → `.then()` / `await` value", highlight: true },
        { label: "Rejected", detail: "Operation failed → `.catch()` / `try...catch`" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "`async` Functions Always Return a Promise",
        detail: "Even if you `return 42` from an `async` function, callers receive `Promise.resolve(42)`.",
      },
      {
        stepTitle: "`try / catch` for Error Handling",
        detail: "Wrap `await` calls in `try { ... } catch (err) { ... }` to handle rejections cleanly.",
      },
      {
        stepTitle: "Parallel Execution with `Promise.all`",
        detail: "Interview Point: Sequential `await a(); await b();` wastes time if `a` and `b` are independent—use `await Promise.all([a(), b()])`!",
      },
    ],
    practicalExample: {
      title: "Async/Await with Promise.all",
      language: "javascript",
      code: `const delayValue = (val, ms) =>
  new Promise((resolve) => setTimeout(() => resolve(val), ms));

async function loadDashboard() {
  const [user, courses] = await Promise.all([
    delayValue("Rubi", 50),
    delayValue(11, 50),
  ]);
  console.log(\`\${user} has \${courses} subjects\`);
}

loadDashboard();`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [["Rubi has 11 subjects"]],
      },
      explanation:
        "`Promise.all` runs both promises concurrently and resolves once both finish, cutting wait time in half.",
    },
    commonMistakes: [
      {
        mistake: "Forgetting `await` before an async function call, resulting in `Promise { <pending> }` instead of the value.",
        fix: "Always `await` the Promise inside an `async` function (or attach `.then()`).",
      },
      {
        mistake: "Using `await` inside `array.forEach(async ...)` expecting the outer function to wait.",
        fix: "Use `for...of` for sequential awaits or `await Promise.all(arr.map(async ...))` for parallel execution.",
      },
    ],
    practiceExercise: {
      prompt: "Write an `async` function `getDouble(n)` that awaits `Promise.resolve(n)` and returns `val * 2`.",
      hint: "`async function getDouble(n) { const val = await Promise.resolve(n); ... }`",
      solution: `async function getDouble(n) {\n  const val = await Promise.resolve(n);\n  return val * 2;\n}`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Promise.all vs Promise.allSettled",
      prompt: "What happens if ONE promise inside `Promise.all([p1, p2, p3])` rejects?",
      options: [
        "`Promise.all` immediately rejects with that error",
        "It waits and returns only the two fulfilled results",
        "It retries the failed promise automatically",
      ],
      correctIndex: 0,
      revealExplanation: "`Promise.all` fails fast on the first rejection; use `Promise.allSettled` if you want all outcomes regardless of failures.",
    },
    knowledgeCheck: [
      {
        id: "js-9-q1",
        question: "What does an `async` function always return?",
        options: ["A Promise", "undefined", "A synchronous value"],
        correctIndex: 0,
        explanation: "Marking a function `async` wraps its return value in a Promise.",
      },
      {
        id: "js-9-q2",
        question: "Which combinator runs independent promises in parallel and waits for all results even if some fail?",
        options: ["Promise.allSettled", "Promise.race", "Promise.any"],
        correctIndex: 0,
        explanation: "`Promise.allSettled` returns an array of `{ status: 'fulfilled' | 'rejected' }` objects for every promise.",
      },
    ],
    keyTakeaways: [
      "Promises have 3 states: Pending, Fulfilled, Rejected.",
      "Use `try/catch` around `await` to handle errors.",
      "Interview tip: know `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any`.",
    ],
  },
  {
    id: "js-10",
    slug: "dom-manipulation-and-events",
    subjectId: "javascript",
    title: "DOM Manipulation and Events",
    level: "Intermediate",
    estimatedMinutes: 8,
    simpleIntro:
      "The DOM (Document Object Model) is the browser's live tree representation of your HTML page. JavaScript uses the DOM to read/update text, toggle classes, and listen for user events like clicks and typing.",
    whyItMatters:
      "Even if you use React or Next.js, interviewers test DOM fundamentals—especially `querySelector`, `addEventListener`, event bubbling, and event delegation.",
    realLifeExample: {
      industry: "Interactive Web UI",
      scenario:
        "Attaching ONE click listener on a parent `<ul>` list (event delegation) to handle clicks on 100+ dynamic list items efficiently.",
    },
    visual: {
      type: "flow",
      title: "Event Propagation: Capturing → Target → Bubbling",
      caption: "By default, `addEventListener` listens during the bubbling phase (child → parent).",
      items: [
        { label: "Capturing Phase", detail: "Event travels down: window → document → parent" },
        { label: "Target Phase", detail: "Event reaches the clicked element (`e.target`)", highlight: true },
        { label: "Bubbling Phase", detail: "Event bubbles up: child → parent → document" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Selecting & Updating Elements",
        detail: "Use `document.querySelector('.btn')` and `el.textContent = '...'` (prefer `textContent` over `innerHTML` to prevent XSS!).",
      },
      {
        stepTitle: "Event Delegation",
        detail: "Interview Point: Attach one listener to a parent container and check `e.target.closest('button')` instead of adding listeners to every child.",
      },
      {
        stepTitle: "`e.preventDefault()` vs `e.stopPropagation()`",
        detail: "Interview Point: `preventDefault()` stops default browser behavior (like form reload); `stopPropagation()` stops the event from bubbling up.",
      },
    ],
    practicalExample: {
      title: "Event Delegation on a Lesson List",
      language: "javascript",
      code: `const list = document.querySelector("#lesson-list");

list?.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-id]");
  if (!btn) return;
  console.log("Clicked lesson:", btn.dataset.id);
});`,
      outputPreview: {
        headers: ["Console Output (on button click)"],
        rows: [["Clicked lesson: js-10"]],
      },
      explanation:
        "A single listener on `#lesson-list` handles clicks on any child button—even buttons added dynamically later.",
    },
    commonMistakes: [
      {
        mistake: "Using `innerHTML` with untrusted user input, opening an XSS security hole.",
        fix: "Use `textContent` for plain text so HTML tags are never executed.",
      },
      {
        mistake: "Using `e.target` directly when a button contains an icon `<span>`, missing clicks on the icon.",
        fix: "Use `e.target.closest('button')` so clicks on inner child elements still match the button.",
      },
    ],
    practiceExercise: {
      prompt: "Inside a form `submit` event handler `(e) => { ... }`, which method stops the browser from reloading the page?",
      hint: "Call a method on the `event` object.",
      solution: `e.preventDefault();`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "XSS-Safe Text Updates",
      prompt: "Which property should you use to safely display user-entered text in the DOM without executing HTML?",
      options: ["element.textContent", "element.innerHTML", "element.outerHTML"],
      correctIndex: 0,
      revealExplanation: "`textContent` inserts raw text safely without parsing HTML tags.",
    },
    knowledgeCheck: [
      {
        id: "js-10-q1",
        question: "What is event delegation?",
        options: [
          "Attaching one event listener to a parent element to handle events from its children via bubbling",
          "Removing all event listeners before page unload",
          "Running DOM code inside a Web Worker",
        ],
        correctIndex: 0,
        explanation: "Event delegation leverages event bubbling to reduce memory usage and handle dynamic elements.",
      },
      {
        id: "js-10-q2",
        question: "What does `event.stopPropagation()` do?",
        options: [
          "Prevents the event from bubbling up to parent elements",
          "Prevents a form from submitting",
          "Deletes the clicked DOM node",
        ],
        correctIndex: 0,
        explanation: "`stopPropagation()` stops the event from continuing through the DOM tree; `preventDefault()` cancels default browser actions.",
      },
    ],
    keyTakeaways: [
      "Prefer `textContent` over `innerHTML` for user data.",
      "Use event delegation (`e.target.closest(...)`) for dynamic lists.",
      "Know `e.preventDefault()` vs `e.stopPropagation()`.",
    ],
  },

  // =========================================================================
  // ADVANCED (11 - 13)
  // =========================================================================
  {
    id: "js-11",
    slug: "es6-plus-features",
    subjectId: "javascript",
    title: "ES6+ Features",
    level: "Advanced",
    estimatedMinutes: 8,
    simpleIntro:
      "ES6 (ES2015) and newer releases transformed JavaScript into a modern, expressive language with rest/spread operators, Sets & Maps, ES Modules, classes, optional chaining, and nullish coalescing.",
    whyItMatters:
      "Modern React, Next.js, and TypeScript codebases rely heavily on ES6+ syntax. Writing idiomatic ES6+ signals senior-level fluency.",
    realLifeExample: {
      industry: "Analytics UI",
      scenario:
        "Removing duplicate tags in one line with `[...new Set(tags)]` and merging filter options with `...rest` parameters.",
    },
    visual: {
      type: "comparison",
      title: "High-Impact ES6+ Toolkit",
      caption: "Features you will use daily in React and TypeScript.",
      items: [
        { label: "Rest & Spread (`...`)", detail: "Collect remaining args or expand arrays/objects", highlight: true },
        { label: "Set & Map", detail: "Unique values (`Set`) and any-key dictionaries (`Map`)" },
        { label: "ES Modules (`import`/`export`)", detail: "Static, tree-shakeable code organization" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Rest (`...args`) vs Spread (`...arr`)",
        detail: "Interview Point: Rest gathers multiple elements into an array (in function parameters/destructuring); Spread expands an array/object into individual items.",
      },
      {
        stepTitle: "`Set` for O(1) Deduplication",
        detail: "`const unique = [...new Set(items)]` removes duplicate primitives cleanly in one line.",
      },
      {
        stepTitle: "`Map` vs Plain Object `{}`",
        detail: "Interview Point: `Map` preserves insertion order, allows any key type (objects, numbers), and has a `.size` property.",
      },
    ],
    practicalExample: {
      title: "Deduplicating & Rest Parameters",
      language: "javascript",
      code: `const tags = ["sql", "js", "sql", "dax", "js"];
const uniqueTags = [...new Set(tags)];

function logSummary(title, ...items) {
  console.log(title, "->", items.join(", "));
}

logSummary("Skills", ...uniqueTags);`,
      outputPreview: {
        headers: ["Console Output"],
        rows: [["Skills -> sql, js, dax"]],
      },
      explanation:
        "`new Set(tags)` keeps only unique values, `[...]` converts it back to an array, and `...items` gathers the rest arguments.",
    },
    commonMistakes: [
      {
        mistake: "Using `export default` and importing with curly braces `{ MyComponent }`.",
        fix: "Named exports (`export function Foo`) use `import { Foo }`; default exports (`export default Foo`) use `import Foo`.",
      },
    ],
    practiceExercise: {
      prompt: "Given `const ids = [1, 2, 2, 3, 3, 3]`, produce `[1, 2, 3]` in a single expression.",
      hint: "Combine spread `[...]` with `new Set(ids)`.",
      solution: `const uniqueIds = [...new Set(ids)];`,
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Rest vs Spread",
      prompt: "In `function sum(first, ...others) {}`, what data type is `others`?",
      options: ["An Array", "An Object", "A Set"],
      correctIndex: 0,
      revealExplanation: "Rest parameters always collect remaining arguments into a real JavaScript `Array`.",
    },
    knowledgeCheck: [
      {
        id: "js-11-q1",
        question: "What is an advantage of `Map` over a plain object `{}`?",
        options: [
          "Keys can be any type (including objects) and `.size` gives the count directly",
          "It can only store numbers",
          "It is automatically saved to `localStorage`",
        ],
        correctIndex: 0,
        explanation: "`Map` supports non-string keys, maintains insertion order, and exposes `.size`.",
      },
    ],
    keyTakeaways: [
      "Use `[...new Set(arr)]` for quick deduplication.",
      "Know the difference between Rest (collect) and Spread (expand).",
      "Know named vs default ES Module imports/exports.",
    ],
  },
  {
    id: "js-12",
    slug: "fetch-api-and-error-handling",
    subjectId: "javascript",
    title: "Fetch API and Error Handling",
    level: "Advanced",
    estimatedMinutes: 9,
    simpleIntro:
      "The `fetch()` API lets your JavaScript app talk to backend servers over HTTP—loading JSON data, submitting forms, and handling network or server errors gracefully.",
    whyItMatters:
      "One of the biggest real-world bugs in frontend apps is forgetting that `fetch()` does NOT reject on HTTP `404` or `500` responses—you must check `res.ok` yourself!",
    realLifeExample: {
      industry: "Full-Stack Web App",
      scenario:
        "Skill Bloom's `apiClient.ts` wraps `fetch()`, checks `response.ok`, safely parses JSON, supports request timeouts via `AbortController`, and surfaces clear error messages.",
    },
    visual: {
      type: "flow",
      title: "Production-Safe Fetch Flow",
      caption: "Always check `res.ok` before parsing JSON.",
      items: [
        { label: "fetch(url, { signal })", detail: "Send request with AbortController timeout" },
        { label: "Check res.ok", detail: "Throw custom error if status is 4xx / 5xx", highlight: true },
        { label: "Parse & Return", detail: "Safely parse JSON and handle errors in try/catch" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "The #1 Fetch Gotcha: `res.ok`",
        detail: "Interview Point: `fetch()` only rejects on network failure or abort—NOT on HTTP 404/500! Always check `if (!res.ok) throw new Error(...)`.",
      },
      {
        stepTitle: "Cancelling Requests with `AbortController`",
        detail: "Pass `signal: controller.signal` to `fetch()` and call `controller.abort()` in React `useEffect` cleanup or timeouts.",
      },
    ],
    practicalExample: {
      title: "Safe JSON Fetch Helper with Error Handling",
      language: "javascript",
      code: `async function fetchLesson(slug) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(\`/api/lessons/\${slug}\`, {
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(\`HTTP \${res.status}: Unable to load lesson\`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}`,
      outputPreview: {
        headers: ["Behavior"],
        rows: [
          ["200 OK -> Returns parsed JSON"],
          ["404 / 500 -> Throws clear Error with status code"],
          ["> 5s -> Aborts request cleanly"],
        ],
      },
      explanation:
        "Checking `if (!res.ok)` prevents treating an error page as valid data, and `finally` guarantees the timeout timer is always cleared.",
    },
    commonMistakes: [
      {
        mistake: "Calling `await res.json()` on a 500 HTML error page without checking `res.ok` first.",
        fix: "Check `res.ok` (or read `res.text()` and `JSON.parse` inside `try/catch`) before assuming JSON.",
      },
    ],
    practiceExercise: {
      prompt: "Why should you always check `if (!res.ok)` after `const res = await fetch(url)`?",
      hint: "Think about HTTP 404 and 500 responses.",
      solution: "`fetch()` does not reject on HTTP 4xx/5xx status codes—it resolves with `res.ok === false`.",
    },
    interactiveActivity: {
      type: "guess-result",
      title: "Fetch 404 Behavior",
      prompt: "If an API returns HTTP `404 Not Found` to `fetch('/api/missing')`, does the `catch` block run automatically?",
      options: [
        "No — `fetch` resolves with `res.ok === false`",
        "Yes — `fetch` rejects on any 4xx status",
        "Only in production builds",
      ],
      correctIndex: 0,
      revealExplanation: "`fetch()` only rejects on network failures or aborted requests, never on HTTP status codes like 404 or 500.",
    },
    knowledgeCheck: [
      {
        id: "js-12-q1",
        question: "Which Web API lets you cancel an in-flight `fetch()` request?",
        options: ["AbortController", "EventEmitter", "MutationObserver"],
        correctIndex: 0,
        explanation: "Pass `controller.signal` into `fetch()` and call `controller.abort()` to cancel it.",
      },
    ],
    keyTakeaways: [
      "Always check `if (!res.ok)` when using `fetch()`.",
      "Use `AbortController` for timeouts and React cleanup.",
      "Use `try / catch / finally` to keep error handling and cleanup reliable.",
    ],
  },
  {
    id: "js-13",
    slug: "event-loop-and-advanced-concepts",
    subjectId: "javascript",
    title: "Event Loop and Advanced Concepts",
    level: "Advanced",
    estimatedMinutes: 10,
    simpleIntro:
      "Even though JavaScript runs on a single thread, it handles timers, clicks, and API calls without freezing the UI—thanks to the Event Loop, Call Stack, Microtask Queue, and Macrotask Queue.",
    whyItMatters:
      "Predicting the exact console output order of `console.log`, `Promise.then`, and `setTimeout` is one of the most famous senior frontend interview questions.",
    realLifeExample: {
      industry: "Frontend Performance",
      scenario:
        "Understanding why heavy synchronous loops freeze animations while Promise microtasks run before the next browser repaint.",
    },
    visual: {
      type: "flow",
      title: "JavaScript Event Loop Execution Order",
      caption: "Microtasks ALWAYS drain completely before the next Macrotask runs.",
      items: [
        { label: "1. Call Stack", detail: "All synchronous code runs first" },
        { label: "2. Microtask Queue", detail: "Promise.then, catch, finally, queueMicrotask", highlight: true },
        { label: "3. Macrotask Queue", detail: "setTimeout, setInterval, DOM events" },
      ],
    },
    stepByStep: [
      {
        stepTitle: "Rule 1: Synchronous Code Runs First",
        detail: "Everything on the Call Stack must finish before any queued callback runs.",
      },
      {
        stepTitle: "Rule 2: Microtasks Before Macrotasks",
        detail: "Interview Point: Once the Call Stack is empty, the Event Loop empties the entire **Microtask Queue** (`Promise.then`, `await` continuations) BEFORE picking one task from the **Macrotask Queue** (`setTimeout`).",
      },
      {
        stepTitle: "Prototypes & `this` Binding",
        detail: "Interview Point: JS objects inherit via the prototype chain (`Object.getPrototypeOf`). You can explicitly set `this` using `.call()`, `.apply()`, or `.bind()`.",
      },
    ],
    practicalExample: {
      title: "Classic Event Loop Interview Puzzle",
      language: "javascript",
      code: `console.log("1: Start");

setTimeout(() => console.log("2: setTimeout"), 0);

Promise.resolve().then(() => console.log("3: Promise"));

console.log("4: End");`,
      outputPreview: {
        headers: ["Exact Console Output Order"],
        rows: [
          ["1: Start"],
          ["4: End"],
          ["3: Promise"],
          ["2: setTimeout"],
        ],
      },
      explanation:
        "Synchronous logs (`1`, `4`) run first on the Call Stack, then the Microtask (`3: Promise`), and finally the Macrotask (`2: setTimeout`)—even with `0ms` delay!",
    },
    commonMistakes: [
      {
        mistake: "Assuming `setTimeout(fn, 0)` runs immediately or before `Promise.then()`.",
        fix: "Remember: `0ms` means minimum delay in the Macrotask Queue; Microtasks (`Promise.then`) always run first.",
      },
    ],
    practiceExercise: {
      prompt: "Predict the output order of: `console.log('A'); setTimeout(() => console.log('B'), 0); Promise.resolve().then(() => console.log('C'));`",
      hint: "Synchronous → Microtask → Macrotask.",
      solution: `A, then C, then B.`,
    },
    interactiveActivity: {
      type: "order-steps",
      title: "Event Loop Priority Order",
      prompt: "Which queue is drained completely right after synchronous Call Stack code finishes?",
      options: [
        "Microtask Queue (Promises)",
        "Macrotask Queue (setTimeout)",
        "Web Storage Queue",
      ],
      correctIndex: 0,
      revealExplanation: "The Event Loop always drains all Microtasks (`Promise.then`, `queueMicrotask`) before executing the next Macrotask (`setTimeout`).",
    },
    knowledgeCheck: [
      {
        id: "js-13-q1",
        question: "In the Event Loop, which runs first after the Call Stack clears?",
        options: ["Promise.then (Microtask)", "setTimeout(..., 0) (Macrotask)", "setInterval"],
        correctIndex: 0,
        explanation: "Microtasks have higher priority than Macrotasks and run before `setTimeout`.",
      },
      {
        id: "js-13-q2",
        question: "Which method creates a new function with a permanently bound `this` context?",
        options: ["fn.bind(obj)", "fn.call(obj)", "fn.apply(obj)"],
        correctIndex: 0,
        explanation: "`.bind()` returns a new bound function; `.call()` and `.apply()` invoke the function immediately.",
      },
    ],
    keyTakeaways: [
      "Execution order: Synchronous Call Stack → Microtask Queue (`Promise.then`) → Macrotask Queue (`setTimeout`).",
      "Never block the main thread with heavy synchronous loops.",
      "Know `.call()`, `.apply()`, `.bind()`, and prototype inheritance for interviews.",
    ],
  },
];
