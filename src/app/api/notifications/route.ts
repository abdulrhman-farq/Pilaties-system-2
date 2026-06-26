import { ok } from "@/lib/api/responses";
import { getNotifications, markNotificationsRead } from "@/lib/mock/store";

// Mirrors HAR: POST /user/UpdateNotificationId (device registration) + a feed.
export async function GET() {
  return ok({ notifications: getNotifications() });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (body.action === "read") {
    markNotificationsRead();
  }
  // Device registration ack (ownerKeys[]) — mirrors UpdateNotificationId
  return ok({ ok: true, registered: body.ownerKeys ?? [] });
}
