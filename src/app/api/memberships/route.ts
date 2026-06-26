import { ok } from "@/lib/api/responses";
import { PACKAGES, PRICE_OPTIONS } from "@/lib/mock/data";
import { getMemberships } from "@/lib/mock/store";

// Mirrors HAR: POST /CustomerMain/list (type=membership) -> Memberships + Options,
// plus target=user-membership -> UserMemberships.
export async function GET() {
  return ok({
    packages: PACKAGES,
    options: PRICE_OPTIONS,
    userMemberships: getMemberships(),
  });
}
