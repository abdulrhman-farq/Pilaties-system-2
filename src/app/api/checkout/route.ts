import { ok, fail } from "@/lib/api/responses";
import { checkout } from "@/lib/mock/store";
import { PACKAGES, PRICE_OPTIONS } from "@/lib/mock/data";

// Checkout a package (HAR action: "checkout"). Activates a membership with credits.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const optionKey = Number(body.optionKey);
  const useWallet = Boolean(body.useWallet);

  const option = PRICE_OPTIONS.find((o) => o.key === optionKey);
  if (!option) return fail("bad-request", "Unknown package option.");
  const pkg = PACKAGES.find((p) => p.serviceKey === option.serviceKey);
  if (!pkg) return fail("bad-request", "Unknown package.");

  const result = checkout({
    serviceKey: option.serviceKey,
    optionKey: option.key,
    service: pkg.title,
    option: option.title,
    sessions: pkg.sessions,
    amount: option.amount,
    validityDays: pkg.maxEnrollmentDays,
    useWallet,
  });
  return ok(result);
}
