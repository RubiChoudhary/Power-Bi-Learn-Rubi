import { Role } from "@prisma/client";
import { assertSameOrigin } from "@/server/auth/csrf";
import { requireRole } from "@/server/auth/guards";
import { CreateAdminAnnouncementSchema } from "@/lib/validations/admin.schema";
import {
  learnerError,
  learnerSuccess,
} from "@/server/http/learnerResponse";
import { adminNotificationService } from "@/server/services/defaultAdminServices";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireRole([Role.ADMIN]);
    const body = await request.json();
    const parsed = CreateAdminAnnouncementSchema.parse(body);

    const res = await adminNotificationService.createAnnouncement({
      actorUserId: admin.id,
      actorRole: admin.role,
      announcementKey: parsed.announcementKey,
      title: parsed.title,
      body: parsed.body,
      type: parsed.type,
      audience: parsed.audience,
      linkUrl: parsed.linkUrl,
      sendEmail: parsed.sendEmail,
      confirmed: parsed.confirmed,
    });

    return learnerSuccess(res, {
      status: 201,
      message: `Announcement sent to ${res.notificationsCreated} user(s).`,
    });
  } catch (err) {
    return learnerError(err, "Unable to create platform announcement");
  }
}
