# Elan Pilates — Memberships & Packages

Memberships are **prepaid session packages**: a member buys a bundle of credits
("Sessions") with a validity window, then spends 1 credit per class booking.

---

## Packages (purchasable)

`GET /api/packages` returns packages + their price options. Mock catalogue:

| Package | Sessions | Max enrollment days | Validity option | Amount (SAR) |
|---|---|---|---|---|
| 24 Sessions | 24 | 180 | 6 Months Validity | 5,990 |
| 12 Sessions | 12 | 90 | 3 Months Validity | 3,258 |
| Summer Edition · 16 Sessions | 16 | 90 | 3 Months Validity | 3,500 |
| 6 Sessions | 6 | 30 | 1 Month Validity | 1,783 |
| 1 Session | 1 | 7 | 7 Days Validity | 360 |

- **`sessions`** = credit count granted.
- **`maxEnrollmentDays`** = validity ceiling for the package.
- **Price options** attach a concrete validity window + SAR amount to a package.
  A package may, in principle, have several options (different validity/price);
  the mock ships one option per package.

---

## Owned membership (credit ledger)

After checkout, the member owns a `UserMembership`:

```jsonc
{
  "ownerKey": 3504,
  "manageBy": "elan",
  "service": "12 Sessions",
  "option": "3 Months Validity",
  "groupKey": 4495,
  "dateFrom": "2026-06-01T00:00:00",
  "dateTo":   "2026-09-01T00:00:00",
  "isActive": true,
  "points": 7,          // credits remaining
  "totalPoints": 12     // credits granted
}
```

- `points` decrements by 1 per booking; increments by 1 on a valid cancellation
  refund (`BUSINESS_RULES.md` §3, §8).
- `points` never exceeds `totalPoints` and never goes below 0.

---

## Active vs. expired

A membership is **active** (usable for booking) when **all** hold:
- `isActive = true`
- `points > 0`
- `dateFrom <= now <= dateTo`

When `now > dateTo`, the membership is **expired**: it stops being usable and any
remaining points are forfeited. The source modeled this via `IsActive` flipping
false past the validity window.

---

## Credits & validity by tier

| Sessions | Validity | Effective per-session price (SAR) |
|---|---|---|
| 1 | 7 days | 360 |
| 6 | 30 days | ~297 |
| 12 | 90 days | ~272 |
| 16 (Summer) | 90 days | ~219 |
| 24 | 180 days | ~250 |

Larger bundles reward commitment with lower per-session cost.

---

## Renewal

- No auto-renew in the source/mock. The member re-purchases a package via
  checkout, which creates a **new** membership (`dateFrom = now`).
- Multiple memberships can coexist; the booking logic picks the first one that is
  active and has credits.
- A "X sessions remaining" notification nudges renewal as credits run low /
  validity nears its end.

---

## Freeze / pause (inferred — target)

Not present in the source HAR, but standard for boutique studios and reserved in
the proposed schema (`memberships.frozen_from`, `frozen_to`):

- A member may **freeze** an active membership for a bounded period (e.g. travel).
- While frozen, validity (`dateTo`) is extended by the freeze duration and credits
  cannot be spent.
- Marked as a **target feature**; the mock does not implement freeze today.

---

## Offers / promotions

- **Seasonal packages** (e.g. "Summer Edition · 16 Sessions") are time-limited
  bundles surfaced via a `promo`-kind notification.
- The source response envelope included a **`Discounts`** array and bookings
  carried a **`Voucher`** field, indicating discount-code / promo support. Elan's
  target design supports vouchers at checkout (apply a code → reduce
  `optionAmount` before wallet) — reserved, not yet in the mock.
- `groupKey` clusters related packages/offers (e.g. a seasonal campaign group).
