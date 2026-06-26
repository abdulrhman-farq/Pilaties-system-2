# Elan Pilates — Business Rules

These rules govern booking, memberships, waitlist, cancellation, capacity,
validity and credits. They are implemented in `src/lib/mock/store.ts` and
`src/lib/mock/schedule.ts`, and mirror the logic inferred from the source app.

> The mock layer uses a fixed "now" of **`2026-06-26T16:07:00`** so demos are
> deterministic. A real backend would use the wall clock.

---

## 1. Booking window (open date)

- Every class instance has an **`openDate`**, set to **14 days before `start`**.
- A class is bookable only between `openDate` and `start`.
- Before `openDate` → booking rejected with code **`not-open`**.
- At/after `start` → `isExpired = 1`, `status = "Expired"`, booking rejected with
  code **`expired`**.

## 2. Capacity & waitlist

- Classes are small-group: capacity **5–6** (private suite = 1).
- `booked` = seats taken. When **`booked >= capacity`**, `status = "Full"` and the
  class is **not directly bookable** — a booking attempt instead **joins the
  waitlist** (code `waitlisted`, `bucket = 4`, `isApproved = false`).
- See `WAITLIST.md` for promotion.

## 3. Credits (session points)

- A booking consumes **exactly 1 session credit** (`points`) from an **active
  membership**.
- An "active membership" is one where **all** hold:
  - `isActive = true`
  - `points > 0`
  - `dateFrom <= now <= dateTo`
- If no active membership exists at credit time → booking rejected with code
  **`no-credit`** (prompt the member to buy a package).
- On a successful credit booking, the membership's `points` decrements by 1 and
  the booking records `points = 1` (credits used).

## 4. Member-only classes

- A class with **`isMemberOnly = true`** requires an active membership.
- If the member has no active membership → rejected with code **`member-only`**,
  even before the capacity/credit checks.

## 5. Duplicate prevention

- A member cannot hold two active (non-cancelled) bookings for the same
  service at the same start time → code **`already-booked`**.

## 6. Order of checks (booking)

The booking pipeline evaluates in this order (first failure wins):

```
1. instance exists?            else not-found (404)
2. not expired?                else expired (409)
3. now >= openDate?            else not-open (409)
4. not already booked?         else already-booked (409)
5. member-only satisfied?      else member-only (403)
6. capacity available?         if full -> waitlisted (200, ok)
7. has active credit?          else no-credit (402)
8. consume 1 credit -> booked  (200, ok)
```

Note: the **full-class waitlist branch (6) runs before the credit check (7)** —
a member with no credits can still join a waitlist for a full class.

## 7. Validity & expiration

- A package's validity is the chosen **price option** window (`validity_days`),
  bounded by the package's `maxEnrollmentDays`:
  - 1 Session → 7 days
  - 6 Sessions → 1 month (30 days)
  - 12 Sessions → 3 months (90 days)
  - 16 Sessions (Summer Edition) → 3 months
  - 24 Sessions → 6 months (180 days)
- On checkout, the membership is created with `dateFrom = now` and
  `dateTo = now + validity_days`.
- Once `now > dateTo`, the membership is treated as **expired** (no longer
  "active"); remaining points are forfeited (renewal required).

## 8. Cancellation & refunds

- A booking can be cancelled if it exists and is not already cancelled.
- On cancel, `isCancelled = true`.
- **Credit refund**: if the booking consumed a credit (`points > 0`) **and** its
  `start` is still in the future, 1 credit is returned to the active membership.
- Cancelling a past booking, or a non-credit booking, does **not** refund a credit.
- (Inferred policy hook: a real backend may add a cutoff window — e.g. no refund
  if cancelled within N hours of start. The mock refunds for any future start.)

## 9. Wallet at checkout

- The member has a prepaid **wallet** balance in **SAR**.
- At package checkout, if `useWallet` is set and balance > 0, the applied amount
  is `min(walletBalance, optionAmount)`; the balance is reduced by that amount.
- Any remainder is the amount charged to an external method. See `PAYMENTS.md`.

## 10. Branch scope

- All data (classes, packages, bookings, memberships, trainers) is scoped to the
  active **branch** (`branchKey = 530`, Al Olaya Studio). The source resolved a
  per-branch customer key (`GetCustomerKey`).

## 11. Localization

- Every text-bearing call carries `language` (`en` | `ar`). Titles are localized
  (e.g. "24 Sessions" / "24 حصة"). Currency is always SAR.

## 12. Notifications on key events

- Successful checkout creates a `membership`-kind notification ("Package
  activated"). Booking confirmations, reminders and promos are also surfaced in
  the feed. See `NOTIFICATIONS.md`.
