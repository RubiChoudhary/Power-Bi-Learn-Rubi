import type {
  ChecklistSection,
  ContentStatus,
  DifficultyLevel,
  LearningActivityType,
  Prisma,
  PrismaClient,
  ProjectProgressStatus,
} from "@prisma/client";
import type {
  PortfolioProjectDetailDto,
  PortfolioProjectSummaryDto,
  ProjectChecklistItemDto,
  ProjectProgressDto,
  ProjectSubmissionDto,
} from "@/types/career";
import {
  formatDateInTimezone,
  parseIsoDateToUtcMidnight,
} from "@/services/streakCalculator";

export interface ProjectListQueryInput {
  search?: string;
  domain?: string;
  level?: DifficultyLevel;
  status?: ProjectProgressStatus;
  page: number;
  limit: number;
  sort: "order" | "title" | "level";
  order: "asc" | "desc";
}

export interface InternalProjectRecord {
  id: string;
  slug: string;
  title: string;
  domain: string;
  level: DifficultyLevel;
  duration: string;
  tools: string[];
  businessProblem: string;
  objective: string;
  datasetStructure: {
    tableName: string;
    columns: { name: string; type: string; description: string }[];
  }[];
  sampleCsvFilename: string;
  sampleCsvContent: string;
  cleaningSteps: string[];
  analysisProcess: string[];
  kpis: { name: string; formula: string; meaning: string }[];
  dashboardRequirements: string[];
  expectedInsights: string[];
  presentationTips: string[];
  sortOrder: number;
  status: ContentStatus;
  checklistItems: {
    id: string;
    projectId: string;
    section: ChecklistSection;
    label: string;
    sortOrder: number;
  }[];
}

export interface AdminProjectCreateData {
  slug: string;
  title: string;
  domain: string;
  level: DifficultyLevel;
  duration: string;
  tools: string[];
  businessProblem: string;
  objective: string;
  sampleCsvFilename: string;
  sampleCsvContent: string;
  cleaningSteps: string[];
  analysisProcess: string[];
  dashboardRequirements: string[];
  expectedInsights: string[];
  presentationTips: string[];
  sortOrder: number;
  status: ContentStatus;
  checklistItems: {
    section: ChecklistSection;
    label: string;
    sortOrder?: number;
  }[];
}

export type AdminProjectUpdateData = Partial<AdminProjectCreateData>;

export interface ProjectRepository {
  findPublicProjects(
    query: ProjectListQueryInput,
    userId?: string
  ): Promise<{ items: PortfolioProjectSummaryDto[]; total: number }>;
  findInternalProjectBySlug(slug: string): Promise<InternalProjectRecord | null>;
  findInternalProjectById(id: string): Promise<InternalProjectRecord | null>;

  getUserProjectState(
    userId: string,
    project: InternalProjectRecord
  ): Promise<{
    progress: ProjectProgressDto;
    checklistItems: ProjectChecklistItemDto[];
    submissions: ProjectSubmissionDto[];
  }>;

  listUserStartedOrCompletedProjects(
    userId: string
  ): Promise<PortfolioProjectSummaryDto[]>;

  startOrResumeProjectTx(input: {
    userId: string;
    project: InternalProjectRecord;
    now: Date;
  }): Promise<ProjectProgressDto>;

  updateProjectProgressTx(input: {
    userId: string;
    project: InternalProjectRecord;
    completed?: boolean;
    notes?: string | null;
    timezone: string;
    now: Date;
  }): Promise<ProjectProgressDto>;

  toggleChecklistItemTx(input: {
    userId: string;
    project: InternalProjectRecord;
    checklistItemId: string;
    completed: boolean;
    timezone: string;
    now: Date;
  }): Promise<{
    progress: ProjectProgressDto;
    item: ProjectChecklistItemDto;
  }>;

  createSubmissionTx(input: {
    userId: string;
    project: InternalProjectRecord;
    githubUrl?: string | null;
    liveUrl?: string | null;
    notes?: string | null;
    timezone: string;
    now: Date;
  }): Promise<ProjectSubmissionDto>;

  listProjectSubmissions(
    userId: string,
    projectId: string
  ): Promise<ProjectSubmissionDto[]>;

  findSubmissionById(submissionId: string): Promise<{
    userId: string;
    submission: ProjectSubmissionDto;
  } | null>;

