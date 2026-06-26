import { ok, fail } from "@/lib/api/responses";
import { findInstance } from "@/lib/mock/schedule";
import { TRAINERS } from "@/lib/mock/data";
import { NOW_ISO } from "@/lib/config";

export async function GET(
  _req: Request,
  { params }: { params: { instanceKey: string } },
) {
  const key = Number(params.instanceKey);
  const instance = findInstance(key, NOW_ISO);
  if (!instance) return fail("not-found", "Class not found.", 404);
  const trainer = TRAINERS.find((t) => t.key === instance.trainerKey) ?? null;
  return ok({ instance, trainer });
}
