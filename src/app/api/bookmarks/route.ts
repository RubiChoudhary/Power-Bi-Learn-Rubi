import { assertSameOrigin } from "@/server/auth/csrf";
import { requireAuth } from "@/server/auth/guards";
import { CreateBookmarkSchema } from "@/lib/validations/progress.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { bookmarkService } from "@/server/services/defaultLearnerServices";

export async function GET() {
  try {
    const user = await requireAuth();
    const bookmarks = await bookmarkService.listBookmarks(user.id);
    return learnerSuccess(bookmarks);
  } catch (err) {
    return learnerError(err, "Unable to fetch bookmarks");
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const user = await requireAuth();

    const body = await request.json();
    const parsed = CreateBookmarkSchema.parse(body);

    const created = await bookmarkService.addBookmark(
      user.id,
      parsed.lessonId
    );
    return learnerSuccess(created, {
      message: "Lesson bookmarked successfully",
      status: 201,
    });
  } catch (err) {
    return learnerError(err, "Unable to create bookmark");
  }
}