  updateSubmissionTx(input: {
    submissionId: string;
    githubUrl?: string | null;
    liveUrl?: string | null;
    notes?: string | null;
  }): Promise<ProjectSubmissionDto>;

  // Admin & Content Editor CRUD
  listAdminProjects?(query: {
    search?: string;
    level?: DifficultyLevel;
    status?: ContentStatus;
    page: number;
    limit: number;
  }): Promise<{ items: PortfolioProjectSummaryDto[]; total: number }>;
  countProjectLearnerRecords?(id: string): Promise<number>;
  createAdminProject?(
    data: AdminProjectCreateData,
    actorUserId: string
  ): Promise<PortfolioProjectDetailDto>;
  updateAdminProject(
    id: string,
    data: AdminProjectUpdateData,
    actorUserId: string,
    auditAction: string
  ): Promise<PortfolioProjectDetailDto>;
  deleteAdminProject(id: string, actorUserId: string): Promise<void>;
}

const PROJECT_SELECT = {
  id: true,
  slug: true,
  title: true,
  domain: true,
  level: true,
  duration: true,
  tools: true,
  businessProblem: true,
  objective: true,
  datasetStructure: true,
  sampleCsvFilename: true,
  sampleCsvContent: true,
  cleaningSteps: true,
  analysisProcess: true,
  kpis: true,
  dashboardRequirements: true,
  expectedInsights: true,
  presentationTips: true,
  sortOrder: true,
  status: true,
  checklistItems: {
    orderBy: [{ section: "asc" as const }, { sortOrder: "asc" as const }],
    select: {
      id: true,
      projectId: true,
      section: true,
      label: true,
      sortOrder: true,
    },
  },
} satisfies Prisma.ProjectSelect;

type InternalProjectRow = Prisma.ProjectGetPayload<{
  select: typeof PROJECT_SELECT;
}>;

function toInternalProject(row: InternalProjectRow): InternalProjectRecord {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    domain: row.domain,
    level: row.level,
    duration: row.duration,
    tools: Array.isArray(row.tools) ? (row.tools as string[]) : [],
    businessProblem: row.businessProblem,
    objective: row.objective,
    datasetStructure: row.datasetStructure as InternalProjectRecord["datasetStructure"],
    sampleCsvFilename: row.sampleCsvFilename,
    sampleCsvContent: row.sampleCsvContent,
    cleaningSteps: Array.isArray(row.cleaningSteps)
      ? (row.cleaningSteps as string[])
      : [],
    analysisProcess: Array.isArray(row.analysisProcess)
      ? (row.analysisProcess as string[])
      : [],
    kpis: row.kpis as InternalProjectRecord["kpis"],
    dashboardRequirements: Array.isArray(row.dashboardRequirements)
      ? (row.dashboardRequirements as string[])
      : [],
    expectedInsights: Array.isArray(row.expectedInsights)
      ? (row.expectedInsights as string[])
      : [],
    presentationTips: Array.isArray(row.presentationTips)
      ? (row.presentationTips as string[])
      : [],
    sortOrder: row.sortOrder,
    status: row.status,
    checklistItems: row.checklistItems,
  };
}

export function computeCompletionPct(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((completed / total) * 100)));
}

function defaultProgressDto(totalItems: number): ProjectProgressDto {
  return {
    status: "NOT_STARTED",
    completionPct: 0,
    completedChecklistCount: 0,
    totalChecklistCount: totalItems,
    notes: null,
    startedAt: null,
    lastAccessedAt: null,
    completedAt: null,
  };
}

