import { ok, fail } from "@/lib/api/responses";
import { listBookings, book, cancelBooking } from "@/lib/mock/store";

// Mirrors HAR: GET /booking/customer?type= (1 upcoming, 3 history, 4 waitlist)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = Number(searchParams.get("type") ?? "1");
  const bucket = (type === 3 || type === 4 ? type : 1) as 1 | 3 | 4;
  return ok({ bookings: listBookings(bucket) });
}

// Book a class (consumes a credit, or joins waitlist when full)
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const instanceKey = Number(body.instanceKey);
  if (!instanceKey) return fail("bad-request", "instanceKey is required.");
  const result = book(instanceKey);
  if (!result.ok) return fail(result.code, result.message, 409);
  return ok(result);
}

// Cancel a booking
export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  const key = Number(body.key);
  if (!key) return fail("bad-request", "Booking key is required.");
  const result = cancelBooking(key);
  if (!result.ok) return fail(result.code, result.message, 409);
  return ok(result);
}
