import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/server/errors/AppError";
import type { LearnerRepository } from "@/repositories/learner.repository";
import type { BookmarkDto } from "@/types/learning";

export function createBookmarkService(deps: {
  repo: LearnerRepository;
  nowProvider?: () => Date;
}) {
  const { repo, nowProvider = () => new Date() } = deps;

  return {
    async listBookmarks(userId: string): Promise<BookmarkDto[]> {
      return repo.listBookmarks(userId);
    },

    async addBookmark(userId: string, lessonId: string): Promise<BookmarkDto> {
      const lesson = await repo.findPublishedLessonById(lessonId);
      if (!lesson) {
        throw new NotFoundError("Lesson not found or is not published.");
      }

      const existing = await repo.findBookmarkByUserAndLesson(
        userId,
        lesson.id
      );
      if (existing) {
        throw new ConflictError(
          "This lesson is already in your bookmarks.",
          "BOOKMARK_EXISTS"
        );
      }

      const profile = await repo.getProfile(userId);
      const timezone = profile?.profile.timezone ?? "UTC";

      return repo.createBookmark({
        userId,
        lesson,
        timezone,
        now: nowProvider(),
      });
    },

    async removeBookmark(userId: string, bookmarkId: string): Promise<void> {
      const existing = await repo.findBookmarkById(bookmarkId);
      if (!existing) {
        throw new NotFoundError("Bookmark not found.");
      }
      if (existing.userId !== userId) {
        throw new ForbiddenError(
          "You do not have permission to remove this bookmark."
        );
      }

      const profile = await repo.getProfile(userId);
      const timezone = profile?.profile.timezone ?? "UTC";

      await repo.deleteBookmark({
        bookmarkId: existing.id,
        userId,
        lessonId: existing.lessonId,
        timezone,
        now: nowProvider(),
      });
    },
  };
}
