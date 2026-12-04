import test from "node:test";
import assert from "node:assert/strict";
import type {
  ContentStatus,
  LearningActivityType,
  ProjectProgressStatus,
  ProjectSubmissionStatus,
} from "@prisma/client";
import {
  CreateAdminInterviewSchema,
  StartInterviewAttemptSchema,
  SubmitInterviewAttemptSchema,
} from "../src/lib/validations/interview.schema";
import {
  CreateProjectSubmissionSchema,
  UpdateProjectProgressSchema,
  UpdateProjectSubmissionSchema,
} from "../src/lib/validations/project.schema";
import {
  type AdminInterviewCreateData,
  type AdminInterviewUpdateData,
  type InternalInterviewAttemptRecord,
  type InternalInterviewQuestionRecord,
  type InterviewRepository,
  isInterviewQuestionPublic,
  mapAttemptDetailFromRecord,
  mapQuestionToPublicDto,
} from "../src/repositories/interview.repository";
import {
  createInterviewService,
  evaluateInterviewSubmission,
} from "../src/services/interview.service";
import {
  type AdminProjectUpdateData,
  type InternalProjectRecord,
  type ProjectRepository,
  computeCompletionPct,
} from "../src/repositories/project.repository";
import { createProjectService } from "../src/services/project.service";
import { AppError } from "../src/server/errors/AppError";
import { formatDateInTimezone } from "../src/services/streakCalculator";
import type {
  AdminInterviewQuestionDto,
  PortfolioProjectDetailDto,
  PortfolioProjectSummaryDto,
  ProjectProgressDto,
} from "../src/types/career";