export function createPrismaProjectRepository(
  prisma: PrismaClient
): ProjectRepository {
  return {
    async findPublicProjects(query, userId) {
      const where: Prisma.ProjectWhereInput = {
        status: "PUBLISHED",
        ...(query.domain
          ? { domain: { equals: query.domain, mode: "insensitive" } }
          : {}),
        ...(query.level ? { level: query.level } : {}),
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: "insensitive" } },
                { domain: { contains: query.search, mode: "insensitive" } },
                {
                  businessProblem: {
                    contains: query.search,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : {}),
      };

      const orderBy: Prisma.ProjectOrderByWithRelationInput =
        query.sort === "title"
          ? { title: query.order }
          : query.sort === "level"
          ? { level: query.order }
          : { sortOrder: query.order };

      const rows = await prisma.project.findMany({
        where,
        orderBy,
        select: PROJECT_SELECT,
      });

      const progMap = new Map<string, ProjectProgressDto>();
      if (userId && rows.length > 0) {
        const projectIds = rows.map((r) => r.id);
        const [progRows, checklistCounts] = await Promise.all([
          prisma.projectProgress.findMany({
            where: { userId, projectId: { in: projectIds } },
          }),
          prisma.projectChecklistProgress.findMany({
            where: {
              userId,
              completed: true,
              checklistItem: { projectId: { in: projectIds } },
            },
            select: {
              checklistItem: { select: { projectId: true } },
            },
          }),
        ]);

        const completedCountByPid = new Map<string, number>();
        for (const c of checklistCounts) {
          const pid = c.checklistItem.projectId;
          completedCountByPid.set(pid, (completedCountByPid.get(pid) ?? 0) + 1);
        }

        const totalCountByPid = new Map(
          rows.map((r) => [r.id, r.checklistItems.length])
        );

        for (const pr of progRows) {
          const totalItems = totalCountByPid.get(pr.projectId) ?? 0;
          const completedItems = completedCountByPid.get(pr.projectId) ?? 0;
          progMap.set(pr.projectId, {
            status: pr.status,
            completionPct: pr.completionPct,
            completedChecklistCount: completedItems,
            totalChecklistCount: totalItems,
            notes: pr.notes,
            startedAt: pr.startedAt.toISOString(),
            lastAccessedAt: pr.lastAccessedAt.toISOString(),
            completedAt: pr.completedAt ? pr.completedAt.toISOString() : null,
          });
        }
      }

      let mapped: PortfolioProjectSummaryDto[] = rows.map((r) => {
        const internal = toInternalProject(r);
        const uProg = userId
          ? progMap.get(r.id) ?? defaultProgressDto(r.checklistItems.length)
          : undefined;

        return {
          id: internal.id,
          slug: internal.slug,
          title: internal.title,
          domain: internal.domain,
          level: internal.level,
          duration: internal.duration,
          tools: internal.tools,
          businessProblem: internal.businessProblem,
          sampleCsvFilename: internal.sampleCsvFilename,
          sortOrder: internal.sortOrder,
          status: internal.status,
          checklistCount: internal.checklistItems.length,
          ...(uProg ? { userProgress: uProg } : {}),
        };
      });

      if (userId && query.status) {
        mapped = mapped.filter((p) => p.userProgress?.status === query.status);
      }

      const total = mapped.length;
      const start = (query.page - 1) * query.limit;
      return {
        items: mapped.slice(start, start + query.limit),
        total,
      };
    },

    async findInternalProjectBySlug(slug) {
      const row = await prisma.project.findUnique({
        where: { slug },
        select: PROJECT_SELECT,
      });
      return row ? toInternalProject(row) : null;
    },

    async findInternalProjectById(id) {
      const row = await prisma.project.findUnique({
        where: { id },
        select: PROJECT_SELECT,
      });
      return row ? toInternalProject(row) : null;
    },

    async getUserProjectState(userId, project) {
      const [prog, itemProgRows, subRows] = await Promise.all([
        prisma.projectProgress.findUnique({
          where: { userId_projectId: { userId, projectId: project.id } },
        }),
        prisma.projectChecklistProgress.findMany({
          where: {
            userId,
            checklistItem: { projectId: project.id },
          },
        }),
        prisma.projectSubmission.findMany({
          where: { userId, projectId: project.id },
          orderBy: { submittedAt: "desc" },
        }),
      ]);

      const itemProgMap = new Map(
        itemProgRows.map((ip) => [ip.checklistItemId, ip])
      );
      let completedCount = 0;
      const checklistItems: ProjectChecklistItemDto[] = project.checklistItems.map(
        (ci) => {
          const st = itemProgMap.get(ci.id);
          const done = Boolean(st?.completed);
          if (done) completedCount += 1;
          return {
            id: ci.id,
            section: ci.section,
            label: ci.label,
            sortOrder: ci.sortOrder,
            completed: done,
            completedAt: st?.completedAt ? st.completedAt.toISOString() : null,
          };
        }
      );

      const progress: ProjectProgressDto = prog
        ? {
            status: prog.status,
            completionPct: prog.completionPct,
            completedChecklistCount: completedCount,
            totalChecklistCount: project.checklistItems.length,
            notes: prog.notes,
            startedAt: prog.startedAt.toISOString(),
            lastAccessedAt: prog.lastAccessedAt.toISOString(),
            completedAt: prog.completedAt ? prog.completedAt.toISOString() : null,
          }
        : defaultProgressDto(project.checklistItems.length);

      const submissions: ProjectSubmissionDto[] = subRows.map((s) => ({
        id: s.id,
        projectId: s.projectId,
        projectSlug: project.slug,
        projectTitle: project.title,
        githubUrl: s.githubUrl,
        liveUrl: s.liveUrl,
        attachmentUrl: s.attachmentUrl,
        notes: s.notes,
        status: s.status,
        submittedAt: s.submittedAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      }));

      return { progress, checklistItems, submissions };
    },

    async listUserStartedOrCompletedProjects(userId) {
      const progRows = await prisma.projectProgress.findMany({
        where: {
          userId,
          status: { in: ["IN_PROGRESS", "COMPLETED"] },
          project: { status: "PUBLISHED" },
        },
        orderBy: { lastAccessedAt: "desc" },
        include: {
          project: { select: PROJECT_SELECT },
        },
      });

      if (progRows.length === 0) return [];
      const pids = progRows.map((p) => p.projectId);
      const checkedRows = await prisma.projectChecklistProgress.findMany({
        where: {
          userId,
          completed: true,
          checklistItem: { projectId: { in: pids } },
        },
        select: { checklistItem: { select: { projectId: true } } },
      });
      const checkedMap = new Map<string, number>();
      for (const c of checkedRows) {
        const pid = c.checklistItem.projectId;
        checkedMap.set(pid, (checkedMap.get(pid) ?? 0) + 1);
      }

      return progRows.map((pr) => {
        const internal = toInternalProject(pr.project);
        return {
          id: internal.id,
          slug: internal.slug,
          title: internal.title,
          domain: internal.domain,
          level: internal.level,
          duration: internal.duration,
          tools: internal.tools,
          businessProblem: internal.businessProblem,
          sampleCsvFilename: internal.sampleCsvFilename,
          sortOrder: internal.sortOrder,
          status: internal.status,
          checklistCount: internal.checklistItems.length,
          userProgress: {
            status: pr.status,
            completionPct: pr.completionPct,
            completedChecklistCount: checkedMap.get(pr.projectId) ?? 0,
            totalChecklistCount: internal.checklistItems.length,
            notes: pr.notes,
            startedAt: pr.startedAt.toISOString(),
            lastAccessedAt: pr.lastAccessedAt.toISOString(),
            completedAt: pr.completedAt ? pr.completedAt.toISOString() : null,
          },
        };
      });
    },

    async startOrResumeProjectTx({ userId, project, now }) {
      const existing = await prisma.projectProgress.findUnique({
        where: { userId_projectId: { userId, projectId: project.id } },
      });

      const completedCount = await prisma.projectChecklistProgress.count({
        where: {
          userId,
          completed: true,
          checklistItem: { projectId: project.id },
        },
      });
      const computedPct = computeCompletionPct(
        completedCount,
        project.checklistItems.length
      );

      const saved = existing
        ? await prisma.projectProgress.update({
            where: { id: existing.id },
            data: {
              lastAccessedAt: now,
              // Never downgrade COMPLETED back to IN_PROGRESS on resume
            },
          })
        : await prisma.projectProgress.create({
            data: {
              userId,
              projectId: project.id,
              status: "IN_PROGRESS",
              completionPct: computedPct,
              startedAt: now,
              lastAccessedAt: now,
            },
          });

      return {
        status: saved.status,
        completionPct: saved.completionPct,
        completedChecklistCount: completedCount,
        totalChecklistCount: project.checklistItems.length,
        notes: saved.notes,
        startedAt: saved.startedAt.toISOString(),
        lastAccessedAt: saved.lastAccessedAt.toISOString(),
        completedAt: saved.completedAt ? saved.completedAt.toISOString() : null,
      };
    },

    async updateProjectProgressTx({
      userId,
      project,
      completed,
      notes,
      timezone,
      now,
    }) {
      const activityDateStr = formatDateInTimezone(now, timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      return prisma.$transaction(async (tx) => {
        const existing = await tx.projectProgress.findUnique({
          where: { userId_projectId: { userId, projectId: project.id } },
        });
        const checkedCount = await tx.projectChecklistProgress.count({
          where: {
            userId,
            completed: true,
            checklistItem: { projectId: project.id },
          },
        });
        const checklistPct = computeCompletionPct(
          checkedCount,
          project.checklistItems.length
        );

        let nextStatus: ProjectProgressStatus =
          existing?.status ?? "IN_PROGRESS";
        let nextPct = existing?.completionPct ?? checklistPct;
        let nextCompletedAt: Date | null = existing?.completedAt ?? null;
        let newlyCompleted = false;

        if (completed === true) {
          if (existing?.status !== "COMPLETED") {
            newlyCompleted = true;
          }
          nextStatus = "COMPLETED";
          nextPct = 100;
          nextCompletedAt = existing?.completedAt ?? now;
        } else if (completed === false) {
          nextStatus = "IN_PROGRESS";
          nextPct = checklistPct >= 100 ? 99 : checklistPct;
          nextCompletedAt = null;
        } else if (nextStatus === "NOT_STARTED") {
          nextStatus = "IN_PROGRESS";
          nextPct = checklistPct;
        }

        const saved = existing
          ? await tx.projectProgress.update({
              where: { id: existing.id },
              data: {
                status: nextStatus,
                completionPct: nextPct,
                completedAt: nextCompletedAt,
                lastAccessedAt: now,
                ...(notes !== undefined ? { notes } : {}),
              },
            })
          : await tx.projectProgress.create({
              data: {
                userId,
                projectId: project.id,
                status: nextStatus,
                completionPct: nextPct,
                completedAt: nextCompletedAt,
                notes: notes ?? null,
                startedAt: now,
                lastAccessedAt: now,
              },
            });

        if (newlyCompleted) {
          await tx.learningActivityEvent.create({
            data: {
              userId,
              type: "PROJECT_COMPLETED" as LearningActivityType,
              activityDate,
              metadata: {
                projectId: project.id,
                projectSlug: project.slug,
                projectTitle: project.title,
              },
            },
          });
        }

        return {
          status: saved.status,
          completionPct: saved.completionPct,
          completedChecklistCount: checkedCount,
          totalChecklistCount: project.checklistItems.length,
          notes: saved.notes,
          startedAt: saved.startedAt.toISOString(),
          lastAccessedAt: saved.lastAccessedAt.toISOString(),
          completedAt: saved.completedAt ? saved.completedAt.toISOString() : null,
        };
      });
    },

    async toggleChecklistItemTx({
      userId,
      project,
      checklistItemId,
      completed,
      timezone,
      now,
    }) {
      const activityDateStr = formatDateInTimezone(now, timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);
      const targetItem = project.checklistItems.find(
        (ci) => ci.id === checklistItemId
      )!;

      return prisma.$transaction(async (tx) => {
        const savedItem = await tx.projectChecklistProgress.upsert({
          where: {
            userId_checklistItemId: { userId, checklistItemId },
          },
          create: {
            userId,
            checklistItemId,
            completed,
            completedAt: completed ? now : null,
          },
          update: {
            completed,
            completedAt: completed ? now : null,
          },
        });

        const checkedCount = await tx.projectChecklistProgress.count({
          where: {
            userId,
            completed: true,
            checklistItem: { projectId: project.id },
          },
        });
        const totalCount = project.checklistItems.length;
        const pct = computeCompletionPct(checkedCount, totalCount);
        const allDone = totalCount > 0 && checkedCount >= totalCount;

        const existingProg = await tx.projectProgress.findUnique({
          where: { userId_projectId: { userId, projectId: project.id } },
        });

        const nextStatus: ProjectProgressStatus = allDone
          ? "COMPLETED"
          : "IN_PROGRESS";
        const newlyCompleted = allDone && existingProg?.status !== "COMPLETED";
        const nextCompletedAt = allDone
          ? existingProg?.completedAt ?? now
          : null;

        const savedProg = existingProg
          ? await tx.projectProgress.update({
              where: { id: existingProg.id },
              data: {
                status: nextStatus,
                completionPct: pct,
                completedAt: nextCompletedAt,
                lastAccessedAt: now,
              },
            })
          : await tx.projectProgress.create({
              data: {
                userId,
                projectId: project.id,
                status: nextStatus,
                completionPct: pct,
                completedAt: nextCompletedAt,
                startedAt: now,
                lastAccessedAt: now,
              },
            });

        if (newlyCompleted) {
          await tx.learningActivityEvent.create({
            data: {
              userId,
              type: "PROJECT_COMPLETED" as LearningActivityType,
              activityDate,
              metadata: {
                projectId: project.id,
                projectSlug: project.slug,
                projectTitle: project.title,
              },
            },
          });
        }

        return {
          progress: {
            status: savedProg.status,
            completionPct: savedProg.completionPct,
            completedChecklistCount: checkedCount,
            totalChecklistCount: totalCount,
            notes: savedProg.notes,
            startedAt: savedProg.startedAt.toISOString(),
            lastAccessedAt: savedProg.lastAccessedAt.toISOString(),
            completedAt: savedProg.completedAt
              ? savedProg.completedAt.toISOString()
              : null,
          },
          item: {
            id: targetItem.id,
            section: targetItem.section,
            label: targetItem.label,
            sortOrder: targetItem.sortOrder,
            completed: savedItem.completed,
            completedAt: savedItem.completedAt
              ? savedItem.completedAt.toISOString()
              : null,
          },
        };
      });
    },

    async createSubmissionTx({
      userId,
      project,
      githubUrl,
      liveUrl,
      notes,
      timezone,
      now,
    }) {
      const activityDateStr = formatDateInTimezone(now, timezone);
      const activityDate = parseIsoDateToUtcMidnight(activityDateStr);

      return prisma.$transaction(async (tx) => {
        const created = await tx.projectSubmission.create({
          data: {
            userId,
            projectId: project.id,
            githubUrl: githubUrl ?? null,
            liveUrl: liveUrl ?? null,
            notes: notes ?? null,
            status: "SUBMITTED",
            submittedAt: now,
          },
        });

        await tx.learningActivityEvent.create({
          data: {
            userId,
            type: "PROJECT_SUBMITTED" as LearningActivityType,
            activityDate,
            metadata: {
              projectId: project.id,
              projectSlug: project.slug,
              submissionId: created.id,
            },
          },
        });

        return {
          id: created.id,
          projectId: created.projectId,
          projectSlug: project.slug,
          projectTitle: project.title,
          githubUrl: created.githubUrl,
          liveUrl: created.liveUrl,
          attachmentUrl: created.attachmentUrl,
          notes: created.notes,
          status: created.status,
          submittedAt: created.submittedAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        };
      });
    },

    async listProjectSubmissions(userId, projectId) {
      const rows = await prisma.projectSubmission.findMany({
        where: { userId, projectId },
        orderBy: { submittedAt: "desc" },
        include: { project: { select: { slug: true, title: true } } },
      });

      return rows.map((s) => ({
        id: s.id,
        projectId: s.projectId,
        projectSlug: s.project.slug,
        projectTitle: s.project.title,
        githubUrl: s.githubUrl,
        liveUrl: s.liveUrl,
        attachmentUrl: s.attachmentUrl,
        notes: s.notes,
        status: s.status,
        submittedAt: s.submittedAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      }));
    },

    async findSubmissionById(submissionId) {
      const s = await prisma.projectSubmission.findUnique({
        where: { id: submissionId },
        include: { project: { select: { slug: true, title: true } } },
      });
      if (!s) return null;
      return {
        userId: s.userId,
        submission: {
          id: s.id,
          projectId: s.projectId,
          projectSlug: s.project.slug,
          projectTitle: s.project.title,
          githubUrl: s.githubUrl,
          liveUrl: s.liveUrl,
          attachmentUrl: s.attachmentUrl,
          notes: s.notes,
          status: s.status,
          submittedAt: s.submittedAt.toISOString(),
          updatedAt: s.updatedAt.toISOString(),
        },
      };
    },

    async updateSubmissionTx({ submissionId, githubUrl, liveUrl, notes }) {
      const s = await prisma.projectSubmission.update({
        where: { id: submissionId },
        data: {
          ...(githubUrl !== undefined ? { githubUrl } : {}),
          ...(liveUrl !== undefined ? { liveUrl } : {}),
          ...(notes !== undefined ? { notes } : {}),
        },
        include: { project: { select: { slug: true, title: true } } },
      });
      return {
        id: s.id,
        projectId: s.projectId,
        projectSlug: s.project.slug,
        projectTitle: s.project.title,
        githubUrl: s.githubUrl,
        liveUrl: s.liveUrl,
        attachmentUrl: s.attachmentUrl,
        notes: s.notes,
        status: s.status,
        submittedAt: s.submittedAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      };
    },

    async listAdminProjects(query) {
      const where: Prisma.ProjectWhereInput = {
        ...(query.status ? { status: query.status } : {}),
        ...(query.level ? { level: query.level } : {}),
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: "insensitive" } },
                { domain: { contains: query.search, mode: "insensitive" } },
                { slug: { contains: query.search, mode: "insensitive" } },
              ],
            }
          : {}),
      };

      const [rows, total] = await Promise.all([
        prisma.project.findMany({
          where,
          orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
          skip: (query.page - 1) * query.limit,
          take: query.limit,
          select: PROJECT_SELECT,
        }),
        prisma.project.count({ where }),
      ]);

      return {
        items: rows.map((row) => {
          const internal = toInternalProject(row);
          return {
            id: internal.id,
            slug: internal.slug,
            title: internal.title,
            domain: internal.domain,
            level: internal.level,
            duration: internal.duration,
            tools: internal.tools,
            businessProblem: internal.businessProblem,
            sampleCsvFilename: internal.sampleCsvFilename,
            sortOrder: internal.sortOrder,
            status: internal.status,
            checklistCount: internal.checklistItems.length,
          };
        }),
        total,
      };
    },

    async countProjectLearnerRecords(id) {
      const [progressCount, submissionCount] = await Promise.all([
        prisma.projectProgress.count({ where: { projectId: id } }),
        prisma.projectSubmission.count({ where: { projectId: id } }),
      ]);
      return progressCount + submissionCount;
    },

    async createAdminProject(data, actorUserId) {
      return prisma.$transaction(async (tx) => {
        const created = await tx.project.create({
          data: {
            slug: data.slug,
            title: data.title,
            domain: data.domain,
            level: data.level,
            duration: data.duration,
            tools: data.tools as unknown as Prisma.InputJsonValue,
            businessProblem: data.businessProblem,
            objective: data.objective,
            datasetStructure: [] as unknown as Prisma.InputJsonValue,
            sampleCsvFilename: data.sampleCsvFilename,
            sampleCsvContent: data.sampleCsvContent,
            cleaningSteps: data.cleaningSteps as unknown as Prisma.InputJsonValue,
            analysisProcess: data.analysisProcess as unknown as Prisma.InputJsonValue,
            kpis: [] as unknown as Prisma.InputJsonValue,
            dashboardRequirements:
              data.dashboardRequirements as unknown as Prisma.InputJsonValue,
            expectedInsights: data.expectedInsights as unknown as Prisma.InputJsonValue,
            presentationTips: data.presentationTips as unknown as Prisma.InputJsonValue,
            sortOrder: data.sortOrder,
            status: data.status,
            ...(data.checklistItems.length > 0
              ? {
                  checklistItems: {
                    create: data.checklistItems.map((ci, idx) => ({
                      section: ci.section,
                      label: ci.label,
                      sortOrder: ci.sortOrder ?? idx + 1,
                    })),
                  },
                }
              : {}),
          },
          select: PROJECT_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: "PROJECT_CREATED",
            entityType: "Project",
            entityId: created.id,
          },
        });

        const internal = toInternalProject(created);
        return {
          id: internal.id,
          slug: internal.slug,
          title: internal.title,
          domain: internal.domain,
          level: internal.level,
          duration: internal.duration,
          tools: internal.tools,
          businessProblem: internal.businessProblem,
          objective: internal.objective,
          datasetStructure: internal.datasetStructure,
          sampleCsvFilename: internal.sampleCsvFilename,
          sampleCsvContent: internal.sampleCsvContent,
          cleaningSteps: internal.cleaningSteps,
          analysisProcess: internal.analysisProcess,
          kpis: internal.kpis,
          dashboardRequirements: internal.dashboardRequirements,
          expectedInsights: internal.expectedInsights,
          presentationTips: internal.presentationTips,
          sortOrder: internal.sortOrder,
          status: internal.status,
          checklistCount: internal.checklistItems.length,
          checklistItems: internal.checklistItems.map((ci) => ({
            id: ci.id,
            section: ci.section,
            label: ci.label,
            sortOrder: ci.sortOrder,
          })),
        };
      });
    },

    async updateAdminProject(id, data, actorUserId, auditAction) {
      return prisma.$transaction(async (tx) => {
        if (data.checklistItems) {
          await tx.projectChecklistItem.deleteMany({ where: { projectId: id } });
        }

        const updated = await tx.project.update({
          where: { id },
          data: {
            ...(data.slug !== undefined ? { slug: data.slug } : {}),
            ...(data.title !== undefined ? { title: data.title } : {}),
            ...(data.domain !== undefined ? { domain: data.domain } : {}),
            ...(data.level !== undefined ? { level: data.level } : {}),
            ...(data.duration !== undefined ? { duration: data.duration } : {}),
            ...(data.tools !== undefined
              ? { tools: data.tools as unknown as Prisma.InputJsonValue }
              : {}),
            ...(data.businessProblem !== undefined
              ? { businessProblem: data.businessProblem }
              : {}),
            ...(data.objective !== undefined ? { objective: data.objective } : {}),
            ...(data.sampleCsvFilename !== undefined
              ? { sampleCsvFilename: data.sampleCsvFilename }
              : {}),
            ...(data.sampleCsvContent !== undefined
              ? { sampleCsvContent: data.sampleCsvContent }
              : {}),
            ...(data.cleaningSteps !== undefined
              ? {
                  cleaningSteps:
                    data.cleaningSteps as unknown as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.analysisProcess !== undefined
              ? {
                  analysisProcess:
                    data.analysisProcess as unknown as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.dashboardRequirements !== undefined
              ? {
                  dashboardRequirements:
                    data.dashboardRequirements as unknown as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.expectedInsights !== undefined
              ? {
                  expectedInsights:
                    data.expectedInsights as unknown as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.presentationTips !== undefined
              ? {
                  presentationTips:
                    data.presentationTips as unknown as Prisma.InputJsonValue,
                }
              : {}),
            ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
            ...(data.status !== undefined ? { status: data.status } : {}),
            ...(data.checklistItems
              ? {
                  checklistItems: {
                    create: data.checklistItems.map((ci, idx) => ({
                      section: ci.section,
                      label: ci.label,
                      sortOrder: ci.sortOrder ?? idx + 1,
                    })),
                  },
                }
              : {}),
          },
          select: PROJECT_SELECT,
        });

        await tx.auditLog.create({
          data: {
            actorUserId,
            action: auditAction,
            entityType: "Project",
            entityId: id,
          },
        });

        const internal = toInternalProject(updated);
        return {
          id: internal.id,
          slug: internal.slug,
          title: internal.title,
          domain: internal.domain,
          level: internal.level,
          duration: internal.duration,
          tools: internal.tools,
          businessProblem: internal.businessProblem,
          objective: internal.objective,
          datasetStructure: internal.datasetStructure,
          sampleCsvFilename: internal.sampleCsvFilename,
          sampleCsvContent: internal.sampleCsvContent,
          cleaningSteps: internal.cleaningSteps,
          analysisProcess: internal.analysisProcess,
          kpis: internal.kpis,
          dashboardRequirements: internal.dashboardRequirements,
          expectedInsights: internal.expectedInsights,
          presentationTips: internal.presentationTips,
          sortOrder: internal.sortOrder,
          status: internal.status,
          checklistCount: internal.checklistItems.length,
          checklistItems: internal.checklistItems.map((ci) => ({
            id: ci.id,
            section: ci.section,
            label: ci.label,
            sortOrder: ci.sortOrder,
          })),
        };
      });
    },

    async deleteAdminProject(id, actorUserId) {
      await prisma.$transaction([
        prisma.project.delete({ where: { id } }),
        prisma.auditLog.create({
          data: {
            actorUserId,
            action: "PROJECT_DELETED",
            entityType: "Project",
            entityId: id,
          },
        }),
      ]);
    },
  };
}
