import { ok } from "@/lib/api/responses";
import { BRANCH } from "@/lib/mock/data";
import { NOW_ISO } from "@/lib/config";

// Mirrors HAR: GET /Customer/GetCustomerKey (branch context).
export async function GET() {
  return ok({ branch: BRANCH, customerKey: 185276, now: NOW_ISO });
}