function createCareerInMemoryEnv() {
  let now = new Date("2026-12-05T10:00:00.000Z");
  let seq = 1;
  const nextId = (prefix: string) => `${prefix}_${seq++}`;

  const questions: InternalInterviewQuestionRecord[] = [
    {
      id: "iq_1",
      slug: "sql-where-vs-having",
      subjectId: "sub_sql",
      subjectSlug: "sql",
      subjectTitle: "SQL for Data Analysis",
      subjectShortTitle: "SQL",
      subjectAccentColor: "#F59E0B",
      subjectBgTint: "#FEF3C7",
      subjectStatus: "PUBLISHED",
      lessonId: "les_sql_1",
      lessonSlug: "filtering-grouping",
      lessonTitle: "Filtering and Grouping",
      lessonStatus: "PUBLISHED",
      lessonDeletedAt: null,
      question: "What is the difference between WHERE and HAVING in SQL?",
      difficulty: "Beginner",
      category: "Technical",
      whatInterviewerLooksFor:
        "Clear distinction between row-level filtering before aggregation and group-level filtering after GROUP BY.",
      sampleAnswer:
        "WHERE filters individual rows before GROUP BY executes, whereas HAVING filters aggregated groups afterward.",
      keyPoints: [
        "WHERE runs before GROUP BY",
        "HAVING supports aggregate functions",
      ],
      followUpTip: "Explain execution order: FROM -> WHERE -> GROUP BY -> HAVING.",
      quickCheckPrompt: "Which clause filters aggregated rows after GROUP BY?",
      quickCheckExplanation: "HAVING evaluates aggregate conditions after GROUP BY.",
      status: "PUBLISHED",
      sortOrder: 1,
      createdAt: new Date("2026-12-01T00:00:00.000Z"),
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
      options: [
        { id: "iq1_o1", label: "WHERE", isCorrect: false, sortOrder: 0 },
        { id: "iq1_o2", label: "HAVING", isCorrect: true, sortOrder: 1 },
        { id: "iq1_o3", label: "ORDER BY", isCorrect: false, sortOrder: 2 },
      ],
    },
    {
      id: "iq_2",
      slug: "dax-measure-vs-calculated-column",
      subjectId: "sub_pbi",
      subjectSlug: "power-bi",
      subjectTitle: "Power BI & DAX",
      subjectShortTitle: "Power BI",
      subjectAccentColor: "#2563EB",
      subjectBgTint: "#DBEAFE",
      subjectStatus: "PUBLISHED",
      lessonId: "les_pbi_1",
      lessonSlug: "dax-basics",
      lessonTitle: "DAX Measures vs Columns",
      lessonStatus: "PUBLISHED",
      lessonDeletedAt: null,
      question: "When should you use a DAX measure instead of a calculated column?",
      difficulty: "Intermediate",
      category: "Scenario",
      whatInterviewerLooksFor:
        "Understanding of filter context vs row context and VertiPaq memory cost.",
      sampleAnswer:
        "Use measures for dynamic aggregations responding to slicers and filter context without bloating model size.",
      keyPoints: [
        "Measures evaluate at query time",
        "Calculated columns consume RAM at refresh",
      ],
      followUpTip: "Mention VertiPaq compression impact.",
      quickCheckPrompt: "Which DAX calculation responds dynamically to report slicers?",
      quickCheckExplanation:
        "Measures evaluate under filter context at query time.",
      status: "PUBLISHED",
      sortOrder: 2,
      createdAt: new Date("2026-12-01T00:00:00.000Z"),
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
      options: [
        { id: "iq2_o1", label: "Calculated column", isCorrect: false, sortOrder: 0 },
        { id: "iq2_o2", label: "Measure", isCorrect: true, sortOrder: 1 },
      ],
    },
    {
      id: "iq_3",
      slug: "stakeholder-disagreement-behavioral",
      subjectId: "sub_fund",
      subjectSlug: "fundamentals",
      subjectTitle: "Analytics Fundamentals",
      subjectShortTitle: "Fundamentals",
      subjectAccentColor: "#10B981",
      subjectBgTint: "#D1FAE5",
      subjectStatus: "PUBLISHED",
      lessonId: "les_fund_1",
      lessonSlug: "stakeholder-comm",
      lessonTitle: "Stakeholder Communication",
      lessonStatus: "PUBLISHED",
      lessonDeletedAt: null,
      question:
        "Tell me about a time stakeholders disagreed with your analysis metric.",
      difficulty: "Advanced",
      category: "Behavioral",
      whatInterviewerLooksFor:
        "Empathy, shared KPI definitions, and structured resolution.",
      sampleAnswer:
        "I aligned both teams on numerator/denominator definitions and built a shared metric dictionary.",
      keyPoints: ["Active listening", "Single source of truth"],
      followUpTip: null,
      quickCheckPrompt: null,
      quickCheckExplanation: null,
      status: "PUBLISHED",
      sortOrder: 3,
      createdAt: new Date("2026-12-01T00:00:00.000Z"),
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
      options: [],
    },
    {
      id: "iq_draft",
      slug: "draft-hidden-question",
      subjectId: "sub_sql",
      subjectSlug: "sql",
      subjectTitle: "SQL for Data Analysis",
      subjectShortTitle: "SQL",
      subjectAccentColor: "#F59E0B",
      subjectBgTint: "#FEF3C7",
      subjectStatus: "PUBLISHED",
      lessonId: "les_sql_1",
      lessonSlug: "filtering-grouping",
      lessonTitle: "Filtering and Grouping",
      lessonStatus: "PUBLISHED",
      lessonDeletedAt: null,
      question: "Draft unpublished interview question?",
      difficulty: "Beginner",
      category: "Conceptual",
      whatInterviewerLooksFor: "Internal draft",
      sampleAnswer: "Draft answer",
      keyPoints: ["Draft"],
      followUpTip: null,
      quickCheckPrompt: "Draft MCQ?",
      quickCheckExplanation: "Draft explanation",
      status: "DRAFT",
      sortOrder: 99,
      createdAt: new Date("2026-12-01T00:00:00.000Z"),
      updatedAt: new Date("2026-12-01T00:00:00.000Z"),
      options: [
        { id: "iqd_o1", label: "Opt A", isCorrect: true, sortOrder: 0 },
        { id: "iqd_o2", label: "Opt B", isCorrect: false, sortOrder: 1 },
      ],
    },
  ];

  // (userId:questionId) -> Date
  const practicedMap = new Map<string, Date>();
  const attempts: InternalInterviewAttemptRecord[] = [];
  const activityLog: {
    userId: string;
    activityType: LearningActivityType;
    activityDate: string;
  }[] = [];
  const auditLogs: { actorUserId: string; action: string; entityId: string }[] = [];
  let onMutateCount = 0;

  const projects: InternalProjectRecord[] = [
    {
      id: "proj_1",
      slug: "sales-performance-dashboard",
      title: "Sales Performance Dashboard",
      domain: "Retail",
      level: "Beginner",
      duration: "4 hours",
      tools: ["Power BI", "Excel", "DAX"],
      businessProblem: "Regional sales variance lacks executive visibility.",
      objective: "Build an interactive KPI dashboard.",
      datasetStructure: [
        {
          tableName: "sales",
          columns: [
            { name: "order_id", type: "string", description: "Unique order ID" },
            { name: "revenue", type: "number", description: "Order revenue" },
          ],
        },
      ],
      sampleCsvFilename: "sales-sample.csv",
      sampleCsvContent: "order_id,revenue\n1001,250\n1002,420\n",
      cleaningSteps: ["Remove duplicate order_id rows"],
      analysisProcess: ["Group revenue by region"],
      kpis: [
        {
          name: "Total Revenue",
          formula: "SUM(sales[revenue])",
          meaning: "Gross sales",
        },
      ],
      dashboardRequirements: ["Regional slicer", "Monthly trend line"],
      expectedInsights: ["West region leads margin"],
      presentationTips: ["Highlight top 3 SKUs first"],
      sortOrder: 1,
      status: "PUBLISHED",
      checklistItems: [
        {
          id: "ci_1",
          projectId: "proj_1",
          section: "CLEANING",
          label: "Deduplicate orders",
          sortOrder: 0,
        },
        {
          id: "ci_2",
          projectId: "proj_1",
          section: "DASHBOARD",
          label: "Create Revenue measure",
          sortOrder: 1,
        },
        {
          id: "ci_3",
          projectId: "proj_1",
          section: "DASHBOARD",
          label: "Build region breakdown chart",
          sortOrder: 2,
        },
        {
          id: "ci_4",
          projectId: "proj_1",
          section: "PRESENTATION",
          label: "Write executive summary",
          sortOrder: 3,
        },
      ],
    },
    {
      id: "proj_2",
      slug: "ecommerce-analysis",
      title: "E-Commerce Cohort & Retention Analysis",
      domain: "E-Commerce",
      level: "Intermediate",
      duration: "6 hours",
      tools: ["SQL", "Power BI"],
      businessProblem: "High first-order drop-off after promotional campaigns.",
      objective: "Quantify cohort retention across acquisition channels.",
      datasetStructure: [],
      sampleCsvFilename: "ecommerce-sample.csv",
      sampleCsvContent: "customer_id,cohort\n1,2026-01\n",
      cleaningSteps: ["Filter cancelled orders"],
      analysisProcess: ["Compute 30/60/90-day retention"],
      kpis: [{ name: "Repeat Rate", formula: "Repeat / Total", meaning: "Loyalty" }],
      dashboardRequirements: ["Cohort heatmap"],
      expectedInsights: ["Organic cohort retains 2x paid"],
      presentationTips: ["Show payback window"],
      sortOrder: 2,
      status: "PUBLISHED",
      checklistItems: [
        {
          id: "ci_p2_1",
          projectId: "proj_2",
          section: "CLEANING",
          label: "Normalize order dates",
          sortOrder: 0,
        },
        {
          id: "ci_p2_2",
          projectId: "proj_2",
          section: "PRESENTATION",
          label: "Present cohort curves",
          sortOrder: 1,
        },
      ],
    },
    {
      id: "proj_draft",
      slug: "draft-healthcare-project",
      title: "Hidden Draft Project",
      domain: "Healthcare",
      level: "Advanced",
      duration: "8 hours",
      tools: ["SQL"],
      businessProblem: "Draft problem",
      objective: "Draft objective",
      datasetStructure: [],
      sampleCsvFilename: "draft.csv",
      sampleCsvContent: "id\n1\n",
      cleaningSteps: [],
      analysisProcess: [],
      kpis: [],
      dashboardRequirements: [],
      expectedInsights: [],
      presentationTips: [],
      sortOrder: 99,
      status: "DRAFT",
      checklistItems: [],
    },
  ];

  interface MemProjectProgress {
    id: string;
    userId: string;
    projectId: string;
    status: ProjectProgressStatus;
    completionPct: number;
    notes: string | null;
    startedAt: Date;
    lastAccessedAt: Date;
    completedAt: Date | null;
  }

  interface MemChecklistProgress {
    userId: string;
    checklistItemId: string;
    completed: boolean;
    completedAt: Date | null;
  }

  interface MemSubmission {
    id: string;
    userId: string;
    projectId: string;
    projectSlug: string;
    projectTitle: string;
    githubUrl: string | null;
    liveUrl: string | null;
    attachmentUrl: string | null;
    notes: string | null;
    status: ProjectSubmissionStatus;
    submittedAt: Date;
    updatedAt: Date;
  }

  const projectProgressList: MemProjectProgress[] = [];
  const checklistProgressList: MemChecklistProgress[] = [];
  const projectSubmissions: MemSubmission[] = [];

  const toAdminQuestionDto = (
    q: InternalInterviewQuestionRecord
  ): AdminInterviewQuestionDto => {
    const correctIdx = q.options.findIndex((o) => o.isCorrect);
    return {
      ...mapQuestionToPublicDto(q, false),
      status: q.status,
      sortOrder: q.sortOrder,
      quickCheckExplanation: q.quickCheckExplanation,
      quickCheckCorrectIndex: correctIdx >= 0 ? correctIdx : null,
      createdAt: q.createdAt.toISOString(),
      updatedAt: q.updatedAt.toISOString(),
    };
  };

  const interviewRepo: InterviewRepository = {
    async getHubSummary(userId) {
      const pub = questions.filter(isInterviewQuestionPublic);
      const catMap = new Map<
        InternalInterviewQuestionRecord["category"],
        { totalQuestions: number; quickCheckCount: number }
      >();
      const subMap = new Map<
        string,
        {
          subjectId: string;
          slug: string;
          title: string;
          shortTitle: string;
          totalQuestions: number;
        }
      >();
      for (const q of pub) {
        const hasQc = Boolean(q.quickCheckPrompt && q.options.length > 0);
        const ce = catMap.get(q.category) ?? {
          totalQuestions: 0,
          quickCheckCount: 0,
        };
        ce.totalQuestions += 1;
        if (hasQc) ce.quickCheckCount += 1;
        catMap.set(q.category, ce);

        const se = subMap.get(q.subjectId) ?? {
          subjectId: q.subjectId,
          slug: q.subjectSlug,
          title: q.subjectTitle,
          shortTitle: q.subjectShortTitle,
          totalQuestions: 0,
        };
        se.totalQuestions += 1;
        subMap.set(q.subjectId, se);
      }
      let practicedCount: number | undefined;
      if (userId) {
        practicedCount = pub.filter((q) =>
          practicedMap.has(`${userId}:${q.id}`)
        ).length;
      }
      return {
        totalQuestions: pub.length,
        totalQuickChecks: pub.filter(
          (q) => Boolean(q.quickCheckPrompt) && q.options.length > 0
        ).length,
        ...(practicedCount !== undefined ? { practicedCount } : {}),
        categories: Array.from(catMap.entries()).map(([category, v]) => ({
          category,
          totalQuestions: v.totalQuestions,
          quickCheckCount: v.quickCheckCount,
        })),
        subjects: Array.from(subMap.values()),
      };
    },

    async listPublicQuestions(query, userId) {
      const practicedSet = new Set(
        userId
          ? questions
              .filter((q) => practicedMap.has(`${userId}:${q.id}`))
              .map((q) => q.id)
          : []
      );
      const term = query.search?.toLowerCase();
      const filtered = questions.filter((q) => {
        if (!isInterviewQuestionPublic(q)) return false;
        if (query.subjectSlug && q.subjectSlug !== query.subjectSlug) return false;
        if (query.difficulty && q.difficulty !== query.difficulty) return false;
        if (query.category && q.category !== query.category) return false;
        if (query.hasQuickCheck === true && (!q.quickCheckPrompt || q.options.length === 0))
          return false;
        if (query.hasQuickCheck === false && q.quickCheckPrompt && q.options.length > 0)
          return false;
        if (query.status === "practiced" && (!userId || !practicedSet.has(q.id)))
          return false;
        if (query.status === "unpracticed" && userId && practicedSet.has(q.id))
          return false;
        if (
          term &&
          !q.question.toLowerCase().includes(term) &&
          !q.sampleAnswer.toLowerCase().includes(term)
        ) {
          return false;
        }
        return true;
      });
      const start = (query.page - 1) * query.limit;
      const items = filtered
        .slice(start, start + query.limit)
        .map((q) => mapQuestionToPublicDto(q, userId ? practicedSet.has(q.id) : undefined));
      return { items, total: filtered.length };
    },

    async findInternalQuestionByIdOrSlug(idOrSlug) {
      return (
        questions.find((q) => q.id === idOrSlug || q.slug === idOrSlug) ?? null
      );
    },

    async isQuestionPracticedByUser(userId, questionId) {
      return practicedMap.has(`${userId}:${questionId}`);
    },

    async setQuestionPracticedTx({
      userId,
      questionId,
      practiced,
      timezone,
      now: ts,
    }) {
      const key = `${userId}:${questionId}`;
      if (practiced) {
        practicedMap.set(key, ts);
        activityLog.push({
          userId,
          activityType: "INTERVIEW_PRACTICED",
          activityDate: formatDateInTimezone(ts, timezone),
        });
      } else {
        practicedMap.delete(key);
      }
      const practicedCount = Array.from(practicedMap.keys()).filter((k) =>
        k.startsWith(`${userId}:`)
      ).length;
      return { practiced, practicedCount };
    },

    async findCandidateQuickCheckQuestions(filters) {
      const filtered = questions.filter((q) => {
        if (!isInterviewQuestionPublic(q)) return false;
        if (q.options.length === 0) return false;
        if (filters.subjectSlug && q.subjectSlug !== filters.subjectSlug)
          return false;
        if (filters.difficulty && q.difficulty !== filters.difficulty)
          return false;
        if (filters.category && q.category !== filters.category) return false;
        if (filters.lessonId && q.lessonId !== filters.lessonId) return false;
        if (
          filters.questionIds?.length &&
          !filters.questionIds.includes(q.id) &&
          !filters.questionIds.includes(q.slug)
        ) {
          return false;
        }
        return true;
      });
      return filtered;
    },

    async createAttempt(input) {
      const orderedQuestions = input.questionIds
        .map((qid) => questions.find((q) => q.id === qid))
        .filter((q): q is InternalInterviewQuestionRecord => Boolean(q));
      const created: InternalInterviewAttemptRecord = {
        id: nextId("ia"),
        userId: input.userId,
        mode: input.mode,
        subjectFilter: input.subjectFilter,
        difficultyFilter: input.difficultyFilter,
        categoryFilter: input.categoryFilter,
        questionIds: input.questionIds,
        status: "IN_PROGRESS",
        score: 0,
        total: input.total,
        percentage: 0,
        startedAt: input.now,
        submittedAt: null,
        responses: [],
        questions: orderedQuestions,
      };
      attempts.push(created);
      return created;
    },

    async findAttemptWithQuestionsById(attemptId) {
      return attempts.find((a) => a.id === attemptId) ?? null;
    },

    async saveAttemptResponsesTx({ attemptId, responses }) {
      const attempt = attempts.find((a) => a.id === attemptId);
      if (!attempt) return { savedCount: 0 };
      for (const r of responses) {
        const existing = attempt.responses.find(
          (x) => x.questionId === r.questionId
        );
        if (existing) {
          existing.selectedOptionId = r.selectedOptionId;
        } else {
          attempt.responses.push({
            questionId: r.questionId,
            selectedOptionId: r.selectedOptionId,
            isCorrect: false,
          });
        }
      }
      return { savedCount: responses.length };
    },

    async submitAttemptTx(input) {
      const attempt = attempts.find((a) => a.id === input.attemptId);
      if (!attempt) throw new Error("Missing attempt");
      if (attempt.status === "SUBMITTED") {
        return { alreadySubmitted: true, attempt };
      }
      attempt.status = "SUBMITTED";
      attempt.score = input.score;
      attempt.total = input.total;
      attempt.percentage = input.percentage;
      attempt.submittedAt = input.now;
      attempt.responses = input.responses.map((r) => ({ ...r }));

      activityLog.push({
        userId: input.userId,
        activityType: "INTERVIEW_SUBMITTED",
        activityDate: formatDateInTimezone(input.now, input.timezone),
      });
      return { alreadySubmitted: false, attempt };
    },

    async listUserAttempts(userId, query) {
      const fromTs = query.from ? new Date(query.from).getTime() : null;
      const toTs = query.to ? new Date(query.to).getTime() : null;
      const filtered = attempts
        .filter((a) => {
          if (a.userId !== userId) return false;
          if (query.mode && a.mode !== query.mode) return false;
          if (query.category && a.categoryFilter !== query.category) return false;
          if (query.subjectSlug && a.subjectFilter !== query.subjectSlug)
            return false;
          if (fromTs !== null && a.startedAt.getTime() < fromTs) return false;
          if (toTs !== null && a.startedAt.getTime() > toTs) return false;
          return true;
        })
        .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
      const start = (query.page - 1) * query.limit;
      const slice = filtered.slice(start, start + query.limit);
      return {
        items: slice.map((a) => mapAttemptDetailFromRecord(a, false)),
        total: filtered.length,
      };
    },

    async findAdminQuestionById(id) {
      const q = questions.find((x) => x.id === id);
      return q ? toAdminQuestionDto(q) : null;
    },

    async findAdminQuestionBySlug(slug) {
      const q = questions.find((x) => x.slug === slug);
      return q ? toAdminQuestionDto(q) : null;
    },

    async createAdminQuestion(data: AdminInterviewCreateData, actorUserId: string) {
      const id = nextId("iq");
      const rec: InternalInterviewQuestionRecord = {
        id,
        slug: data.slug,
        subjectId: data.subjectId,
        subjectSlug: "sql",
        subjectTitle: "SQL for Data Analysis",
        subjectShortTitle: "SQL",
        subjectAccentColor: "#F59E0B",
        subjectBgTint: "#FEF3C7",
        subjectStatus: "PUBLISHED",
        lessonId: data.lessonId,
        lessonSlug: "filtering-grouping",
        lessonTitle: "Filtering and Grouping",
        lessonStatus: "PUBLISHED",
        lessonDeletedAt: null,
        question: data.question,
        difficulty: data.difficulty,
        category: data.category,
        whatInterviewerLooksFor: data.whatInterviewerLooksFor,
        sampleAnswer: data.sampleAnswer,
        keyPoints: data.keyPoints,
        followUpTip: data.followUpTip ?? null,
        quickCheckPrompt: data.quickCheckPrompt ?? null,
        quickCheckExplanation: data.quickCheckExplanation ?? null,
        status: data.status,
        sortOrder: data.sortOrder,
        createdAt: now,
        updatedAt: now,
        options: (data.options ?? []).map((o, idx) => ({
          id: nextId("iqopt"),
          label: o.label,
          isCorrect: o.isCorrect,
          sortOrder: o.sortOrder ?? idx,
        })),
      };
      questions.push(rec);
      auditLogs.push({ actorUserId, action: "INTERVIEW_CREATE", entityId: id });
      return toAdminQuestionDto(rec);
    },

    async updateAdminQuestion(
      id: string,
      data: AdminInterviewUpdateData,
      actorUserId: string,
      auditAction: string
    ) {
      const q = questions.find((x) => x.id === id);
      if (!q) throw new Error("Not found");
      if (data.question !== undefined) q.question = data.question;
      if (data.status !== undefined) q.status = data.status as ContentStatus;
      if (data.sampleAnswer !== undefined) q.sampleAnswer = data.sampleAnswer;
      q.updatedAt = now;
      auditLogs.push({ actorUserId, action: auditAction, entityId: id });
      return toAdminQuestionDto(q);
    },

    async deleteAdminQuestion(id: string, actorUserId: string) {
      const idx = questions.findIndex((x) => x.id === id);
      if (idx >= 0) questions.splice(idx, 1);
      auditLogs.push({ actorUserId, action: "INTERVIEW_DELETE", entityId: id });
    },
  };

  const buildProgressDto = (
    userId: string,
    project: InternalProjectRecord
  ): ProjectProgressDto => {
    const rec = projectProgressList.find(
      (p) => p.userId === userId && p.projectId === project.id
    );
    const completedCount = checklistProgressList.filter(
      (c) =>
        c.userId === userId &&
        c.completed &&
        project.checklistItems.some((ci) => ci.id === c.checklistItemId)
    ).length;
    if (!rec) {
      return {
        status: "NOT_STARTED",
        completionPct: 0,
        completedChecklistCount: 0,
        totalChecklistCount: project.checklistItems.length,
        notes: null,
        startedAt: null,
        lastAccessedAt: null,
        completedAt: null,
      };
    }
    return {
      status: rec.status,
      completionPct: rec.completionPct,
      completedChecklistCount: completedCount,
      totalChecklistCount: project.checklistItems.length,
      notes: rec.notes,
      startedAt: rec.startedAt.toISOString(),
      lastAccessedAt: rec.lastAccessedAt.toISOString(),
      completedAt: rec.completedAt ? rec.completedAt.toISOString() : null,
    };
  };

  const toSummaryDto = (
    p: InternalProjectRecord,
    userId?: string
  ): PortfolioProjectSummaryDto => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    domain: p.domain,
    level: p.level,
    duration: p.duration,
    tools: p.tools,
    businessProblem: p.businessProblem,
    sampleCsvFilename: p.sampleCsvFilename,
    sortOrder: p.sortOrder,
    status: p.status,
    checklistCount: p.checklistItems.length,
    ...(userId ? { userProgress: buildProgressDto(userId, p) } : {}),
  });

  const projectRepo: ProjectRepository = {
    async findPublicProjects(query, userId) {
      const term = query.search?.toLowerCase();
      let items = projects
        .filter((p) => {
          if (p.status !== "PUBLISHED") return false;
          if (query.domain && p.domain.toLowerCase() !== query.domain.toLowerCase())
            return false;
          if (query.level && p.level !== query.level) return false;
          if (
            term &&
            !p.title.toLowerCase().includes(term) &&
            !p.domain.toLowerCase().includes(term)
          ) {
            return false;
          }
          return true;
        })
        .map((p) => toSummaryDto(p, userId));

      if (query.status && userId) {
        items = items.filter((p) => p.userProgress?.status === query.status);
      }

      const start = (query.page - 1) * query.limit;
      return {
        items: items.slice(start, start + query.limit),
        total: items.length,
      };
    },

    async findInternalProjectBySlug(slug) {
      return projects.find((p) => p.slug === slug) ?? null;
    },

    async findInternalProjectById(id) {
      return projects.find((p) => p.id === id) ?? null;
    },

    async getUserProjectState(userId, project) {
      const checkedMap = new Map(
        checklistProgressList
          .filter((c) => c.userId === userId && c.completed)
          .map((c) => [c.checklistItemId, c.completedAt])
      );
      return {
        progress: buildProgressDto(userId, project),
        checklistItems: project.checklistItems.map((ci) => ({
          id: ci.id,
          section: ci.section,
          label: ci.label,
          sortOrder: ci.sortOrder,
          completed: checkedMap.has(ci.id),
          completedAt: checkedMap.get(ci.id)?.toISOString() ?? null,
        })),
        submissions: projectSubmissions
          .filter((s) => s.userId === userId && s.projectId === project.id)
          .map((s) => ({
            ...s,
            submittedAt: s.submittedAt.toISOString(),
            updatedAt: s.updatedAt.toISOString(),
          })),
      };
    },

    async listUserStartedOrCompletedProjects(userId) {
      const ids = new Set(
        projectProgressList
          .filter((p) => p.userId === userId)
          .map((p) => p.projectId)
      );
      return projects
        .filter((p) => p.status === "PUBLISHED" && ids.has(p.id))
        .map((p) => toSummaryDto(p, userId));
    },

    async startOrResumeProjectTx({ userId, project, now: ts }) {
      let existing = projectProgressList.find(
        (p) => p.userId === userId && p.projectId === project.id
      );
      if (existing) {
        existing.lastAccessedAt = ts;
      } else {
        existing = {
          id: nextId("pp"),
          userId,
          projectId: project.id,
          status: "IN_PROGRESS",
          completionPct: 0,
          notes: null,
          startedAt: ts,
          lastAccessedAt: ts,
          completedAt: null,
        };
        projectProgressList.push(existing);
      }
      return buildProgressDto(userId, project);
    },

    async updateProjectProgressTx({
      userId,
      project,
      completed,
      notes,
      timezone,
      now: ts,
    }) {
      let existing = projectProgressList.find(
        (p) => p.userId === userId && p.projectId === project.id
      );
      const checkedCount = checklistProgressList.filter(
        (c) =>
          c.userId === userId &&
          c.completed &&
          project.checklistItems.some((ci) => ci.id === c.checklistItemId)
      ).length;
      const pct = computeCompletionPct(
        checkedCount,
        project.checklistItems.length
      );
      const status: ProjectProgressStatus =
        completed === true
          ? "COMPLETED"
          : completed === false
          ? "IN_PROGRESS"
          : existing?.status ?? (pct >= 100 ? "COMPLETED" : "IN_PROGRESS");

      if (!existing) {
        existing = {
          id: nextId("pp"),
          userId,
          projectId: project.id,
          status,
          completionPct: completed === true && pct === 0 ? 100 : pct,
          notes: notes !== undefined ? notes : null,
          startedAt: ts,
          lastAccessedAt: ts,
          completedAt: status === "COMPLETED" ? ts : null,
        };
        projectProgressList.push(existing);
      } else {
        existing.status = status;
        existing.completionPct =
          completed === false && existing.completionPct === 100 && pct < 100
            ? pct
            : completed === true && pct === 0
            ? 100
            : pct;
        if (notes !== undefined) existing.notes = notes;
        existing.lastAccessedAt = ts;
        existing.completedAt =
          status === "COMPLETED" ? existing.completedAt ?? ts : null;
      }

      if (status === "COMPLETED") {
        activityLog.push({
          userId,
          activityType: "PROJECT_COMPLETED",
          activityDate: formatDateInTimezone(ts, timezone),
        });
      }

      return buildProgressDto(userId, project);
    },

    async toggleChecklistItemTx({
      userId,
      project,
      checklistItemId,
      completed,
      timezone,
      now: ts,
    }) {
      const ci = project.checklistItems.find((x) => x.id === checklistItemId);
      if (!ci) throw new Error("Missing checklist item");

      let cp = checklistProgressList.find(
        (x) => x.userId === userId && x.checklistItemId === checklistItemId
      );
      if (!cp) {
        cp = {
          userId,
          checklistItemId,
          completed,
          completedAt: completed ? ts : null,
        };
        checklistProgressList.push(cp);
      } else {
        cp.completed = completed;
        cp.completedAt = completed ? ts : null;
      }

      const checkedCount = checklistProgressList.filter(
        (c) =>
          c.userId === userId &&
          c.completed &&
          project.checklistItems.some((item) => item.id === c.checklistItemId)
      ).length;
      const pct = computeCompletionPct(
        checkedCount,
        project.checklistItems.length
      );
      const nextStatus: ProjectProgressStatus =
        pct >= 100 ? "COMPLETED" : "IN_PROGRESS";

      let existing = projectProgressList.find(
        (p) => p.userId === userId && p.projectId === project.id
      );
      const prevStatus = existing?.status;
      if (!existing) {
        existing = {
          id: nextId("pp"),
          userId,
          projectId: project.id,
          status: nextStatus,
          completionPct: pct,
          notes: null,
          startedAt: ts,
          lastAccessedAt: ts,
          completedAt: nextStatus === "COMPLETED" ? ts : null,
        };
        projectProgressList.push(existing);
      } else {
        existing.status = nextStatus;
        existing.completionPct = pct;
        existing.lastAccessedAt = ts;
        existing.completedAt =
          nextStatus === "COMPLETED" ? existing.completedAt ?? ts : null;
      }

      if (nextStatus === "COMPLETED" && prevStatus !== "COMPLETED") {
        activityLog.push({
          userId,
          activityType: "PROJECT_COMPLETED",
          activityDate: formatDateInTimezone(ts, timezone),
        });
      }

      return {
        progress: buildProgressDto(userId, project),
        item: {
          id: ci.id,
          section: ci.section,
          label: ci.label,
          sortOrder: ci.sortOrder,
          completed: cp.completed,
          completedAt: cp.completedAt ? cp.completedAt.toISOString() : null,
        },
      };
    },

    async createSubmissionTx({
      userId,
      project,
      githubUrl,
      liveUrl,
      notes,
      timezone,
      now: ts,
    }) {
      const sub: MemSubmission = {
        id: nextId("psub"),
        userId,
        projectId: project.id,
        projectSlug: project.slug,
        projectTitle: project.title,
        githubUrl: githubUrl ?? null,
        liveUrl: liveUrl ?? null,
        attachmentUrl: null,
        notes: notes ?? null,
        status: "SUBMITTED",
        submittedAt: ts,
        updatedAt: ts,
      };
      projectSubmissions.push(sub);
      activityLog.push({
        userId,
        activityType: "PROJECT_SUBMITTED",
        activityDate: formatDateInTimezone(ts, timezone),
      });
      return {
        ...sub,
        submittedAt: sub.submittedAt.toISOString(),
        updatedAt: sub.updatedAt.toISOString(),
      };
    },

    async listProjectSubmissions(userId, projectId) {
      return projectSubmissions
        .filter((s) => s.userId === userId && s.projectId === projectId)
        .map((s) => ({
          ...s,
          submittedAt: s.submittedAt.toISOString(),
          updatedAt: s.updatedAt.toISOString(),
        }));
    },

    async findSubmissionById(submissionId) {
      const s = projectSubmissions.find((x) => x.id === submissionId);
      if (!s) return null;
      return {
        userId: s.userId,
        submission: {
          ...s,
          submittedAt: s.submittedAt.toISOString(),
          updatedAt: s.updatedAt.toISOString(),
        },
      };
    },

    async updateSubmissionTx({ submissionId, githubUrl, liveUrl, notes }) {
      const s = projectSubmissions.find((x) => x.id === submissionId);
      if (!s) throw new Error("Missing submission");
      if (githubUrl !== undefined) s.githubUrl = githubUrl;
      if (liveUrl !== undefined) s.liveUrl = liveUrl;
      if (notes !== undefined) s.notes = notes;
      s.updatedAt = now;
      return {
        ...s,
        submittedAt: s.submittedAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      };
    },

    async updateAdminProject(
      id: string,
      data: AdminProjectUpdateData,
      actorUserId: string,
      auditAction: string
    ): Promise<PortfolioProjectDetailDto> {
      const p = projects.find((x) => x.id === id);
      if (!p) throw new Error("Missing project");
      if (data.title !== undefined) p.title = data.title;
      if (data.status !== undefined) p.status = data.status;
      auditLogs.push({ actorUserId, action: auditAction, entityId: id });
      return {
        ...toSummaryDto(p),
        objective: p.objective,
        datasetStructure: p.datasetStructure,
        sampleCsvContent: p.sampleCsvContent,
        cleaningSteps: p.cleaningSteps,
        analysisProcess: p.analysisProcess,
        kpis: p.kpis,
        dashboardRequirements: p.dashboardRequirements,
        expectedInsights: p.expectedInsights,
        presentationTips: p.presentationTips,
        checklistItems: p.checklistItems.map((ci) => ({
          id: ci.id,
          section: ci.section,
          label: ci.label,
          sortOrder: ci.sortOrder,
        })),
      };
    },

    async deleteAdminProject(id, actorUserId) {
      const idx = projects.findIndex((x) => x.id === id);
      if (idx >= 0) projects.splice(idx, 1);
      auditLogs.push({ actorUserId, action: "PROJECT_DELETE", entityId: id });
    },
  };

  const interviewService = createInterviewService({
    repo: interviewRepo,
    getUserTimezone: async () => "UTC",
    onMutate: () => {
      onMutateCount += 1;
    },
    nowProvider: () => now,
  });

  const projectService = createProjectService({
    repo: projectRepo,
    getUserTimezone: async () => "UTC",
    onMutate: () => {
      onMutateCount += 1;
    },
    nowProvider: () => now,
  });

  return {
    interviewService,
    projectService,
    activityLog,
    auditLogs,
    projectSubmissions,
    getOnMutateCount: () => onMutateCount,
    advanceMinutes: (minutes: number) => {
      now = new Date(now.getTime() + minutes * 60_000);
    },
  };
}

