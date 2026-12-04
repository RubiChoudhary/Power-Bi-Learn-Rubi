import test from "node:test";
import assert from "node:assert/strict";
import type { DifficultyLevel, ResourceType } from "@prisma/client";
import {
  CreateSubjectSchema,
  HexColorSchema,
  SlugSchema,
  SubjectListQuerySchema,
  UpdateSubjectSchema,
} from "../src/lib/validations/subject.schema";
import {
  CreateLessonResourceSchema,
  CreateLessonSchema,
  LessonListQuerySchema,
  SafeResourceUrlSchema,
  UpdateLessonResourceSchema,
  UpdateLessonSchema,
  UpdateLessonSectionsSchema,
} from "../src/lib/validations/lesson.schema";
import {
  buildOrderedSectionsFromLesson,
  type LessonCreateData,
  type LessonQueryInput,
  type LessonRepository,
  type LessonResourceCreateData,
  type LessonResourceUpdateData,
  type LessonUpdateData,
} from "../src/repositories/lesson.repository";
import type {
  SubjectCreateData,
  SubjectQueryInput,
  SubjectRepository,
  SubjectUpdateData,
} from "../src/repositories/subject.repository";
import { createSubjectService } from "../src/services/subject.service";
import { createLessonService } from "../src/services/lesson.service";
import { createCurriculumService } from "../src/services/curriculum.service";
import { AppError } from "../src/server/errors/AppError";
import type {
  LessonDetailDto,
  LessonResourceDto,
  LessonSummaryDto,
  SubjectSummaryDto,
} from "../src/types/curriculum";

interface StoredSubject extends SubjectCreateData {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

interface StoredLesson extends LessonCreateData {
  id: string;
  sourceId: string | null;
  version: number;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface StoredResource extends LessonResourceCreateData {
  id: string;
  createdAt: Date;
}

function createInMemoryRepositories() {
  const subjects: StoredSubject[] = [];
  const lessons: StoredLesson[] = [];
  const resources: StoredResource[] = [];
  const auditLogs: { actorUserId: string; action: string; targetId: string }[] =
    [];

  let idSeq = 1;
  const nextId = (prefix: string) => `${prefix}_${idSeq++}`;

  const toSubjectDto = (s: StoredSubject, publicLessonCountOnly: boolean): SubjectSummaryDto => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    shortTitle: s.shortTitle,
    description: s.description,
    levelRange: s.levelRange,
    accentColor: s.accentColor,
    bgTint: s.bgTint,
    iconName: s.iconName,
    outcomes: [...s.outcomes],
    sortOrder: s.sortOrder,
    status: s.status,
    publishedAt: s.publishedAt ? s.publishedAt.toISOString() : null,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
    lessonCount: lessons.filter(
      (l) =>
        l.subjectId === s.id &&
        l.deletedAt === null &&
        (!publicLessonCountOnly || l.status === "PUBLISHED")
    ).length,
  });

  const toResourceDto = (r: StoredResource): LessonResourceDto => ({
    id: r.id,
    lessonId: r.lessonId,
    title: r.title,
    resourceType: r.resourceType,
    url: r.url,
    sortOrder: r.sortOrder,
    createdAt: r.createdAt.toISOString(),
  });

  const toLessonSummaryDto = (l: StoredLesson): LessonSummaryDto => {
    const subj = subjects.find((s) => s.id === l.subjectId)!;
    return {
      id: l.id,
      sourceId: l.sourceId,
      subjectId: l.subjectId,
      subjectSlug: subj.slug,
      subjectTitle: subj.title,
      subjectShortTitle: subj.shortTitle,
      subjectAccentColor: subj.accentColor,
      subjectBgTint: subj.bgTint,
      slug: l.slug,
      title: l.title,
      level: l.level,
      estimatedMinutes: l.estimatedMinutes,
      sortOrder: l.sortOrder,
      simpleIntro: l.simpleIntro,
      status: l.status,
      version: l.version,
      publishedAt: l.publishedAt ? l.publishedAt.toISOString() : null,
      createdAt: l.createdAt.toISOString(),
      updatedAt: l.updatedAt.toISOString(),
    };
  };

