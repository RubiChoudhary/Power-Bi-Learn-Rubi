import test from "node:test";
import assert from "node:assert/strict";
import type {
  ContentStatus,
  LearningActivityType,
  PracticeSubmissionStatus,
} from "@prisma/client";
import {
  CreateAdminQuizSchema,
  SubmitQuizAttemptSchema,
} from "../src/lib/validations/quiz.schema";
import {
  CreateAdminPracticeSchema,
  SubmitPracticeSchema,
} from "../src/lib/validations/practice.schema";
import {
  type AdminQuizCreateData,
  type AdminQuizUpdateData,
  type InternalQuizAttemptRecord,
  type InternalQuizRecord,
  type QuizRepository,
  mapAttemptDetailFromRecord,
  mapQuizPublicQuestions,
} from "../src/repositories/quiz.repository";
import { type QuizSummaryDto } from "../src/types/assessment";
import { createQuizService } from "../src/services/quiz.service";
import {
  type AdminPracticeCreateData,
  type AdminPracticeUpdateData,
  type InternalPracticeChallengeRecord,
  type PracticeRepository,
  TRACK_LABELS,
  mapChallengeToPublicDto,
} from "../src/repositories/practice.repository";
import { createPracticeService } from "../src/services/practice.service";
import { AppError } from "../src/server/errors/AppError";
import { formatDateInTimezone } from "../src/services/streakCalculator";

