# Elan Pilates — Bookings

The booking lifecycle, statuses, and the attendance/check-in model. Booking
logic is implemented in `src/lib/mock/store.ts` and exposed via
`POST /api/bookings`, `POST /api/bookings/cancel`, `GET /api/bookings`.

---

## Booking object

```jsonc
{
  "key": 4000021,
  "id": "elan-912345-21",
  "number": "BK-ELN-1021",
  "serviceKey": 68430,
  "service": "Signature Reformer",
  "option": "50 minutes",
  "trainer": "Lina",
  "start": "2026-06-30T09:00:00",
  "end":   "2026-06-30T09:50:00",
  "duration": 50,
  "quantity": 1,
  "paidAmount": 0,
  "outstandingAmount": 0,
  "currencyCode": "SAR",
  "isApproved": true,        // false while on waitlist
  "isCancelled": false,
  "isVirtual": false,
  "points": 1,               // credits used (1 for a credit booking, 0 otherwise)
  "rate": 5,                 // member rating after attendance
  "activityName": "Classes — Al Olaya",
  "companyName": "Elan Pilates",
  "bucket": 1                // 1 upcoming, 3 history, 4 waitlist
}
```

---

## Buckets & statuses

The source app bucketed bookings via `GET /booking/customer?type=…`:

| `bucket` / `type` | Meaning | Elan endpoint |
|---|---|---|
| `1` | Upcoming (confirmed, future) | `GET /api/bookings?type=1` |
| `3` | History (past / completed / cancelled) | `GET /api/bookings?type=3` |
| `4` | Waitlist (full class, awaiting promotion) | `GET /api/bookings?type=4` |

The richer proposed Postgres model adds an explicit `status` field
(`DATABASE_SCHEMA.md` → `bookings.status`):

| `status` | Bucket | Flags |
|---|---|---|
| `upcoming` | 1 | `isApproved=true`, `isCancelled=false`, future start |
| `attended` | 3 | checked in; `checked_in_at` set |
| `no_show` | 3 | past start, never checked in |
| `cancelled` | 3 | `isCancelled=true` |
| `waitlist` | 4 | `isApproved=false`, awaiting seat |

The current mock derives upcoming/past/cancelled from `bucket` + `isCancelled` +
`start` rather than storing a status string.

---

## Lifecycle

```
            POST /api/bookings
                   │
        ┌──────────┴───────────┐
   class Open                class Full
        │                         │
  has credit? ──no──> rejected   joins waitlist (bucket 4, not approved)
        │ yes                     │  seat frees -> promoted -> upcoming (bucket 1)
   confirmed (bucket 1)           │
        │                         │
   class starts ─────────────────┘
        │
   attended / no_show  (bucket 3)
        │
   (optional) member rating
```

Cancellation can occur from **upcoming** or **waitlist** at any time before start:

```
upcoming ──cancel──> cancelled (bucket 3)   [+1 credit refunded if future credit booking]
waitlist ──cancel──> removed
```

---

## Creating a booking

`POST /api/bookings { instanceKey }` runs the full rule pipeline
(`BUSINESS_RULES.md` §6). Possible result codes:
`booked`, `waitlisted`, `no-credit`, `expired`, `member-only`, `not-open`,
`already-booked`, `not-found`.

- `booked` → 1 credit consumed, `bucket=1`, `isApproved=true`.
- `waitlisted` → `bucket=4`, `isApproved=false`, no credit consumed yet.

## Cancelling a booking

`POST /api/bookings/cancel { key }`:
- Marks `isCancelled=true`.
- **Refund**: if the booking used a credit (`points>0`) and its `start` is still
  in the future, +1 credit returns to the active membership.

---

## Check-in / no-show / attendance

The source exposed `Rate` on bookings (post-class member rating) and a separate
measurements feed, implying an attendance loop. Elan's model
(see `ATTENDANCE.md`):

- **Check-in**: at/after class start, staff (or QR self-check-in) sets
  `checked_in_at` → booking `status = attended`.
- **No-show**: a past booking never checked in → `status = no_show`.
- **Rating**: after attendance, the member may set `rate` (1–5), surfaced in
  History.

The mock seeds two past attended bookings (`bucket=3`, `rate=5`) for demo; it
does not yet implement live check-in (target feature).

---

## Booking numbers

Human-readable reference: `BK-ELN-<seq>` (mock), mirroring the source
`BK…-…` format. Unique per booking.