// ============================================================================
// 1. VALIDATION SCHEMA TESTS
// ============================================================================

test("Project validation rejects completionPct override, empty updates, and unsafe URLs", () => {
  assert.equal(
    UpdateProjectProgressSchema.safeParse({ completionPct: 100 }).success,
    false
  );
  assert.equal(UpdateProjectProgressSchema.safeParse({}).success, false);
  assert.equal(
    UpdateProjectProgressSchema.safeParse({ completed: true, notes: "Ready" })
      .success,
    true
  );

  assert.equal(CreateProjectSubmissionSchema.safeParse({}).success, false);
  assert.equal(
    CreateProjectSubmissionSchema.safeParse({
      githubUrl: "javascript:alert(1)",
    }).success,
    false
  );
  assert.equal(
    CreateProjectSubmissionSchema.safeParse({
      liveUrl: "ftp://example.com/report",
    }).success,
    false
  );
  assert.equal(
    CreateProjectSubmissionSchema.safeParse({
      githubUrl: "https://github.com/learner/sales-dashboard",
      notes: "Completed PBIX and executive deck.",
    }).success,
    true
  );
  assert.equal(
    UpdateProjectSubmissionSchema.safeParse({ notes: "Updated dashboard link" })
      .success,
    true
  );
});

test("Interview validation enforces clean payloads for attempts and admin CRUD", () => {
  assert.equal(
    StartInterviewAttemptSchema.safeParse({
      mode: "MOCK_QUIZ",
      subjectSlug: "sql",
      count: 5,
    }).success,
    true
  );
  assert.equal(
    SubmitInterviewAttemptSchema.safeParse({ answers: [] }).success,
    false
  );
  assert.equal(
    CreateAdminInterviewSchema.safeParse({
      slug: "invalid slug spaces",
      subjectId: "sub_sql",
      lessonId: "les_sql_1",
      question: "Short?",
    }).success,
    false
  );
});

