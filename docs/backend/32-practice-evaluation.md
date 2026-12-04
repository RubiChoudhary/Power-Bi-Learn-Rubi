# 32 — Practice Evaluation & Submission History

## 1. Schema Extensions (`prisma/schema.prisma`)

Non-destructive Phase 6 additions on `PracticeChallenge` & `PracticeSubmission`:
- Enum `PracticeEvaluationType`:
  - `EXACT_NORMALIZED` (default)
  - `MULTIPLE_CHOICE`
  - `MANUAL_REVIEW`
- Enum `PracticeSubmissionStatus`:
  - `EVALUATED`
  - `PENDING_REVIEW`
  - `REVIEWED`
- `PracticeChallenge`: `evaluationType`, `maxAttempts Int?` (null = unlimited retries).
- `PracticeSubmission`: `attemptNumber Int @default(1)`, `evaluationStatus`, `score Int @default(0)`, `feedback String?`.

---

## 2. Server Evaluation Rules ([`src/services/practice.service.ts`](../../src/services/practice.service.ts))

No untrusted JavaScript, SQL, or Python user code is ever executed on the Next.js server:

1. **`EXACT_NORMALIZED` (Excel, SQL, Python, Statistics, Power BI, DAX exercises):**
   - Applies `normalizeAnswer()` (`trim().toLowerCase().replace(/\s+/g, " ").replace(/;+$/, "").replace(/['"\`]/g, "'")`) to both the learner's submission and `challenge.acceptedAnswers` stored server-side in PostgreSQL.
   - Awards `score = 100`, `isCorrect = true`, `evaluationStatus = "EVALUATED"`, revealing `solutionCode` and `explanation` upon solve.
2. **`MULTIPLE_CHOICE`:**
   - Case-insensitive trimmed match against `acceptedAnswers`.
3. **`MANUAL_REVIEW`:**
   - Saves the learner's response honestly with `evaluationStatus = "PENDING_REVIEW"`, `isCorrect = false`, `score = 0`, and feedback noting that manual review is required rather than faking automated grading.

### Retry & Activity Safeguards
- Enforces `challenge.maxAttempts` when non-null (`409 MAX_ATTEMPTS_REACHED`).
- Increments `attemptNumber` cleanly per user submission.
- Logs `LearningActivityEvent(PRACTICE_SUBMITTED)` and `LearningActivity.practiceSubmitted` only on the user's initial attempt or first correct solve on a challenge so repeated wrong attempts do not spam activity logs.