function createAssessmentInMemoryEnv() {
  let now = new Date("2026-12-04T15:00:00.000Z");
  let seq = 1;
  const nextId = (prefix: string) => `${prefix}_${seq++}`;

  const quizzes: InternalQuizRecord[] = [
    {
      id: "quiz_1",
      lessonId: "les_1",
      lessonSlug: "what-is-data-analytics",
      lessonTitle: "What is Data Analytics?",
      lessonStatus: "PUBLISHED",
      lessonDeletedAt: null,
      subjectSlug: "fundamentals",
      subjectTitle: "Analytics Fundamentals",
      subjectShortTitle: "Fundamentals",
      subjectAccentColor: "#10B981",
      subjectStatus: "PUBLISHED",
      title: "Analytics Basics Check",
      description: "Verify your understanding of analytics goals.",
      instructions: "Pick the best option for each question.",
      passingScorePct: 60,
      maxAttempts: 2,
      timeLimitSeconds: 120,
      status: "PUBLISHED",
      questions: [
        {
          id: "q_1",
          sourceId: "src_1",
          prompt: "What is the first step in analysis?",
          explanation: "Start with a clear business question.",
          points: 2,
          sortOrder: 1,
          options: [
            { id: "opt_1a", label: "Define the question", isCorrect: true, sortOrder: 1 },
            { id: "opt_1b", label: "Build charts first", isCorrect: false, sortOrder: 2 },
          ],
        },
        {
          id: "q_2",
          sourceId: "src_2",
          prompt: "Why clean messy data first?",
          explanation: "Dirty inputs corrupt downstream KPIs.",
          points: 1,
          sortOrder: 2,
          options: [
            { id: "opt_2a", label: "Avoid inaccurate metrics", isCorrect: true, sortOrder: 1 },
            { id: "opt_2b", label: "Increase file size", isCorrect: false, sortOrder: 2 },
          ],
        },
      ],
    },
    {
      id: "quiz_draft",
      lessonId: "les_2",
      lessonSlug: "draft-lesson",
      lessonTitle: "Draft Lesson",
      lessonStatus: "PUBLISHED",
      lessonDeletedAt: null,
      subjectSlug: "fundamentals",
      subjectTitle: "Analytics Fundamentals",
      subjectShortTitle: "Fundamentals",
      subjectAccentColor: "#10B981",
      subjectStatus: "PUBLISHED",
      title: "Hidden Draft Quiz",
      description: null,
      instructions: null,
      passingScorePct: 60,
      maxAttempts: null,
      timeLimitSeconds: null,
      status: "DRAFT",
      questions: [
        {
          id: "qd_1",
          sourceId: "src_d1",
          prompt: "Draft prompt?",
          explanation: "Draft explanation",
          points: 1,
          sortOrder: 1,
          options: [
            { id: "opt_d1a", label: "A", isCorrect: true, sortOrder: 1 },
            { id: "opt_d1b", label: "B", isCorrect: false, sortOrder: 2 },
          ],
        },
      ],
    },
  ];

  const attempts: InternalQuizAttemptRecord[] = [];
  const activityLogs: { userId: string; type: LearningActivityType }[] = [];

  const challenges: InternalPracticeChallengeRecord[] = [
    {
      id: "ch_sql",
      slug: "prac-sql-1",
      track: "SQL",
      level: "Beginner",
      title: "Filter Completed Orders",
      scenario: "Query orders where status = 'Completed' and amount > 100.",
      sampleTable: {
        headers: ["order_id", "status", "amount"],
        rows: [[101, "Completed", 150]],
      },
      prompt: "Write the SQL query.",
      evaluationType: "EXACT_NORMALIZED",
      acceptedAnswers: [
        "select order_id, amount from orders where status = 'completed' and amount > 100",
      ],
      placeholder: "SELECT ...",
      hint: "Use WHERE status = 'Completed' AND amount > 100",
      solutionCode: "SELECT order_id, amount FROM orders WHERE status = 'Completed' AND amount > 100;",
      explanation: "Filters completed orders over 100.",
      maxAttempts: 3,
      status: "PUBLISHED",
      sortOrder: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ch_manual",
      slug: "prac-manual-1",
      track: "PYTHON",
      level: "Advanced",
      title: "Open-Ended EDA Notebook",
      scenario: "Summarize customer churn drivers.",
      sampleTable: null,
      prompt: "Write your Python analysis summary.",
      evaluationType: "MANUAL_REVIEW",
      acceptedAnswers: ["manual"],
      placeholder: "import pandas as pd...",
      hint: "Explain cohort retention trends.",
      solutionCode: "Group churn by cohort tenure.",
      explanation: "Reviewed manually by mentors.",
      maxAttempts: null,
      status: "PUBLISHED",
      sortOrder: 2,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "ch_draft",
      slug: "prac-draft-1",
      track: "DAX",
      level: "Intermediate",
      title: "Unpublished DAX Challenge",
      scenario: "Hidden draft challenge.",
      sampleTable: null,
      prompt: "Write DAX.",
      evaluationType: "EXACT_NORMALIZED",
      acceptedAnswers: ["calculate"],
      placeholder: "CALCULATE(...)",
      hint: "Hint",
      solutionCode: "CALCULATE([Total])",
      explanation: "Hidden",
      maxAttempts: null,
      status: "DRAFT",
      sortOrder: 3,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const submissions: {
    id: string;
    userId: string;
    challengeId: string;
    attemptNumber: number;
    submittedAnswer: string;
    isCorrect: boolean;
    evaluationStatus: PracticeSubmissionStatus;
    score: number;
    feedback: string | null;
    usedHint: boolean;
    submittedAt: Date;
  }[] = [];

  const isPublicQuiz = (q: InternalQuizRecord) =>
    q.status === "PUBLISHED" &&
    q.lessonDeletedAt === null &&
    q.lessonStatus === "PUBLISHED" &&
    q.subjectStatus === "PUBLISHED";

  const quizRepo: QuizRepository = {
    async findPublicQuizzes(query) {
      const filtered = quizzes.filter((q) => {
        if (!isPublicQuiz(q)) return false;
        if (query.subjectSlug && q.subjectSlug !== query.subjectSlug) return false;
        if (query.lessonId && q.lessonId !== query.lessonId) return false;
        if (
          query.search &&
          !q.title.toLowerCase().includes(query.search.toLowerCase())
        ) {
          return false;
        }
        return true;
      });
      const items: QuizSummaryDto[] = filtered.map((q) => ({
        id: q.id,
        lessonId: q.lessonId,
        lessonSlug: q.lessonSlug,
        lessonTitle: q.lessonTitle,
        subjectSlug: q.subjectSlug,
        subjectTitle: q.subjectTitle,
        subjectShortTitle: q.subjectShortTitle,
        subjectAccentColor: q.subjectAccentColor,
        title: q.title,
        description: q.description,
        passingScorePct: q.passingScorePct,
        maxAttempts: q.maxAttempts,
        timeLimitSeconds: q.timeLimitSeconds,
        status: q.status,
        questionCount: q.questions.length,
        maxScore: q.questions.reduce((acc, x) => acc + x.points, 0),
      }));
      return { items, total: items.length };
    },

    async findPublicQuizById(quizId) {
      const q = quizzes.find((x) => x.id === quizId && isPublicQuiz(x));
      if (!q) return null;
      return {
        id: q.id,
        lessonId: q.lessonId,
        lessonSlug: q.lessonSlug,
        lessonTitle: q.lessonTitle,
        subjectSlug: q.subjectSlug,
        subjectTitle: q.subjectTitle,
        subjectShortTitle: q.subjectShortTitle,
        subjectAccentColor: q.subjectAccentColor,
        title: q.title,
        description: q.description,
        instructions: q.instructions,
        passingScorePct: q.passingScorePct,
        maxAttempts: q.maxAttempts,
        timeLimitSeconds: q.timeLimitSeconds,
        status: q.status,
        questionCount: q.questions.length,
        maxScore: q.questions.reduce((acc, x) => acc + x.points, 0),
        questions: mapQuizPublicQuestions(q.questions),
      };
    },

    async findInternalQuizById(quizId) {
      return quizzes.find((x) => x.id === quizId) ?? null;
    },

    async findActiveAttempt(userId, quizId) {
      return (
        attempts.find(
          (a) => a.userId === userId && a.quizId === quizId && a.status === "IN_PROGRESS"
        ) ?? null
      );
    },

    async countUserAttemptsForQuiz(userId, quizId) {
      return attempts.filter(
        (a) =>
          a.userId === userId &&
          a.quizId === quizId &&
          (a.status === "SUBMITTED" || a.status === "EXPIRED")
      ).length;
    },

    async createAttempt(input) {
      const quiz = quizzes.find((q) => q.id === input.quizId)!;
      const rec: InternalQuizAttemptRecord = {
        id: nextId("att"),
        userId: input.userId,
        quizId: input.quizId,
        attemptNumber: input.attemptNumber,
        status: "IN_PROGRESS",
        score: 0,
        maxScore: input.maxScore,
        total: input.totalQuestions,
        percentage: 0,
        passed: false,
        source: "WEB",
        startedAt: input.now,
        expiresAt: input.expiresAt,
        submittedAt: null,
        quiz,
        responses: [],
      };
      attempts.push(rec);
      return rec;
    },

    async markAttemptExpired(attemptId) {
      const found = attempts.find((a) => a.id === attemptId);
      if (found && found.status === "IN_PROGRESS") {
        found.status = "EXPIRED";
      }
    },

    async findAttemptWithQuizById(attemptId) {
      return attempts.find((a) => a.id === attemptId) ?? null;
    },

    async submitAttemptTx(input) {
      const found = attempts.find((a) => a.id === input.attemptId)!;
      if (found.status !== "IN_PROGRESS") {
        return { alreadySubmitted: true, attempt: found };
      }
      found.status = "SUBMITTED";
      found.score = input.score;
      found.maxScore = input.maxScore;
      found.total = input.totalQuestions;
      found.percentage = input.percentage;
      found.passed = input.passed;
      found.submittedAt = input.now;
      found.responses = input.responses;

      activityLogs.push({ userId: input.userId, type: "QUIZ_SUBMITTED" });
      return { alreadySubmitted: false, attempt: found };
    },

    async listUserAttempts(userId, query) {
      const filtered = attempts
        .filter((a) => {
          if (a.userId !== userId) return false;
          if (a.status !== "SUBMITTED" && a.status !== "EXPIRED") return false;
          if (query.quizId && a.quizId !== query.quizId) return false;
          if (query.passed !== undefined && a.passed !== query.passed) return false;
          return true;
        })
        .sort(
          (a, b) =>
            (b.submittedAt?.getTime() ?? b.startedAt.getTime()) -
            (a.submittedAt?.getTime() ?? a.startedAt.getTime())
        );
      return {
        items: filtered.map((a) => mapAttemptDetailFromRecord(a)),
        total: filtered.length,
      };
    },

    async listAdminQuizzes() {
      return { items: [], total: 0 };
    },

    async findAdminQuizById(id) {
      const q = quizzes.find((x) => x.id === id);
      if (!q) return null;
      return {
        id: q.id,
        lessonId: q.lessonId,
        lessonSlug: q.lessonSlug,
        lessonTitle: q.lessonTitle,
        subjectSlug: q.subjectSlug,
        subjectTitle: q.subjectTitle,
        subjectShortTitle: q.subjectShortTitle,
        subjectAccentColor: q.subjectAccentColor,
        title: q.title,
        description: q.description,
        instructions: q.instructions,
        passingScorePct: q.passingScorePct,
        maxAttempts: q.maxAttempts,
        timeLimitSeconds: q.timeLimitSeconds,
        status: q.status,
        questionCount: q.questions.length,
        maxScore: q.questions.reduce((acc, x) => acc + x.points, 0),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        questions: q.questions,
      };
    },

    async createAdminQuiz(data: AdminQuizCreateData) {
      const created: InternalQuizRecord = {
        id: nextId("quiz"),
        lessonId: data.lessonId,
        lessonSlug: "custom-lesson",
        lessonTitle: "Custom Lesson",
        lessonStatus: "PUBLISHED",
        lessonDeletedAt: null,
        subjectSlug: "sql",
        subjectTitle: "SQL",
        subjectShortTitle: "SQL",
        subjectAccentColor: "#2563EB",
        subjectStatus: "PUBLISHED",
        title: data.title,
        description: data.description ?? null,
        instructions: data.instructions ?? null,
        passingScorePct: data.passingScorePct,
        maxAttempts: data.maxAttempts ?? null,
        timeLimitSeconds: data.timeLimitSeconds ?? null,
        status: data.status,
        questions: data.questions.map((q, idx) => ({
          id: nextId("qq"),
          sourceId: q.sourceId,
          prompt: q.prompt,
          explanation: q.explanation,
          points: q.points,
          sortOrder: idx + 1,
          options: q.options.map((o, oIdx) => ({
            id: nextId("qo"),
            label: o.label,
            isCorrect: o.isCorrect,
            sortOrder: oIdx + 1,
          })),
        })),
      };
      quizzes.push(created);
      return (await this.findAdminQuizById(created.id))!;
    },

    async updateAdminQuiz(id: string, data: AdminQuizUpdateData) {
      const q = quizzes.find((x) => x.id === id)!;
      if (data.status !== undefined) q.status = data.status;
      if (data.title !== undefined) q.title = data.title;
      return (await this.findAdminQuizById(id))!;
    },

    async deleteAdminQuiz(id: string) {
      const idx = quizzes.findIndex((x) => x.id === id);
      if (idx !== -1) quizzes.splice(idx, 1);
    },
  };

  const practiceRepo: PracticeRepository = {
    async findPublicChallenges(query, userId) {
      const filtered = challenges.filter((c) => {
        if (c.status !== "PUBLISHED") return false;
        if (query.track && c.track !== query.track) return false;
        if (query.level && c.level !== query.level) return false;
        return true;
      });
      return {
        items: filtered.map((c) => {
          const solved = userId
            ? submissions.some(
                (s) => s.userId === userId && s.challengeId === c.id && s.isCorrect
              )
            : false;
          const attemptsCount = userId
            ? submissions.filter(
                (s) => s.userId === userId && s.challengeId === c.id
              ).length
            : undefined;
          return mapChallengeToPublicDto(c, {
            ...(userId ? { solvedByCurrentUser: solved, attemptsCount } : {}),
            includeSolution: solved,
          });
        }),
        total: filtered.length,
      };
    },

    async findInternalChallengeByIdOrSlug(idOrSlug) {
      return (
        challenges.find((c) => c.id === idOrSlug || c.slug === idOrSlug) ?? null
      );
    },

    async getUserChallengeSummary(userId, challengeId) {
      const userSubs = submissions.filter(
        (s) => s.userId === userId && s.challengeId === challengeId
      );
      return {
        solved: userSubs.some((s) => s.isCorrect),
        attemptsCount: userSubs.length,
      };
    },

    async createSubmissionTx(input) {
      const row = {
        id: nextId("sub"),
        userId: input.userId,
        challengeId: input.challenge.id,
        attemptNumber: input.attemptNumber,
        submittedAnswer: input.submittedAnswer,
        isCorrect: input.isCorrect,
        evaluationStatus: input.evaluationStatus,
        score: input.score,
        feedback: input.feedback,
        usedHint: input.usedHint,
        submittedAt: input.now,
      };
      submissions.push(row);
      if (input.shouldRecordActivity) {
        activityLogs.push({
          userId: input.userId,
          type: "PRACTICE_SUBMITTED",
        });
      }
      return {
        id: row.id,
        challengeId: input.challenge.id,
        challengeSlug: input.challenge.slug,
        challengeTitle: input.challenge.title,
        track: input.challenge.track,
        trackLabel: TRACK_LABELS[input.challenge.track],
        level: input.challenge.level,
        attemptNumber: row.attemptNumber,
        submittedAnswer: row.submittedAnswer,
        isCorrect: row.isCorrect,
        evaluationStatus: row.evaluationStatus,
        score: row.score,
        feedback: row.feedback,
        usedHint: row.usedHint,
        source: "WEB",
        submittedAt: row.submittedAt.toISOString(),
        ...(row.isCorrect
          ? {
              solutionCode: input.challenge.solutionCode,
              explanation: input.challenge.explanation,
            }
          : {}),
      };
    },

    async listUserSubmissions(userId, query) {
      const filtered = submissions
        .filter((s) => {
          if (s.userId !== userId) return false;
          if (query.challengeId && s.challengeId !== query.challengeId) return false;
          if (query.isCorrect !== undefined && s.isCorrect !== query.isCorrect) {
            return false;
          }
          return true;
        })
        .sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());

      return {
        items: filtered.map((s) => {
          const ch = challenges.find((c) => c.id === s.challengeId)!;
          return {
            id: s.id,
            challengeId: s.challengeId,
            challengeSlug: ch.slug,
            challengeTitle: ch.title,
            track: ch.track,
            trackLabel: TRACK_LABELS[ch.track],
            level: ch.level,
            attemptNumber: s.attemptNumber,
            submittedAnswer: s.submittedAnswer,
            isCorrect: s.isCorrect,
            evaluationStatus: s.evaluationStatus,
            score: s.score,
            feedback: s.feedback,
            usedHint: s.usedHint,
            source: "WEB",
            submittedAt: s.submittedAt.toISOString(),
          };
        }),
        total: filtered.length,
      };
    },

    async findSubmissionById(id) {
      const s = submissions.find((x) => x.id === id);
      if (!s) return null;
      const ch = challenges.find((c) => c.id === s.challengeId)!;
      return {
        userId: s.userId,
        submission: {
          id: s.id,
          challengeId: s.challengeId,
          challengeSlug: ch.slug,
          challengeTitle: ch.title,
          track: ch.track,
          trackLabel: TRACK_LABELS[ch.track],
          level: ch.level,
          attemptNumber: s.attemptNumber,
          submittedAnswer: s.submittedAnswer,
          isCorrect: s.isCorrect,
          evaluationStatus: s.evaluationStatus,
          score: s.score,
          feedback: s.feedback,
          usedHint: s.usedHint,
          source: "WEB",
          submittedAt: s.submittedAt.toISOString(),
        },
      };
    },

    async listAdminChallenges() {
      return { items: [], total: 0 };
    },

    async findAdminChallengeById(id) {
      const c = challenges.find((x) => x.id === id);
      if (!c) return null;
      return {
        ...mapChallengeToPublicDto(c, { includeSolution: true }),
        acceptedAnswers: c.acceptedAnswers,
        solutionCode: c.solutionCode,
        explanation: c.explanation,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      };
    },

    async findAdminChallengeBySlug(slug) {
      const c = challenges.find((x) => x.slug === slug);
      return c ? this.findAdminChallengeById(c.id) : null;
    },

    async createAdminChallenge(data: AdminPracticeCreateData) {
      const row: InternalPracticeChallengeRecord = {
        id: nextId("ch"),
        slug: data.slug,
        track: data.track,
        level: data.level,
        title: data.title,
        scenario: data.scenario,
        sampleTable: data.sampleTable ?? null,
        prompt: data.prompt,
        evaluationType: data.evaluationType,
        acceptedAnswers: data.acceptedAnswers,
        placeholder: data.placeholder,
        hint: data.hint,
        solutionCode: data.solutionCode,
        explanation: data.explanation,
        maxAttempts: data.maxAttempts ?? null,
        status: data.status,
        sortOrder: data.sortOrder,
        createdAt: now,
        updatedAt: now,
      };
      challenges.push(row);
      return (await this.findAdminChallengeById(row.id))!;
    },

    async updateAdminChallenge(id: string, data: AdminPracticeUpdateData) {
      const c = challenges.find((x) => x.id === id)!;
      if (data.status !== undefined) c.status = data.status;
      return (await this.findAdminChallengeById(id))!;
    },

    async deleteAdminChallenge(id: string) {
      const idx = challenges.findIndex((x) => x.id === id);
      if (idx !== -1) challenges.splice(idx, 1);
    },
  };

  return {
    quizRepo,
    practiceRepo,
    activityLogs,
    getNow: () => now,
    advanceSeconds: (sec: number) => {
      now = new Date(now.getTime() + sec * 1000);
    },
    formatToday: () => formatDateInTimezone(now, "UTC"),
  };
}

// ============================================================================
// 1. Validation & Pre-Submission Answer Stripping Tests
// ============================================================================

test("Quiz & Practice schemas reject malformed submissions and pre-submit DTOs never expose answer keys", async () => {
  assert.equal(SubmitQuizAttemptSchema.safeParse({ answers: [] }).success, false);
  assert.equal(SubmitPracticeSchema.safeParse({ answer: "   " }).success, false);
  assert.equal(
    CreateAdminQuizSchema.safeParse({
      lessonId: "les_1",
      title: "Test Quiz",
      questions: [
        {
          sourceId: "s1",
          prompt: "Question 1",
          explanation: "Why",
          options: [
            { label: "A", isCorrect: false },
            { label: "B", isCorrect: false },
          ],
        },
      ],
    }).success,
    false
  );

  const env = createAssessmentInMemoryEnv();
  const quizService = createQuizService({ repo: env.quizRepo, nowProvider: env.getNow });
  const practiceService = createPracticeService({ repo: env.practiceRepo, nowProvider: env.getNow });

  const list = await quizService.listPublicQuizzes({
    page: 1,
    limit: 20,
    sort: "order",
    order: "asc",
  });
  assert.equal(list.items.length, 1);
  assert.equal(list.items[0].id, "quiz_1");

  const detail = await quizService.getPublicQuizDetail("quiz_1");
  const serializedQuiz = JSON.stringify(detail);
  assert.equal(serializedQuiz.includes("isCorrect"), false);
  assert.equal(serializedQuiz.includes("Start with a clear business question."), false);

  // Draft quiz is inaccessible publicly
  await assert.rejects(
    () => quizService.getPublicQuizDetail("quiz_draft"),
    (err: unknown) => err instanceof AppError && err.statusCode === 404
  );

  // Practice list never exposes acceptedAnswers or unsolved solutionCode
  const pracList = await practiceService.listPublicChallenges(
    { page: 1, limit: 20, sort: "order", order: "asc" },
    "user_1"
  );
  assert.equal(pracList.items.length, 2);
  const serializedPrac = JSON.stringify(pracList.items);
  assert.equal(serializedPrac.includes("acceptedAnswers"), false);
  assert.equal(serializedPrac.includes("SELECT order_id, amount FROM orders"), false);
});

// ============================================================================
// 2. Quiz Attempts, Server Scoring, Limits, Expiration, Ownership & Idempotency
// ============================================================================

test("Quiz engine enforces attempt limits, timing, question/option validation, idempotent submission, and isolation", async () => {
  const env = createAssessmentInMemoryEnv();
  const quizService = createQuizService({ repo: env.quizRepo, nowProvider: env.getNow });

  // Attempt 1 started
  const att1 = await quizService.startAttempt("user_1", "quiz_1");
  assert.equal(att1.attemptNumber, 1);
  assert.equal(att1.reusedActiveAttempt, false);

  // Starting again without forceNew resumes active attempt (no duplicate created)
  const resumed = await quizService.startAttempt("user_1", "quiz_1");
  assert.equal(resumed.id, att1.id);
  assert.equal(resumed.reusedActiveAttempt, true);

  // Reject invalid questionId or foreign optionId
  await assert.rejects(
    () =>
      quizService.submitAttempt("user_1", att1.id, [
        { questionId: "bad_q", selectedOptionId: "opt_1a" },
      ]),
    (err: unknown) => err instanceof AppError && err.statusCode === 400
  );
  await assert.rejects(
    () =>
      quizService.submitAttempt("user_1", att1.id, [
        { questionId: "q_1", selectedOptionId: "opt_2a" }, // belongs to q_2, not q_1
      ]),
    (err: unknown) => err instanceof AppError && err.statusCode === 400
  );

  // Reject cross-user submission & review
  await assert.rejects(
    () =>
      quizService.submitAttempt("user_2", att1.id, [
        { questionId: "q_1", selectedOptionId: "opt_1a" },
      ]),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  // User 1 submits valid answers: q_1 (2 pts) correct, q_2 (1 pt) wrong -> 2/3 = 67% -> passed
  const res1 = await quizService.submitAttempt("user_1", att1.id, [
    { questionId: "q_1", selectedOptionId: "opt_1a" },
    { questionId: "q_2", selectedOptionId: "opt_2b" },
  ]);
  assert.equal(res1.score, 2);
  assert.equal(res1.maxScore, 3);
  assert.equal(res1.percentage, 67);
  assert.equal(res1.passed, true);
  assert.equal(res1.correctCount, 1);
  assert.equal(res1.incorrectCount, 1);

  // Idempotent duplicate submission returns existing result without creating extra activity log
  const res1Dup = await quizService.submitAttempt("user_1", att1.id, [
    { questionId: "q_1", selectedOptionId: "opt_1b" }, // ignored because already submitted
  ]);
  assert.equal(res1Dup.alreadySubmitted, true);
  assert.equal(res1Dup.score, 2);
  assert.equal(env.activityLogs.length, 1);

  // Attempt 2 starts, then expires after 121s (> 120s timeLimitSeconds)
  const att2 = await quizService.startAttempt("user_1", "quiz_1");
  assert.equal(att2.attemptNumber, 2);
  env.advanceSeconds(121);

  await assert.rejects(
    () =>
      quizService.submitAttempt("user_1", att2.id, [
        { questionId: "q_1", selectedOptionId: "opt_1a" },
      ]),
    (err: unknown) =>
      err instanceof AppError && err.code === "QUIZ_ATTEMPT_EXPIRED"
  );

  // Expired attempt review must NEVER expose correctOptionId or explanations
  const expiredReview = await quizService.getAttemptReview("user_1", att2.id);
  assert.equal(expiredReview.status, "EXPIRED");
  assert.equal(expiredReview.responses.length, 0);

  // Attempt limit (maxAttempts = 2) blocks 3rd attempt
  await assert.rejects(
    () => quizService.startAttempt("user_1", "quiz_1"),
    (err: unknown) =>
      err instanceof AppError && err.code === "MAX_ATTEMPTS_REACHED"
  );

  // History lists attempts for user_1 only
  const histU1 = await quizService.listUserAttempts("user_1", { page: 1, limit: 10 });
  const histU2 = await quizService.listUserAttempts("user_2", { page: 1, limit: 10 });
  assert.equal(histU1.items.length, 2);
  assert.equal(histU2.items.length, 0);
});

// ============================================================================
// 3. Practice Engine, Evaluation Modes, Retries, History & Admin RBAC Tests
// ============================================================================

test("Practice service evaluates normalized answers, handles manual review, enforces maxAttempts, and RBAC protects publishing", async () => {
  const env = createAssessmentInMemoryEnv();
  const practiceService = createPracticeService({ repo: env.practiceRepo, nowProvider: env.getNow });
  const quizService = createQuizService({ repo: env.quizRepo, nowProvider: env.getNow });

  // Wrong answer keeps solution hidden
  const wrong = await practiceService.submitAnswer({
    userId: "user_1",
    idOrSlug: "prac-sql-1",
    answer: "SELECT * FROM orders",
    usedHint: false,
  });
  assert.equal(wrong.isCorrect, false);
  assert.equal(wrong.attemptNumber, 1);
  assert.equal(wrong.solutionCode, undefined);

  // Normalized correct SQL answer succeeds & reveals solution
  const right = await practiceService.submitAnswer({
    userId: "user_1",
    idOrSlug: "prac-sql-1",
    answer: '  SELECT order_id, amount FROM orders WHERE status = "Completed" AND amount > 100; ',
    usedHint: true,
  });
  assert.equal(right.isCorrect, true);
  assert.equal(right.attemptNumber, 2);
  assert.equal(right.score, 100);
  assert.ok(right.solutionCode?.includes("SELECT order_id"));

  // One more retry hits maxAttempts = 3 limit on next try
  await practiceService.submitAnswer({
    userId: "user_1",
    idOrSlug: "prac-sql-1",
    answer: "SELECT order_id FROM orders",
    usedHint: false,
  });
  await assert.rejects(
    () =>
      practiceService.submitAnswer({
        userId: "user_1",
        idOrSlug: "prac-sql-1",
        answer: "SELECT order_id FROM orders",
        usedHint: false,
      }),
    (err: unknown) =>
      err instanceof AppError && err.code === "MAX_ATTEMPTS_REACHED"
  );

  // Manual review challenge stores PENDING_REVIEW without pretending auto-evaluation
  const manual = await practiceService.submitAnswer({
    userId: "user_1",
    idOrSlug: "prac-manual-1",
    answer: "Cohort churn spikes after month 2",
    usedHint: false,
  });
  assert.equal(manual.evaluationStatus, "PENDING_REVIEW");
  assert.equal(manual.isCorrect, false);
  assert.equal(manual.score, 0);

  // Cross-user submission isolation
  await assert.rejects(
    () => practiceService.getSubmissionById("user_2", manual.id),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  // Content Editor can create DRAFT practice challenge, blocked from direct publishing
  const parsedPractice = CreateAdminPracticeSchema.parse({
    slug: "prac-new-excel",
    track: "EXCEL",
    level: "Beginner",
    title: "New Excel Sum",
    scenario: "Sum column B values cleanly.",
    prompt: "Write SUM formula.",
    acceptedAnswers: ["=sum(b2:b10)"],
    placeholder: "=SUM(...)",
    hint: "Use SUM",
    solutionCode: "=SUM(B2:B10)",
    explanation: "Sums B2 through B10.",
  });

  await assert.rejects(
    () =>
      practiceService.createAdminChallenge({
        actorUserId: "editor_1",
        actorRole: "CONTENT_EDITOR",
        data: { ...parsedPractice, status: "PUBLISHED" as ContentStatus },
      }),
    (err: unknown) => err instanceof AppError && err.code === "PUBLISH_FORBIDDEN"
  );

  const draftPrac = await practiceService.createAdminChallenge({
    actorUserId: "editor_1",
    actorRole: "CONTENT_EDITOR",
    data: parsedPractice,
  });
  assert.equal(draftPrac.status, "DRAFT");

  // Learner cannot publish quiz or challenge
  await assert.rejects(
    () =>
      quizService.publishQuiz({
        id: "quiz_draft",
        actorUserId: "user_1",
        actorRole: "LEARNER",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  // Admin publishes challenge -> visible publicly
  const pubPrac = await practiceService.publishChallenge({
    id: draftPrac.id,
    actorUserId: "admin_1",
    actorRole: "ADMIN",
  });
  assert.equal(pubPrac.status, "PUBLISHED");
});
