import { ok } from "@/lib/api/responses";
import { instancesBetween } from "@/lib/mock/schedule";
import { NOW_ISO } from "@/lib/config";
import { dateKey } from "@/lib/format";

// Mirrors HAR: POST /CustomerMain/list (filters type=class, dateFrom/dateTo).
// Exposed as GET with from/to (YYYY-MM-DD). Defaults to today if absent.
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const today = dateKey(new Date(NOW_ISO));
  const from = searchParams.get("from") ?? today;
  const to = searchParams.get("to") ?? from;
  const classes = instancesBetween(from, to, NOW_ISO);
  return ok({ classes });
}
