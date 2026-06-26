# Elan Pilates — Attendance

The attendance model covers check-in, no-show, and the post-class loop (rating +
body measurements). It is **inferred** from two source signals: the booking
object's `Rate` field and the separate `LatestMeasurements` feed. The mock seeds
attended history but does not yet implement live check-in (target feature).

---

## States

| State | Trigger | Stored as |
|---|---|---|
| Booked (upcoming) | confirmed booking, future start | `bucket=1`, `status=upcoming` |
| Checked in / **Attended** | member checks in at/after start | `checked_in_at` set, `status=attended`, `bucket=3` |
| **No-show** | past start, never checked in | `status=no_show`, `bucket=3` |
| Cancelled | member cancelled before start | `status=cancelled`, `bucket=3` |

(`status` is the richer Postgres model; the mock derives past/cancelled from
`bucket` + `isCancelled` + `start`.)

---

## Check-in

Target flow:
1. At/after `start`, the booking becomes eligible for check-in.
2. Check-in is recorded (staff tap or member QR self-check-in) → sets
   `checked_in_at` and flips status to `attended`.
3. A booking can be checked in only once, only within a window around the class
   time.

## No-show

- A confirmed booking whose class has ended with no check-in → `no_show`.
- Policy hook (target): repeated no-shows may incur a penalty (e.g. credit not
  refunded, or a temporary booking restriction). Not enforced in the mock.

## Post-class loop

- **Rating**: after attendance, the member can rate the class (`rate`, 1–5),
  shown in Records → Past. Seeded demo bookings carry `rate = 5`.
- **Measurements**: members periodically log body measurements
  (`GET /api/measurements`): `AGE`, `HEIGHT`, `WEIGHT`, `BMI` with a recorded
  date. These track progress alongside attendance but are independent of any
  single class.

---

## Attendance vs. credits

- A credit is consumed at **booking time**, not at attendance.
- Attending does **not** change credit balance.
- A no-show does **not** automatically refund the credit (the seat was held);
  only a valid pre-start cancellation refunds (`BUSINESS_RULES.md` §8).

---

## Reporting (target)

The proposed schema supports attendance reporting via `bookings.status`,
`checked_in_at`, and `rate`:
- attendance rate per member / per class / per instructor,
- no-show rate,
- average class rating.

None of these reports exist in the mock yet; the columns are reserved for the
real backend.