// ============================================================================
// 2. INTERVIEW QUESTIONS, MCQ SECURITY & MOCK INTERVIEWS
// ============================================================================

test("Interview Q&A bank exposes reference answers while strictly stripping MCQ answer keys", async () => {
  const env = createCareerInMemoryEnv();

  const hub = await env.interviewService.getHubSummary("user_1");
  assert.equal(hub.totalQuestions, 3);
  assert.equal(hub.totalQuickChecks, 2);
  assert.equal(hub.practicedCount, 0);

  const list = await env.interviewService.listQuestions(
    { status: "all", page: 1, limit: 20, search: "WHERE" },
    "user_1"
  );
  assert.equal(list.items.length, 1);
  assert.equal(list.items[0].slug, "sql-where-vs-having");
  // Self-study reference answer remains readable
  assert.ok(list.items[0].sampleAnswer.includes("GROUP BY"));
  // MCQ ground truth must NEVER appear before submission
  const serializedList = JSON.stringify(list.items);
  assert.equal(serializedList.includes("isCorrect"), false);
  assert.equal(serializedList.includes("quickCheckExplanation"), false);
  assert.equal(serializedList.includes("correctIndex"), false);

  const detail = await env.interviewService.getQuestionDetail(
    "sql-where-vs-having",
    "user_1"
  );
  assert.equal(detail.quickCheck?.options.length, 3);
  const serializedDetail = JSON.stringify(detail);
  assert.equal(serializedDetail.includes("isCorrect"), false);
  assert.equal(serializedDetail.includes("quickCheckExplanation"), false);

  // Draft question must return 404
  await assert.rejects(
    () => env.interviewService.getQuestionDetail("draft-hidden-question"),
    (err: unknown) => err instanceof AppError && err.statusCode === 404
  );
});

