import { ok } from "@/lib/api/responses";
import { PROFILE, MEASUREMENTS } from "@/lib/mock/data";

// Mirrors HAR: GET /Customer/GetProfile + POST /AdminUserFitness/LatestMeasurements
export async function GET() {
  return ok({ profile: PROFILE, measurements: MEASUREMENTS });
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  // Mock: echo merged profile (no persistence beyond response)
  return ok({ profile: { ...PROFILE, ...body } });
}
