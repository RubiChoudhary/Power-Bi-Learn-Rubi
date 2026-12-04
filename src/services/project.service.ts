import type { ContentStatus, DifficultyLevel, Role } from "@prisma/client";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/server/errors/AppError";
import type {
  AdminProjectCreateData,
  AdminProjectUpdateData,
  ProjectListQueryInput,
  ProjectRepository,
} from "@/repositories/project.repository";
import type {
  PortfolioProjectDetailDto,
  ProjectSubmissionDto,
} from "@/types/career";
import type { PaginationMeta } from "@/types/curriculum";
import type { LearningEngagementEvent } from "@/services/engagementEventHub";
import type { UnlockedAchievementNoticeDto } from "@/types/engagement";

function buildMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function createProjectService(deps: {
  repo: ProjectRepository;
  getUserTimezone?: (userId: string) => Promise<string>;
  onMutate?: () => void;
  onLearningEvent?: (
    event: LearningEngagementEvent
  ) => Promise<UnlockedAchievementNoticeDto[]>;
  nowProvider?: () => Date;
}) {
  const {
    repo,
    getUserTimezone = async () => "UTC",
    onMutate,
    onLearningEvent,
    nowProvider = () => new Date(),
  } = deps;

  return {
    async listPublicProjects(query: ProjectListQueryInput, userId?: string) {
      const { items, total } = await repo.findPublicProjects(query, userId);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getProjectDetail(
      slug: string,
      userId?: string
    ): Promise<PortfolioProjectDetailDto> {
      const project = await repo.findInternalProjectBySlug(slug);
      if (!project || project.status !== "PUBLISHED") {
        throw new NotFoundError("Portfolio project not found.");
      }

      if (!userId) {
        return {
          id: project.id,
          slug: project.slug,
          title: project.title,
          domain: project.domain,
          level: project.level,
          duration: project.duration,
          tools: project.tools,
          businessProblem: project.businessProblem,
          objective: project.objective,
          datasetStructure: project.datasetStructure,
          sampleCsvFilename: project.sampleCsvFilename,
          sampleCsvContent: project.sampleCsvContent,
          cleaningSteps: project.cleaningSteps,
          analysisProcess: project.analysisProcess,
          kpis: project.kpis,
          dashboardRequirements: project.dashboardRequirements,
          expectedInsights: project.expectedInsights,
          presentationTips: project.presentationTips,
          sortOrder: project.sortOrder,
          status: project.status,
          checklistCount: project.checklistItems.length,
          checklistItems: project.checklistItems.map((ci) => ({
            id: ci.id,
            section: ci.section,
            label: ci.label,
            sortOrder: ci.sortOrder,
          })),
        };
      }

      const userState = await repo.getUserProjectState(userId, project);
      return {
        id: project.id,
        slug: project.slug,
        title: project.title,
        domain: project.domain,
        level: project.level,
        duration: project.duration,
        tools: project.tools,
        businessProblem: project.businessProblem,
        objective: project.objective,
        datasetStructure: project.datasetStructure,
        sampleCsvFilename: project.sampleCsvFilename,
        sampleCsvContent: project.sampleCsvContent,
        cleaningSteps: project.cleaningSteps,
        analysisProcess: project.analysisProcess,
        kpis: project.kpis,
        dashboardRequirements: project.dashboardRequirements,
        expectedInsights: project.expectedInsights,
        presentationTips: project.presentationTips,
        sortOrder: project.sortOrder,
        status: project.status,
        checklistCount: project.checklistItems.length,
        userProgress: userState.progress,
        checklistItems: userState.checklistItems,
        submissions: userState.submissions,
      };
    },

    async getProjectChecklist(slug: string, userId?: string) {
      const detail = await this.getProjectDetail(slug, userId);
      return {
        projectId: detail.id,
        projectSlug: detail.slug,
        progress: detail.userProgress ?? null,
        items: detail.checklistItems,
      };
    },

    async listMyProjects(userId: string) {
      return repo.listUserStartedOrCompletedProjects(userId);
    },

    async startOrResumeProject(userId: string, slug: string) {
      const project = await repo.findInternalProjectBySlug(slug);
      if (!project || project.status !== "PUBLISHED") {
        throw new NotFoundError("Portfolio project not found.");
      }

      return repo.startOrResumeProjectTx({
        userId,
        project,
        now: nowProvider(),
      });
    },

    async getProjectProgress(userId: string, slug: string) {
      const project = await repo.findInternalProjectBySlug(slug);
      if (!project || project.status !== "PUBLISHED") {
        throw new NotFoundError("Portfolio project not found.");
      }

      const state = await repo.getUserProjectState(userId, project);
      return state.progress;
    },

    async updateProjectProgress(
      userId: string,
      slug: string,
      input: { completed?: boolean; notes?: string | null }
    ) {
      const project = await repo.findInternalProjectBySlug(slug);
      if (!project || project.status !== "PUBLISHED") {
        throw new NotFoundError("Portfolio project not found.");
      }

      const timezone = await getUserTimezone(userId);
      const updated = await repo.updateProjectProgressTx({
        userId,
        project,
        completed: input.completed,
        notes: input.notes,
        timezone,
        now: nowProvider(),
      });

      if (updated.status === "COMPLETED" && onLearningEvent) {
        const unlocked = await onLearningEvent({
          type: "PROJECT_COMPLETED",
          userId,
          projectId: project.id,
          projectSlug: project.slug,
          projectTitle: project.title,
        });
        if (unlocked.length > 0) {
          return { ...updated, newlyUnlockedAchievements: unlocked };
        }
      }

      return updated;
    },

    async toggleChecklistItem(
      userId: string,
      slug: string,
      checklistItemId: string,
      completed: boolean
    ) {
      const project = await repo.findInternalProjectBySlug(slug);
      if (!project || project.status !== "PUBLISHED") {
        throw new NotFoundError("Portfolio project not found.");
      }

      const belongsToProject = project.checklistItems.some(
        (ci) => ci.id === checklistItemId
      );
      if (!belongsToProject) {
        throw new NotFoundError(
          "Checklist item does not belong to this portfolio project."
        );
      }

      const timezone = await getUserTimezone(userId);
      const result = await repo.toggleChecklistItemTx({
        userId,
        project,
        checklistItemId,
        completed,
        timezone,
        now: nowProvider(),
      });

      if (result.progress.status === "COMPLETED" && onLearningEvent) {
        const unlocked = await onLearningEvent({
          type: "PROJECT_COMPLETED",
          userId,
          projectId: project.id,
          projectSlug: project.slug,
          projectTitle: project.title,
        });
        if (unlocked.length > 0) {
          return { ...result, newlyUnlockedAchievements: unlocked };
        }
      }

      return result;
    },

    async createSubmission(
      userId: string,
      slug: string,
      input: {
        githubUrl?: string | null;
        liveUrl?: string | null;
        notes?: string | null;
      }
    ): Promise<ProjectSubmissionDto> {
      const project = await repo.findInternalProjectBySlug(slug);
      if (!project || project.status !== "PUBLISHED") {
        throw new NotFoundError("Portfolio project not found.");
      }

      const timezone = await getUserTimezone(userId);
      return repo.createSubmissionTx({
        userId,
        project,
        githubUrl: input.githubUrl,
        liveUrl: input.liveUrl,
        notes: input.notes,
        timezone,
        now: nowProvider(),
      });
    },

    async listProjectSubmissions(
      userId: string,
      slug: string
    ): Promise<ProjectSubmissionDto[]> {
      const project = await repo.findInternalProjectBySlug(slug);
      if (!project || project.status !== "PUBLISHED") {
        throw new NotFoundError("Portfolio project not found.");
      }

      return repo.listProjectSubmissions(userId, project.id);
    },

    async getSubmissionById(
      userId: string,
      submissionId: string
    ): Promise<ProjectSubmissionDto> {
      const found = await repo.findSubmissionById(submissionId);
      if (!found) {
        throw new NotFoundError("Project submission not found.");
      }
      if (found.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to view this project submission."
        );
      }
      return found.submission;
    },

    async updateSubmission(
      userId: string,
      submissionId: string,
      input: {
        githubUrl?: string | null;
        liveUrl?: string | null;
        notes?: string | null;
      }
    ): Promise<ProjectSubmissionDto> {
      const found = await repo.findSubmissionById(submissionId);
      if (!found) {
        throw new NotFoundError("Project submission not found.");
      }
      if (found.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to update this project submission."
        );
      }
      if (found.submission.status === "REVIEWED") {
        throw new ConflictError(
          "Reviewed project submissions are locked and cannot be edited.",
          "SUBMISSION_LOCKED"
        );
      }

      return repo.updateSubmissionTx({
        submissionId,
        githubUrl: input.githubUrl,
        liveUrl: input.liveUrl,
        notes: input.notes,
      });
    },

    // =========================================================================
    // Admin & Content Editor Management
    // =========================================================================

    async listAdminProjects(
      actorRole: Role,
      query: {
        search?: string;
        level?: DifficultyLevel;
        status?: ContentStatus;
        page: number;
        limit: number;
      }
    ) {
      if (actorRole !== "ADMIN" && actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      if (!repo.listAdminProjects) {
        const res = await repo.findPublicProjects({
          search: query.search,
          level: query.level,
          page: query.page,
          limit: query.limit,
          sort: "order",
          order: "asc",
        });
        return {
          items: res.items,
          meta: buildMeta(query.page, query.limit, res.total),
        };
      }
      const { items, total } = await repo.listAdminProjects(query);
      return {
        items,
        meta: buildMeta(query.page, query.limit, total),
      };
    },

    async getAdminProjectById(actorRole: Role, id: string) {
      if (actorRole !== "ADMIN" && actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const existing = await repo.findInternalProjectById(id);
      if (!existing) throw new NotFoundError("Project not found.");
      return {
        id: existing.id,
        slug: existing.slug,
        title: existing.title,
        domain: existing.domain,
        level: existing.level,
        duration: existing.duration,
        tools: existing.tools,
        businessProblem: existing.businessProblem,
        objective: existing.objective,
        datasetStructure: existing.datasetStructure,
        sampleCsvFilename: existing.sampleCsvFilename,
        sampleCsvContent: existing.sampleCsvContent,
        cleaningSteps: existing.cleaningSteps,
        analysisProcess: existing.analysisProcess,
        kpis: existing.kpis,
        dashboardRequirements: existing.dashboardRequirements,
        expectedInsights: existing.expectedInsights,
        presentationTips: existing.presentationTips,
        sortOrder: existing.sortOrder,
        status: existing.status,
        checklistCount: existing.checklistItems.length,
        checklistItems: existing.checklistItems.map((ci) => ({
          id: ci.id,
          section: ci.section,
          label: ci.label,
          sortOrder: ci.sortOrder,
        })),
      } satisfies PortfolioProjectDetailDto;
    },

    async createAdminProject(input: {
      actorUserId: string;
      actorRole: Role;
      data: Omit<AdminProjectCreateData, "status"> & { status?: ContentStatus };
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const requestedStatus = input.data.status ?? "DRAFT";
      if (
        input.actorRole === "CONTENT_EDITOR" &&
        (requestedStatus === "PUBLISHED" || requestedStatus === "ARCHIVED")
      ) {
        throw new ForbiddenError(
          "Only Admins can publish or archive portfolio projects.",
          "PUBLISH_FORBIDDEN"
        );
      }
      const existing = await repo.findInternalProjectBySlug(input.data.slug);
      if (existing) {
        throw new ConflictError(
          `Project with slug "${input.data.slug}" already exists.`,
          "SLUG_CONFLICT"
        );
      }
      if (!repo.createAdminProject) {
        throw new Error("createAdminProject repository method not implemented.");
      }
      const created = await repo.createAdminProject(
        { ...input.data, status: requestedStatus },
        input.actorUserId
      );
      onMutate?.();
      return created;
    },

    async updateAdminProject(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
      data: AdminProjectUpdateData;
    }) {
      if (input.actorRole !== "ADMIN" && input.actorRole !== "CONTENT_EDITOR") {
        throw new ForbiddenError();
      }
      const existing = await repo.findInternalProjectById(input.id);
      if (!existing) throw new NotFoundError("Project not found.");

      if (
        input.actorRole === "CONTENT_EDITOR" &&
        (input.data.status === "PUBLISHED" || input.data.status === "ARCHIVED")
      ) {
        throw new ForbiddenError(
          "Only Admins can publish or archive portfolio projects.",
          "PUBLISH_FORBIDDEN"
        );
      }

      const updated = await repo.updateAdminProject(
        input.id,
        input.data,
        input.actorUserId,
        "PROJECT_UPDATED"
      );
      onMutate?.();
      return updated;
    },

    async deleteAdminProject(input: {
      id: string;
      actorUserId: string;
      actorRole: Role;
    }) {
      if (input.actorRole !== "ADMIN") {
        throw new ForbiddenError("Only Admins can delete portfolio projects.");
      }
      const existing = await repo.findInternalProjectById(input.id);
      if (!existing) throw new NotFoundError("Project not found.");

      const linkedRecords = repo.countProjectLearnerRecords
        ? await repo.countProjectLearnerRecords(existing.id)
        : 0;
      if (linkedRecords > 0) {
        throw new ConflictError(
          "Cannot delete a portfolio project that has existing learner progress or submissions. Set its status to ARCHIVED instead.",
          "PROJECT_HAS_LEARNER_RECORDS"
        );
      }

      await repo.deleteAdminProject(input.id, input.actorUserId);
      onMutate?.();
    },
  };
}