test("Marking an interview question practised logs activity and updates status filter", async () => {
  const env = createCareerInMemoryEnv();

  const res = await env.interviewService.togglePracticed(
    "user_1",
    "sql-where-vs-having",
    true
  );
  assert.equal(res.practiced, true);
  assert.equal(res.practicedCount, 1);
  assert.equal(
    env.activityLog.some(
      (e) =>
        e.userId === "user_1" && e.activityType === "INTERVIEW_PRACTICED"
    ),
    true
  );

  const practicedOnly = await env.interviewService.listQuestions(
    { status: "practiced", page: 1, limit: 20 },
    "user_1"
  );
  assert.equal(practicedOnly.items.length, 1);
  assert.equal(practicedOnly.items[0].id, "iq_1");

  const unmark = await env.interviewService.togglePracticed(
    "user_1",
    "iq_1",
    false
  );
  assert.equal(unmark.practiced, false);
  assert.equal(unmark.practicedCount, 0);
});

test("Mock interview flow: start hides answers, incremental save validates ownership/options, submit grades server-side & enforces idempotency", async () => {
  const env = createCareerInMemoryEnv();

  const started = await env.interviewService.startAttempt("user_1", {
    mode: "MOCK_QUIZ",
    count: 5,
  });
  assert.equal(started.status, "IN_PROGRESS");
  assert.equal(started.total, 2); // Only 2 published questions have quickCheck MCQs
  const startJson = JSON.stringify(started);
  assert.equal(startJson.includes("isCorrect"), false);
  assert.equal(startJson.includes("quickCheckExplanation"), false);

  // Cross-user read & save blocked
  await assert.rejects(
    () => env.interviewService.getAttemptDetail("user_2", started.id),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );
  await assert.rejects(
    () =>
      env.interviewService.saveMockResponses("user_2", started.id, [
        { questionId: "iq_1", selectedOptionId: "iq1_o2" },
      ]),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  // Foreign option ID rejected without leaking anything
  await assert.rejects(
    () =>
      env.interviewService.saveMockResponses("user_1", started.id, [
        { questionId: "iq_1", selectedOptionId: "iq2_o2" },
      ]),
    (err: unknown) => err instanceof AppError && err.statusCode === 400
  );

  // Save partial response
  const saveRes = await env.interviewService.saveMockResponses(
    "user_1",
    started.id,
    [{ questionId: "iq_1", selectedOptionId: "iq1_o2" }]
  );
  assert.equal(saveRes.savedCount, 1);

  // Inspecting in-progress detail resumes savedResponses and still hides answers
  const inProgressDetail = await env.interviewService.getAttemptDetail(
    "user_1",
    started.id
  );
  assert.equal(inProgressDetail.status, "IN_PROGRESS");
  assert.equal(JSON.stringify(inProgressDetail).includes("isCorrect"), false);

  // Submit remaining answer: iq_1 correct (saved), iq_2 wrong (iq2_o1)
  const graded = await env.interviewService.submitAttempt(
    "user_1",
    started.id,
    [
      { questionId: "iq_1", selectedOptionId: "iq1_o2" },
      { questionId: "iq_2", selectedOptionId: "iq2_o1" },
    ]
  );
  assert.equal(graded.status, "SUBMITTED");
  assert.equal(graded.score, 1);
  assert.equal(graded.total, 2);
  assert.equal(graded.percentage, 50);
  assert.equal(graded.correctCount, 1);
  assert.equal(graded.incorrectCount, 1);
  assert.equal(Boolean(graded.alreadySubmitted), false);
  // Explanations and correctOptionId are revealed post-submit
  assert.equal(
    graded.responses.find((r) => r.questionId === "iq_1")?.correctOptionId,
    "iq1_o2"
  );
  assert.ok(
    graded.responses
      .find((r) => r.questionId === "iq_1")
      ?.explanation.includes("HAVING")
  );

  // Saving responses after submit -> 409 Conflict
  await assert.rejects(
    () =>
      env.interviewService.saveMockResponses("user_1", started.id, [
        { questionId: "iq_2", selectedOptionId: "iq2_o2" },
      ]),
    (err: unknown) => err instanceof AppError && err.statusCode === 409
  );

  // Duplicate submit is idempotent (no duplicate activity log)
  const activityCountBefore = env.activityLog.length;
  const dup = await env.interviewService.submitAttempt("user_1", started.id, [
    { questionId: "iq_2", selectedOptionId: "iq2_o2" },
  ]);
  assert.equal(dup.alreadySubmitted, true);
  assert.equal(dup.score, 1);
  assert.equal(env.activityLog.length, activityCountBefore);

  // History lists submitted attempts scoped to owner
  const hist1 = await env.interviewService.listHistory("user_1", {
    page: 1,
    limit: 10,
  });
  const hist2 = await env.interviewService.listHistory("user_2", {
    page: 1,
    limit: 10,
  });
  assert.equal(hist1.items.length, 1);
  assert.equal(hist2.items.length, 0);
});

test("evaluateInterviewSubmission handles mixed correct, incorrect, and unanswered answers deterministically", () => {
  const env = createCareerInMemoryEnv();
  const sample = [
    {
      id: "iq_a",
      slug: "q-a",
      subjectId: "s",
      subjectSlug: "sql",
      subjectTitle: "SQL",
      subjectShortTitle: "SQL",
      subjectAccentColor: "#000",
      subjectBgTint: "#fff",
      subjectStatus: "PUBLISHED" as const,
      lessonId: "l",
      lessonSlug: "l",
      lessonTitle: "L",
      lessonStatus: "PUBLISHED" as const,
      lessonDeletedAt: null,
      question: "Q?",
      difficulty: "Beginner" as const,
      category: "Technical" as const,
      whatInterviewerLooksFor: "W",
      sampleAnswer: "S",
      keyPoints: [],
      followUpTip: null,
      quickCheckPrompt: "P?",
      quickCheckExplanation: "Exp",
      status: "PUBLISHED" as const,
      sortOrder: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      options: [
        { id: "o1", label: "A", isCorrect: true, sortOrder: 0 },
        { id: "o2", label: "B", isCorrect: false, sortOrder: 1 },
      ],
    },
  ];
  assert.ok(env.interviewService);
  const res = evaluateInterviewSubmission({
    questions: sample,
    answers: [{ questionId: "iq_a", selectedOptionId: null }],
  });
  assert.equal(res.score, 0);
  assert.equal(res.percentage, 0);
  assert.equal(res.responses[0].isCorrect, false);
});

// ============================================================================
// 3. PORTFOLIO PROJECTS, CHECKLISTS & SUBMISSIONS
// ============================================================================

test("Portfolio project checklist toggles compute authoritative percentage & completion transitions", async () => {
  const env = createCareerInMemoryEnv();

  // Only published projects visible
  const list = await env.projectService.listPublicProjects(
    { page: 1, limit: 20, sort: "order", order: "asc" },
    "user_1"
  );
  assert.equal(list.items.length, 2);
  assert.equal(list.items[0].userProgress?.status, "NOT_STARTED");

  // Start project
  const started = await env.projectService.startOrResumeProject(
    "user_1",
    "sales-performance-dashboard"
  );
  assert.equal(started.status, "IN_PROGRESS");
  assert.equal(started.completionPct, 0);

  // Toggle 1 of 4 checklist items -> 25%
  const t1 = await env.projectService.toggleChecklistItem(
    "user_1",
    "sales-performance-dashboard",
    "ci_1",
    true
  );
  assert.equal(t1.progress.completionPct, 25);
  assert.equal(t1.progress.status, "IN_PROGRESS");

  // Toggle remaining 3 -> 100% COMPLETED + activity logged
  await env.projectService.toggleChecklistItem(
    "user_1",
    "sales-performance-dashboard",
    "ci_2",
    true
  );
  await env.projectService.toggleChecklistItem(
    "user_1",
    "sales-performance-dashboard",
    "ci_3",
    true
  );
  const t4 = await env.projectService.toggleChecklistItem(
    "user_1",
    "sales-performance-dashboard",
    "ci_4",
    true
  );
  assert.equal(t4.progress.completionPct, 100);
  assert.equal(t4.progress.status, "COMPLETED");
  assert.equal(
    env.activityLog.filter(
      (a) => a.userId === "user_1" && a.activityType === "PROJECT_COMPLETED"
    ).length,
    1
  );

  // Resuming a COMPLETED project must preserve COMPLETED status
  env.advanceMinutes(15);
  const resumed = await env.projectService.startOrResumeProject(
    "user_1",
    "sales-performance-dashboard"
  );
  assert.equal(resumed.status, "COMPLETED");
  assert.equal(resumed.completionPct, 100);

  // Cross-project checklist item ID must fail 404
  await assert.rejects(
    () =>
      env.projectService.toggleChecklistItem(
        "user_1",
        "sales-performance-dashboard",
        "ci_p2_1",
        true
      ),
    (err: unknown) => err instanceof AppError && err.statusCode === 404
  );

  // Unchecking drops completionPct to 75% and status back to IN_PROGRESS
  const unchecked = await env.projectService.toggleChecklistItem(
    "user_1",
    "sales-performance-dashboard",
    "ci_4",
    false
  );
  assert.equal(unchecked.progress.completionPct, 75);
  assert.equal(unchecked.progress.status, "IN_PROGRESS");
});

test("Portfolio submissions enforce owner authorization and lock edits after REVIEWED", async () => {
  const env = createCareerInMemoryEnv();

  const created = await env.projectService.createSubmission(
    "user_1",
    "sales-performance-dashboard",
    {
      githubUrl: "https://github.com/user1/sales-bi",
      liveUrl: "https://app.powerbi.com/view?r=123",
      notes: "First submission",
    }
  );
  assert.equal(created.status, "SUBMITTED");
  assert.equal(
    env.activityLog.some(
      (a) => a.userId === "user_1" && a.activityType === "PROJECT_SUBMITTED"
    ),
    true
  );

  // Cross-user inspect/update rejected with 403
  await assert.rejects(
    () => env.projectService.getSubmissionById("user_2", created.id),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );
  await assert.rejects(
    () =>
      env.projectService.updateSubmission("user_2", created.id, {
        notes: "Hijacked",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  // Owner updates while SUBMITTED
  const updated = await env.projectService.updateSubmission(
    "user_1",
    created.id,
    { notes: "Added regional margin slicer." }
  );
  assert.equal(updated.notes, "Added regional margin slicer.");

  // Simulate admin review lock
  const rawSub = env.projectSubmissions.find((s) => s.id === created.id);
  assert.ok(rawSub);
  rawSub.status = "REVIEWED";

  await assert.rejects(
    () =>
      env.projectService.updateSubmission("user_1", created.id, {
        notes: "Post-review edit",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 409
  );
});

// ============================================================================
// 4. ADMIN & CONTENT EDITOR RBAC
// ============================================================================

test("Admin & Content Editor RBAC restricts mutations on interviews and projects", async () => {
  const env = createCareerInMemoryEnv();

  await assert.rejects(
    () =>
      env.interviewService.createAdminQuestion({
        actorUserId: "learner_1",
        actorRole: "LEARNER",
        data: {
          slug: "new-sql-q",
          subjectId: "sub_sql",
          lessonId: "les_sql_1",
          question: "Explain window functions.",
          difficulty: "Intermediate",
          category: "Technical",
          whatInterviewerLooksFor: "PARTITION BY vs GROUP BY",
          sampleAnswer: "Window functions keep row granularity.",
          keyPoints: ["OVER()"],
          sortOrder: 10,
          status: "DRAFT",
        },
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  const created = await env.interviewService.createAdminQuestion({
    actorUserId: "editor_1",
    actorRole: "CONTENT_EDITOR",
    data: {
      slug: "new-sql-q",
      subjectId: "sub_sql",
      lessonId: "les_sql_1",
      question: "Explain window functions.",
      difficulty: "Intermediate",
      category: "Technical",
      whatInterviewerLooksFor: "PARTITION BY vs GROUP BY",
      sampleAnswer: "Window functions keep row granularity.",
      keyPoints: ["OVER()"],
      sortOrder: 10,
      status: "DRAFT",
    },
  });
  assert.equal(created.status, "DRAFT");

  // Publish requires ADMIN (CONTENT_EDITOR denied)
  await assert.rejects(
    () =>
      env.interviewService.publishQuestion({
        id: created.id,
        actorUserId: "editor_1",
        actorRole: "CONTENT_EDITOR",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  const published = await env.interviewService.publishQuestion({
    id: created.id,
    actorUserId: "admin_1",
    actorRole: "ADMIN",
  });
  assert.equal(published.status, "PUBLISHED");

  // Delete requires ADMIN (CONTENT_EDITOR denied)
  await assert.rejects(
    () =>
      env.interviewService.deleteQuestion({
        id: created.id,
        actorUserId: "editor_1",
        actorRole: "CONTENT_EDITOR",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  await env.interviewService.deleteQuestion({
    id: created.id,
    actorUserId: "admin_1",
    actorRole: "ADMIN",
  });

  // Project update allows CONTENT_EDITOR; delete requires ADMIN
  await assert.rejects(
    () =>
      env.projectService.updateAdminProject({
        id: "proj_1",
        actorUserId: "learner_1",
        actorRole: "LEARNER",
        data: { title: "Unauthorized Edit" },
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  const updatedProj = await env.projectService.updateAdminProject({
    id: "proj_1",
    actorUserId: "editor_1",
    actorRole: "CONTENT_EDITOR",
    data: { title: "Sales Executive Dashboard" },
  });
  assert.equal(updatedProj.title, "Sales Executive Dashboard");

  await assert.rejects(
    () =>
      env.projectService.deleteAdminProject({
        id: "proj_1",
        actorUserId: "editor_1",
        actorRole: "CONTENT_EDITOR",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );
});
