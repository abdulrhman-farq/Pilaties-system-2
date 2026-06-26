import { ok, fail } from "@/lib/api/responses";
import { TRAINERS } from "@/lib/mock/data";
import { instancesBetween } from "@/lib/mock/schedule";
import { NOW_ISO } from "@/lib/config";
import { dateKey } from "@/lib/format";

// Mirrors HAR: GET /CustomerMain/GetTrainer?trainerKey + trainer-upcoming-classes.
export async function GET(
  _req: Request,
  { params }: { params: { key: string } },
) {
  const key = Number(params.key);
  const trainer = TRAINERS.find((t) => t.key === key);
  if (!trainer) return fail("not-found", "Instructor not found.", 404);

  const now = new Date(NOW_ISO);
  const from = dateKey(now);
  const to = dateKey(new Date(now.getTime() + 14 * 86400000));
  const upcoming = instancesBetween(from, to, NOW_ISO)
    .filter((c) => c.trainerKey === key && c.isExpired === 0)
    .slice(0, 12);

  return ok({ trainer, upcoming });
}