  const toLessonDetailDto = (l: StoredLesson): LessonDetailDto => {
    const summary = toLessonSummaryDto(l);
    const subjLessons = lessons
      .filter(
        (other) =>
          other.subjectId === l.subjectId &&
          other.deletedAt === null &&
          other.status === "PUBLISHED"
      )
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = subjLessons.findIndex((x) => x.id === l.id);
    const prev = idx > 0 ? subjLessons[idx - 1] : null;
    const next = idx >= 0 && idx < subjLessons.length - 1 ? subjLessons[idx + 1] : null;
    const subj = subjects.find((s) => s.id === l.subjectId)!;

    return {
      ...summary,
      whyItMatters: l.whyItMatters,
      realLifeExample: l.realLifeExample,
      visual: l.visual,
      stepByStep: l.stepByStep,
      practicalExample: l.practicalExample,
      commonMistakes: l.commonMistakes,
      practiceExercise: l.practiceExercise,
      interactiveActivity: l.interactiveActivity,
      keyTakeaways: l.keyTakeaways,
      relatedSlugs: l.relatedSlugs ?? [],
      quiz: null,
      interviewQuestions: [],
      resources: resources
        .filter((r) => r.lessonId === l.id)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(toResourceDto),
      sections: buildOrderedSectionsFromLesson(l),
      adjacent: {
        prev: prev
          ? { subjectSlug: subj.slug, slug: prev.slug, title: prev.title }
          : null,
        next: next
          ? { subjectSlug: subj.slug, slug: next.slug, title: next.title }
          : null,
      },
    };
  };

