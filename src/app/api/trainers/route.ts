import { ok } from "@/lib/api/responses";
import { TRAINERS } from "@/lib/mock/data";

// Mirrors HAR: GET /CustomerMain/GetTrainer (list of studio instructors).
export async function GET() {
  return ok({ trainers: TRAINERS });
}
