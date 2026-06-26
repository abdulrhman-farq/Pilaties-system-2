import { ok } from "@/lib/api/responses";
import { getWallet } from "@/lib/mock/store";

// Mirrors HAR: GET /Customer/GetWalletBalance
export async function GET() {
  return ok(getWallet());
}