  const subjectRepo: SubjectRepository = {
    async findMany(query: SubjectQueryInput) {
      let filtered = subjects.filter((s) => {
        if (query.publicOnly && s.status !== "PUBLISHED") return false;
        if (!query.publicOnly && query.statusFilter && s.status !== query.statusFilter) {
          return false;
        }
        if (query.search) {
          const q = query.search.toLowerCase();
          const match =
            s.title.toLowerCase().includes(q) ||
            s.shortTitle.toLowerCase().includes(q) ||
            s.description.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      });

      filtered = filtered.sort((a, b) => {
        const dir = query.order === "desc" ? -1 : 1;
        if (query.sort === "title") return a.title.localeCompare(b.title) * dir;
        if (query.sort === "createdAt") {
          return (a.createdAt.getTime() - b.createdAt.getTime()) * dir;
        }
        if (query.sort === "updatedAt") {
          return (a.updatedAt.getTime() - b.updatedAt.getTime()) * dir;
        }
        return (a.sortOrder - b.sortOrder) * dir;
      });

      const total = filtered.length;
      const start = (query.page - 1) * query.limit;
      const paged = filtered.slice(start, start + query.limit);

      return {
        items: paged.map((s) => toSubjectDto(s, query.publicOnly)),
        total,
      };
    },

    async findBySlug(slug: string, includeUnpublished: boolean) {
      const found = subjects.find((s) => s.slug === slug);
      if (!found) return null;
      if (!includeUnpublished && found.status !== "PUBLISHED") return null;
      return toSubjectDto(found, !includeUnpublished);
    },

    async findById(id: string) {
      const found = subjects.find((s) => s.id === id);
      return found ? toSubjectDto(found, false) : null;
    },

    async countAllLessons(subjectId: string) {
      return lessons.filter((l) => l.subjectId === subjectId && l.deletedAt === null).length;
    },

    async create(data: SubjectCreateData, actorUserId: string) {
      const now = new Date();
      const row: StoredSubject = {
        ...data,
        id: nextId("subj"),
        createdAt: now,
        updatedAt: now,
      };
      subjects.push(row);
      auditLogs.push({ actorUserId, action: "SUBJECT_CREATED", targetId: row.id });
      return toSubjectDto(row, false);
    },

    async update(
      id: string,
      data: SubjectUpdateData,
      actorUserId: string,
      auditAction: string
    ) {
      const idx = subjects.findIndex((s) => s.id === id);
      if (idx === -1) throw new Error("Not found");
      subjects[idx] = {
        ...subjects[idx],
        ...data,
        updatedAt: new Date(),
      };
      auditLogs.push({ actorUserId, action: auditAction, targetId: id });
      return toSubjectDto(subjects[idx], false);
    },

    async delete(id: string, actorUserId: string) {
      const idx = subjects.findIndex((s) => s.id === id);
      if (idx !== -1) subjects.splice(idx, 1);
      auditLogs.push({ actorUserId, action: "SUBJECT_DELETED", targetId: id });
    },
  };

  const lessonRepo: LessonRepository = {
    async findMany(query: LessonQueryInput) {
      let filtered = lessons.filter((l) => {
        if (l.deletedAt !== null) return false;
        const subj = subjects.find((s) => s.id === l.subjectId);
        if (!subj) return false;
        if (query.publicOnly) {
          if (l.status !== "PUBLISHED" || subj.status !== "PUBLISHED") return false;
        } else if (query.statusFilter && l.status !== query.statusFilter) {
          return false;
        }
        if (query.subjectSlug && subj.slug !== query.subjectSlug) return false;
        if (query.level && l.level !== query.level) return false;
        if (query.search) {
          const q = query.search.toLowerCase();
          const match =
            l.title.toLowerCase().includes(q) ||
            l.simpleIntro.toLowerCase().includes(q) ||
            l.whyItMatters.toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      });

      filtered = filtered.sort((a, b) => {
        const dir = query.order === "desc" ? -1 : 1;
        if (query.sort === "title") return a.title.localeCompare(b.title) * dir;
        if (query.sort === "estimatedMinutes") {
          return (a.estimatedMinutes - b.estimatedMinutes) * dir;
        }
        if (query.sort === "updatedAt") {
          return (a.updatedAt.getTime() - b.updatedAt.getTime()) * dir;
        }
        if (query.sort === "publishedAt") {
          return (
            ((a.publishedAt?.getTime() ?? 0) - (b.publishedAt?.getTime() ?? 0)) * dir
          );
        }
        return (a.sortOrder - b.sortOrder) * dir;
      });

      const total = filtered.length;
      const start = (query.page - 1) * query.limit;
      const paged = filtered.slice(start, start + query.limit);

      return {
        items: paged.map(toLessonSummaryDto),
        total,
      };
    },

    async findBySlug(
      slug: string,
      subjectSlug: string | undefined,
      includeUnpublished: boolean
    ) {
      const found = lessons.find((l) => {
        if (l.deletedAt !== null || l.slug !== slug) return false;
        const subj = subjects.find((s) => s.id === l.subjectId);
        if (!subj) return false;
        if (subjectSlug && subj.slug !== subjectSlug) return false;
        if (!includeUnpublished) {
          return l.status === "PUBLISHED" && subj.status === "PUBLISHED";
        }
        return true;
      });
      return found ? toLessonDetailDto(found) : null;
    },

    async findById(id: string) {
      const found = lessons.find((l) => l.id === id && l.deletedAt === null);
      return found ? toLessonDetailDto(found) : null;
    },

    async findSectionsByLessonSlug(
      slug: string,
      subjectSlug: string | undefined,
      includeUnpublished: boolean
    ) {
      const detail = await this.findBySlug(slug, subjectSlug, includeUnpublished);
      if (!detail) return null;
      return { lessonId: detail.id, sections: detail.sections };
    },

    async findResourcesByLessonSlug(
      slug: string,
      subjectSlug: string | undefined,
      includeUnpublished: boolean
    ) {
      const detail = await this.findBySlug(slug, subjectSlug, includeUnpublished);
      if (!detail) return null;
      return { lessonId: detail.id, resources: detail.resources };
    },

    async create(data: LessonCreateData, actorUserId: string) {
      const now = new Date();
      const row: StoredLesson = {
        ...data,
        id: nextId("les"),
        sourceId: null,
        version: 1,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      lessons.push(row);
      auditLogs.push({ actorUserId, action: "LESSON_CREATED", targetId: row.id });
      return toLessonDetailDto(row);
    },

    async update(
      id: string,
      data: LessonUpdateData,
      actorUserId: string,
      auditAction: string
    ) {
      const idx = lessons.findIndex((l) => l.id === id && l.deletedAt === null);
      if (idx === -1) throw new Error("Not found");
      lessons[idx] = {
        ...lessons[idx],
        ...data,
        version: lessons[idx].version + 1,
        updatedAt: new Date(),
      };
      auditLogs.push({ actorUserId, action: auditAction, targetId: id });
      return toLessonDetailDto(lessons[idx]);
    },

    async softDelete(id: string, actorUserId: string) {
      const idx = lessons.findIndex((l) => l.id === id && l.deletedAt === null);
      if (idx !== -1) {
        lessons[idx] = { ...lessons[idx], deletedAt: new Date() };
      }
      auditLogs.push({ actorUserId, action: "LESSON_DELETED", targetId: id });
    },

    async createResource(data: LessonResourceCreateData, actorUserId: string) {
      const row: StoredResource = {
        ...data,
        id: nextId("res"),
        createdAt: new Date(),
      };
      resources.push(row);
      auditLogs.push({
        actorUserId,
        action: "LESSON_RESOURCE_CREATED",
        targetId: row.id,
      });
      return toResourceDto(row);
    },

    async findResourceById(id: string) {
      const found = resources.find((r) => r.id === id);
      return found ? toResourceDto(found) : null;
    },

    async updateResource(
      id: string,
      data: LessonResourceUpdateData,
      actorUserId: string
    ) {
      const idx = resources.findIndex((r) => r.id === id);
      if (idx === -1) throw new Error("Not found");
      resources[idx] = { ...resources[idx], ...data };
      auditLogs.push({
        actorUserId,
        action: "LESSON_RESOURCE_UPDATED",
        targetId: id,
      });
      return toResourceDto(resources[idx]);
    },

    async deleteResource(id: string, actorUserId: string) {
      const idx = resources.findIndex((r) => r.id === id);
      if (idx !== -1) resources.splice(idx, 1);
      auditLogs.push({
        actorUserId,
        action: "LESSON_RESOURCE_DELETED",
        targetId: id,
      });
    },
  };

  return { subjectRepo, lessonRepo, auditLogs };
}

function makeSampleLessonInput(subjectId: string, overrides?: Partial<LessonCreateData>) {
  return {
    subjectId,
    slug: "select-and-where-basics",
    title: "SELECT and WHERE Basics",
    level: "Beginner" as DifficultyLevel,
    estimatedMinutes: 15,
    sortOrder: 1,
    simpleIntro: "Learn how to query rows cleanly using SELECT and filter with WHERE.",
    whyItMatters: "Every analytics workflow begins with extracting only relevant columns and rows.",
    realLifeExample: {
      industry: "E-commerce",
      scenario: "Filter completed orders placed in Q4 from a 10M-row transactions table.",
    },
    visual: {
      type: "flow" as const,
      title: "SQL Execution Order",
      caption: "FROM runs before WHERE and SELECT",
      items: [{ label: "FROM", detail: "Locate source table", highlight: true }],
    },
    stepByStep: [
      { stepTitle: "Choose columns", detail: "List explicit columns instead of SELECT *" },
    ],
    practicalExample: {
      title: "Filter Completed Orders",
      language: "sql" as const,
      code: "SELECT order_id, total_usd FROM orders WHERE status = 'completed';",
      explanation: "Returns only completed order IDs and revenue.",
    },
    commonMistakes: [
      { mistake: "Using = NULL instead of IS NULL", fix: "Always use IS NULL for nulls." },
    ],
    practiceExercise: {
      prompt: "Write a query to select orders over $100.",
      hint: "Use WHERE amount > 100",
      solution: "SELECT * FROM orders WHERE amount > 100;",
    },
    interactiveActivity: {
      type: "guess-result" as const,
      title: "Clause Order",
      prompt: "Which clause runs first logically?",
      options: ["SELECT", "FROM", "WHERE"],
      correctIndex: 1,
      revealExplanation: "SQL binds FROM first before filtering in WHERE.",
    },
    keyTakeaways: ["Filter early with WHERE", "Avoid SELECT * in production queries"],
    relatedSlugs: [],
    ...overrides,
  };
}

// ============================================================================
// 1. Zod Validation Tests
// ============================================================================

test("Zod schemas validate slugs, colors, queries, subjects, lessons, and safe resource URLs", () => {
  assert.equal(SlugSchema.parse("  SQL-Basics  "), "sql-basics");
  assert.equal(SlugSchema.safeParse("bad slug!").success, false);
  assert.equal(HexColorSchema.safeParse("#10B981").success, true);
  assert.equal(HexColorSchema.safeParse("red").success, false);

  const defaultQuery = SubjectListQuerySchema.parse({});
  assert.equal(defaultQuery.page, 1);
  assert.equal(defaultQuery.limit, 20);
  assert.equal(defaultQuery.sort, "order");
  assert.equal(defaultQuery.order, "asc");

  const lessonQuery = LessonListQuerySchema.parse({
    subject: "SQL",
    level: "Intermediate",
    limit: "50",
  });
  assert.equal(lessonQuery.subject, "sql");
  assert.equal(lessonQuery.level, "Intermediate");
  assert.equal(lessonQuery.limit, 50);

  // Reject unsafe URLs (XSS / protocol-relative)
  assert.equal(SafeResourceUrlSchema.safeParse("javascript:alert(1)").success, false);
  assert.equal(SafeResourceUrlSchema.safeParse("//evil.example.com/a.pdf").success, false);
  assert.equal(SafeResourceUrlSchema.safeParse("/datasets/sales.csv").success, true);
  assert.equal(SafeResourceUrlSchema.safeParse("https://example.com/guide.pdf").success, true);

  // Reject empty update payloads and ensure defaults are not injected on partial updates
  assert.equal(UpdateSubjectSchema.safeParse({}).success, false);
  assert.equal(UpdateLessonSchema.safeParse({}).success, false);
  assert.equal(UpdateLessonSectionsSchema.safeParse({}).success, false);
  assert.equal(UpdateLessonResourceSchema.safeParse({}).success, false);
  assert.deepEqual(UpdateSubjectSchema.parse({ title: "Updated Title" }), {
    title: "Updated Title",
  });
  assert.deepEqual(UpdateLessonSchema.parse({ title: "Updated Lesson" }), {
    title: "Updated Lesson",
  });
  assert.deepEqual(UpdateLessonResourceSchema.parse({ title: "Updated CSV" }), {
    title: "Updated CSV",
  });

  // Accept valid CreateSubjectSchema & CreateLessonResourceSchema
  const subjParsed = CreateSubjectSchema.parse({
    slug: "sql",
    title: "SQL Analytics",
    shortTitle: "SQL",
    description: "Master querying relational databases for business analytics.",
    levelRange: "Beginner -> Advanced",
    outcomes: ["Write clean joins and aggregations"],
  });
  assert.equal(subjParsed.accentColor, "#10B981");

  const lessonParsed = CreateLessonSchema.parse(makeSampleLessonInput("subj_1"));
  assert.equal(lessonParsed.slug, "select-and-where-basics");

  const resParsed = CreateLessonResourceSchema.parse({
    title: "Orders CSV Dataset",
    resourceType: "CSV" as ResourceType,
    url: "/datasets/orders.csv",
  });
  assert.equal(resParsed.sortOrder, 0);
});

// ============================================================================
// 2. Subject Service RBAC, Publishing, Slug Conflict, Delete Guard & Cache
// ============================================================================

test("Subject service enforces RBAC, publishing rules, slug conflicts, delete guard, and cache invalidation", async () => {
  const { subjectRepo, lessonRepo, auditLogs } = createInMemoryRepositories();
  let mutateCount = 0;

  const subjectService = createSubjectService({
    repo: subjectRepo,
    onMutate: () => {
      mutateCount++;
    },
  });
  const lessonService = createLessonService({
    lessonRepo,
    subjectRepo,
    onMutate: () => {
      mutateCount++;
    },
  });

  // Learner cannot access admin endpoints
  await assert.rejects(
    () =>
      subjectService.listAdminSubjects({
        actorRole: "LEARNER",
        page: 1,
        limit: 20,
        sort: "order",
        order: "asc",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  // Content Editor can create a DRAFT subject
  const draftSubject = await subjectService.createSubject({
    actorUserId: "editor_1",
    actorRole: "CONTENT_EDITOR",
    data: {
      slug: "sql",
      title: "SQL for Data Analysts",
      shortTitle: "SQL",
      description: "Query relational tables, aggregate KPIs, and optimize queries.",
      levelRange: "Beginner -> Advanced",
      accentColor: "#2563EB",
      bgTint: "#EFF6FF",
      iconName: "Database",
      outcomes: ["Write SELECT, JOIN, and GROUP BY queries"],
      sortOrder: 2,
      status: "DRAFT",
    },
  });
  assert.equal(draftSubject.status, "DRAFT");
  assert.equal(draftSubject.publishedAt, null);
  assert.equal(mutateCount, 1);

  // Content Editor cannot publish or archive directly
  await assert.rejects(
    () =>
      subjectService.createSubject({
        actorUserId: "editor_1",
        actorRole: "CONTENT_EDITOR",
        data: {
          slug: "excel",
          title: "Excel Analytics",
          shortTitle: "Excel",
          description: "Analyze spreadsheets with lookup formulas and pivot tables.",
          levelRange: "Beginner -> Intermediate",
          accentColor: "#10B981",
          bgTint: "#ECFDF5",
          iconName: "Table",
          outcomes: ["Build clean pivot summaries"],
          sortOrder: 1,
          status: "PUBLISHED",
        },
      }),
    (err: unknown) => err instanceof AppError && err.code === "PUBLISH_FORBIDDEN"
  );

  // Draft subject is hidden from public catalog
  const publicBeforePublish = await subjectService.listPublicSubjects({
    page: 1,
    limit: 20,
    sort: "order",
    order: "asc",
  });
  assert.equal(publicBeforePublish.items.length, 0);
  await assert.rejects(
    () => subjectService.getPublicSubjectBySlug("sql"),
    (err: unknown) => err instanceof AppError && err.statusCode === 404
  );

  // Duplicate slug returns 409 SLUG_CONFLICT
  await assert.rejects(
    () =>
      subjectService.createSubject({
        actorUserId: "admin_1",
        actorRole: "ADMIN",
        data: {
          slug: "sql",
          title: "Duplicate SQL",
          shortTitle: "SQL 2",
          description: "Duplicate slug check for curriculum subjects.",
          levelRange: "Beginner",
          accentColor: "#2563EB",
          bgTint: "#EFF6FF",
          iconName: "Database",
          outcomes: ["Duplicate test"],
          sortOrder: 3,
        },
      }),
    (err: unknown) =>
      err instanceof AppError && err.statusCode === 409 && err.code === "SLUG_CONFLICT"
  );

  // Admin publishes subject -> visible publicly with publishedAt timestamp
  const published = await subjectService.publishSubject({
    id: draftSubject.id,
    actorUserId: "admin_1",
    actorRole: "ADMIN",
  });
  assert.equal(published.status, "PUBLISHED");
  assert.ok(published.publishedAt !== null);

  const publicAfterPublish = await subjectService.listPublicSubjects({
    page: 1,
    limit: 20,
    sort: "order",
    order: "asc",
  });
  assert.equal(publicAfterPublish.items.length, 1);

  // Add a lesson under SQL, verify Admin cannot delete subject while lessons reference it
  await lessonService.createLesson({
    actorUserId: "editor_1",
    actorRole: "CONTENT_EDITOR",
    data: makeSampleLessonInput(draftSubject.id),
  });

  await assert.rejects(
    () =>
      subjectService.deleteSubject({
        id: draftSubject.id,
        actorUserId: "admin_1",
        actorRole: "ADMIN",
      }),
    (err: unknown) =>
      err instanceof AppError &&
      err.statusCode === 409 &&
      err.code === "SUBJECT_HAS_LESSONS"
  );

  // Unpublish hides subject from public again
  const unpublished = await subjectService.unpublishSubject({
    id: draftSubject.id,
    actorUserId: "admin_1",
    actorRole: "ADMIN",
  });
  assert.equal(unpublished.status, "DRAFT");
  assert.ok(auditLogs.some((a) => a.action === "SUBJECT_PUBLISHED"));
  assert.ok(auditLogs.some((a) => a.action === "SUBJECT_UNPUBLISHED"));
});

// ============================================================================
// 3. Lesson, Sections, Resources, Filtering, Pagination & Adjacent Navigation
// ============================================================================

test("Lesson and Curriculum services filter published content, protect unpublished parent subjects, and manage sections/resources", async () => {
  const { subjectRepo, lessonRepo } = createInMemoryRepositories();
  let mutateCount = 0;

  const subjectService = createSubjectService({
    repo: subjectRepo,
    onMutate: () => {
      mutateCount++;
    },
  });
  const lessonService = createLessonService({
    lessonRepo,
    subjectRepo,
    onMutate: () => {
      mutateCount++;
    },
  });
  const curriculumService = createCurriculumService({
    subjectService,
    lessonService,
  });

  const sqlSubject = await subjectService.createSubject({
    actorUserId: "admin_1",
    actorRole: "ADMIN",
    data: {
      slug: "sql",
      title: "SQL Analytics",
      shortTitle: "SQL",
      description: "Write clean analytical SQL queries for dashboards and KPIs.",
      levelRange: "Beginner -> Advanced",
      accentColor: "#2563EB",
      bgTint: "#EFF6FF",
      iconName: "Database",
      outcomes: ["Master SQL queries"],
      sortOrder: 1,
      status: "PUBLISHED",
    },
  });

  const l1 = await lessonService.createLesson({
    actorUserId: "admin_1",
    actorRole: "ADMIN",
    data: makeSampleLessonInput(sqlSubject.id, {
      slug: "select-basics",
      title: "SELECT Basics",
      level: "Beginner",
      sortOrder: 1,
      status: "PUBLISHED",
    }),
  });

  const l2 = await lessonService.createLesson({
    actorUserId: "admin_1",
    actorRole: "ADMIN",
    data: makeSampleLessonInput(sqlSubject.id, {
      slug: "window-functions",
      title: "Window Functions",
      level: "Advanced",
      sortOrder: 2,
      status: "PUBLISHED",
    }),
  });

  const l3Draft = await lessonService.createLesson({
    actorUserId: "editor_1",
    actorRole: "CONTENT_EDITOR",
    data: makeSampleLessonInput(sqlSubject.id, {
      slug: "cte-patterns",
      title: "CTE Patterns",
      level: "Intermediate",
      sortOrder: 3,
      status: "DRAFT",
    }),
  });

  // Curriculum service returns only published lessons with pagination metadata
  const subjectWithLessons = await curriculumService.getSubjectWithLessons({
    slug: "sql",
    level: "Advanced",
    page: 1,
    limit: 10,
  });
  assert.equal(subjectWithLessons.subject.slug, "sql");
  assert.equal(subjectWithLessons.lessons.length, 1);
  assert.equal(subjectWithLessons.lessons[0].slug, "window-functions");
  assert.equal(subjectWithLessons.meta.total, 1);

  // Draft lesson is not visible publicly
  await assert.rejects(
    () => lessonService.getPublicLessonBySlug("cte-patterns", "sql"),
    (err: unknown) => err instanceof AppError && err.statusCode === 404
  );

  // Adjacent navigation connects published lesson 1 -> lesson 2 (skipping draft l3)
  const detail1 = await lessonService.getPublicLessonBySlug("select-basics", "sql");
  assert.equal(detail1.adjacent.prev, null);
  assert.equal(detail1.adjacent.next?.slug, "window-functions");
  assert.equal(detail1.sections.length, 10);
  assert.equal(detail1.sections[0].key, "intro");
  assert.equal(detail1.sections[9].key, "takeaways");

  // Update lesson sections as Content Editor
  const updatedSections = await lessonService.updateLessonSections({
    id: l1.id,
    actorUserId: "editor_1",
    actorRole: "CONTENT_EDITOR",
    sectionsData: {
      simpleIntro: "Updated concise introduction for SELECT queries.",
      keyTakeaways: ["Always alias aggregated columns"],
    },
  });
  assert.equal(
    updatedSections.simpleIntro,
    "Updated concise introduction for SELECT queries."
  );

  // Add, update, and verify public resources
  const createdResource = await lessonService.addResource({
    actorUserId: "editor_1",
    actorRole: "CONTENT_EDITOR",
    data: {
      lessonId: l2.id,
      title: "Window Function Cheat Sheet",
      resourceType: "PDF",
      url: "/resources/window-functions.pdf",
      sortOrder: 1,
    },
  });
  await lessonService.updateResource({
    id: createdResource.id,
    actorUserId: "editor_1",
    actorRole: "CONTENT_EDITOR",
    data: { title: "Window Function PDF Guide" },
  });

  const publicResources = await lessonService.getPublicLessonResources(
    "window-functions",
    "sql"
  );
  assert.equal(publicResources.resources.length, 1);
  assert.equal(publicResources.resources[0].title, "Window Function PDF Guide");

  // Content Editor cannot delete resource or lesson; Admin can
  await assert.rejects(
    () =>
      lessonService.deleteResource({
        id: createdResource.id,
        actorUserId: "editor_1",
        actorRole: "CONTENT_EDITOR",
      }),
    (err: unknown) => err instanceof AppError && err.statusCode === 403
  );

  await lessonService.deleteResource({
    id: createdResource.id,
    actorUserId: "admin_1",
    actorRole: "ADMIN",
  });
  const afterResDelete = await lessonService.getPublicLessonResources(
    "window-functions",
    "sql"
  );
  assert.equal(afterResDelete.resources.length, 0);

  // Soft delete draft lesson by Admin -> no longer returned even in admin lookup
  await lessonService.deleteLesson({
    id: l3Draft.id,
    actorUserId: "admin_1",
    actorRole: "ADMIN",
  });
  await assert.rejects(
    () => lessonService.getAdminLessonById("ADMIN", l3Draft.id),
    (err: unknown) => err instanceof AppError && err.statusCode === 404
  );

  // Unpublishing parent subject hides its published lessons publicly
  await subjectService.unpublishSubject({
    id: sqlSubject.id,
    actorUserId: "admin_1",
    actorRole: "ADMIN",
  });
  await assert.rejects(
    () => lessonService.getPublicLessonBySlug("select-basics", "sql"),
    (err: unknown) => err instanceof AppError && err.statusCode === 404
  );

  assert.ok(mutateCount >= 8);
});
