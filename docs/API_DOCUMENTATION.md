# Elan Pilates — API Documentation

This document describes two API surfaces:

1. **Source reference endpoints** — the multi-tenant backend that was
   reverse-engineered (recorded for structural reference only; **not used** by
   Elan Pilates).
2. **Elan internal mock REST API** under `/api/*` — what the app actually calls,
   backed by the in-memory mock store. This surface is designed to be swapped
   for a real PostgreSQL/Supabase backend without touching the UI.

> No real tokens, cookies, keys, or personal data from the source capture are
> reproduced here. All examples are synthetic.

---

## Part A — Source Reference Endpoints (for reference only)

Base host: `api.<source>.com`. Common query params: `v=2.3`,
`language=ar|en`, `provider=<tenant>`. Auth header: `Authorization: bearer <token>`.
Several responses were **Base64-encoded JSON**.

| Method | Path | Purpose | Key params / body |
|---|---|---|---|
| GET | `/Customer/GetProfile` | current user profile | — |
| GET | `/Customer/GetCustomerKey` | resolve customer key for a branch | `branchKey` |
| GET | `/Customer/GetWalletBalance` | wallet credit | `provider` |
| POST | `/CustomerMain/list` | main data feed (classes, memberships, options, bookings) | `filters[]`, `dateFrom`, `dateTo`, `target`, `type` |
| GET | `/booking/customer` | user's bookings | `type` (1 upcoming, 3 history, 4 waitlist), `from`, `size` |
| GET | `/WaitingList/UserList` | waitlist entries | `type=4` |
| GET | `/CustomerMain/GetTrainer` | instructor profile | `trainerKey` |
| POST | `/AdminUserFitness/LatestMeasurements` | latest body measurements | `OwnerKey`, `Filters[]` |
| POST | `/user/UpdateNotificationId` | register device push id; returns user memberships | `ownerKeys[]` |

### `/CustomerMain/list` request shape

```json
{
  "language": "en",
  "dateFrom": "2026-6-30T00:00",
  "dateTo": "2026-7-1T00:00",
  "target": null,
  "filters": [
    { "type": "branch", "key": 530 },
    { "type": "type", "code": "class" }
  ]
}
```

`target` values seen: `null`, `"user-membership"`, `"trainer-upcoming-classes"`,
`"default"`. `filters[].code` values: `class` | `membership` | `event`.

Response envelope (always these keys; arrays may be empty):

```
Classes, Memberships, Options, Discounts, StaffAndResources,
Usage, Bookings, Images, Workouts, UserMemberships
```

---

## Part B — Elan Internal Mock REST API (`/api/*`)

All Elan screens call these route handlers. They are implemented as Next.js
App Router route handlers backed by `src/lib/mock/store.ts` and
`src/lib/mock/schedule.ts`. Responses are plain JSON (no Base64). The mock
treats "now" as a fixed clock (`2026-06-26T16:07:00`) for deterministic demos.

### Conventions

- All responses: `200` on success unless noted.
- Errors return `{ "error": { "code": string, "message": string } }` with an
  appropriate HTTP status.
- A future real backend would require `Authorization: Bearer <token>`; the mock
  treats every request as the single seeded member.

---

### GET `/api/branch`

Resolve the active branch (maps to source `GetCustomerKey`).

**Response 200**
```json
{
  "key": 530,
  "name": "Elan Pilates — Al Olaya Studio",
  "area": "Riyadh",
  "address": "Prince Mohammed Bin Abdulaziz Rd, Al Olaya, Riyadh",
  "location": "24.6951,46.6856"
}
```

---

### GET `/api/profile`

Current member profile (maps to source `GetProfile`).

**Response 200**
```json
{
  "id": "ELN-185276",
  "name": "Member",
  "email": "member@elanpilates.app",
  "phone": "+966 5X XXX XXXX",
  "langCode": "en",
  "gender": "F",
  "birthDate": "1994-04-12",
  "nationality": "Saudi",
  "photo": null,
  "weight": 62,
  "height": 167
}
```

---

### GET `/api/wallet`

Prepaid wallet balance in SAR (maps to source `GetWalletBalance`).

**Response 200**
```json
{ "balance": 360, "currencyCode": "SAR" }
```

---

### GET `/api/schedule`

Class schedule for a date range (maps to source `CustomerMain/list type=class`).

**Query**

| Param | Type | Default | Notes |
|---|---|---|---|
| `from` | `YYYY-MM-DD` | today | inclusive |
| `to` | `YYYY-MM-DD` | `from` | inclusive (max 60-day window) |

**Response 200** — array of `ClassInstance`:
```json
[
  {
    "instanceKey": 912345,
    "serviceKey": 68430,
    "activityKey": 5886,
    "title": "Signature Reformer",
    "description": null,
    "color": "#EBB8A6",
    "date": "2026-06-30T00:00:00",
    "time": 540,
    "duration": 50,
    "type": "class",
    "capacity": 6,
    "booked": 3,
    "isMemberOnly": false,
    "note": "Suitable for all levels.",
    "start": "2026-06-30T09:00:00",
    "end": "2026-06-30T09:50:00",
    "openDate": "2026-06-16T09:00:00",
    "status": "Open",
    "isExpired": 0,
    "trainerKey": 1644,
    "room": "Reformer Studio"
  }
]
```

`status`: `"Open" | "Full" | "Expired"`. `time` is minutes-from-midnight.

---

### GET `/api/classes/[instanceKey]`

Single class instance + resolved instructor.

**Response 200**
```json
{
  "class": { "...ClassInstance": "..." },
  "trainer": {
    "key": 1644, "name": "Lina Haddad", "displayName": "Lina",
    "specialty": "Senior Reformer Instructor", "gender": "F",
    "photo": null, "color": "#EBB8A6", "bio": "<p>...</p>"
  }
}
```

**Errors**: `404 not-found` if the instance is outside the ±30-day window.

---

### GET `/api/trainers/[key]`

Instructor profile (maps to source `GetTrainer`). Bio is HTML.

**Response 200** — `Trainer`. **Errors**: `404 not-found`.

---

### GET `/api/packages`

Session packages + pricing options (maps to source
`CustomerMain/list type=membership`).

**Response 200**
```json
{
  "packages": [
    {
      "serviceKey": 84276, "activityKey": 5884, "groupKey": 4495,
      "title": "24 Sessions", "description": "Our most-loved package — train often, save more.",
      "color": "#FBEAE0", "maxEnrollmentDays": 180, "sessions": 24, "action": "checkout"
    }
  ],
  "options": [
    {
      "key": 123010, "serviceKey": 84276, "title": "6 Months Validity",
      "service": "24 Sessions", "amount": 5990, "isVirtual": false, "isWaitingList": 0
    }
  ]
}
```

---

### GET `/api/memberships`

The member's active/owned memberships and remaining credits (derived from the
source `UpdateNotificationId` response + `CustomerMain/list target=user-membership`).

**Response 200** — array of `UserMembership`:
```json
[
  {
    "ownerKey": 3504, "manageBy": "elan",
    "service": "12 Sessions", "option": "3 Months Validity",
    "groupKey": 4495,
    "dateFrom": "2026-06-01T00:00:00", "dateTo": "2026-09-01T00:00:00",
    "isActive": true, "points": 7, "totalPoints": 12
  }
]
```

---

### GET `/api/bookings`

Member's bookings, bucketed (maps to source `/booking/customer`).

**Query**

| Param | Type | Notes |
|---|---|---|
| `type` | `1` \| `3` \| `4` | 1 = upcoming, 3 = history, 4 = waitlist |
| `from` | int | pagination offset (optional) |
| `size` | int | page size (optional) |

**Response 200** — array of `Booking` (see schema in `BOOKINGS.md`).

---

### POST `/api/bookings`

Book a class (maps to source booking `Action: "checkout"`). Applies all booking
business rules (open window, capacity → waitlist, member-only, credit consume).

**Body**
```json
{ "instanceKey": 912345 }
```

**Response 200**
```json
{
  "ok": true,
  "code": "booked",
  "message": "Your class is confirmed.",
  "booking": { "...Booking": "..." }
}
```

**Result codes** (`ok` false unless noted):

| `code` | `ok` | Meaning | Suggested HTTP |
|---|---|---|---|
| `booked` | true | Confirmed, 1 credit consumed | 200 |
| `waitlisted` | true | Class full → joined waitlist | 200 |
| `no-credit` | false | No active membership credit | 402 |
| `expired` | false | Class already started | 409 |
| `member-only` | false | Needs active membership | 403 |
| `not-open` | false | Before `openDate` | 409 |
| `already-booked` | false | Duplicate booking | 409 |
| `not-found` | false | Unknown instance | 404 |

---

### POST `/api/bookings/cancel`

Cancel a booking (refunds 1 credit if it was a credit booking and still upcoming).

**Body**
```json
{ "key": 4000021 }
```

**Response 200**
```json
{ "ok": true, "code": "booked", "message": "Your booking has been cancelled.", "booking": { "...": "..." } }
```

**Errors**: `404 not-found` (unknown or already-cancelled).

---

### POST `/api/checkout`

Purchase a package → activates a `UserMembership` with credits and a validity
window. Optionally applies wallet balance (maps to source checkout).

**Body**
```json
{
  "serviceKey": 84276,
  "optionKey": 123010,
  "service": "24 Sessions",
  "option": "6 Months Validity",
  "sessions": 24,
  "amount": 5990,
  "validityDays": 180,
  "useWallet": true
}
```

**Response 200**
```json
{
  "ok": true,
  "message": "Package activated.",
  "walletUsed": 360,
  "membership": { "...UserMembership": "..." }
}
```

See `PAYMENTS.md` for the wallet-application math.

---

### GET `/api/measurements`

Latest body measurements (maps to source `LatestMeasurements`).

**Response 200**
```json
[
  { "code": "AGE", "value": 32, "dateTime": "2026-06-26T00:00:00" },
  { "code": "HEIGHT", "value": 167, "dateTime": "2026-06-26T00:00:00" },
  { "code": "WEIGHT", "value": 62, "dateTime": "2026-06-26T00:00:00" },
  { "code": "BMI", "value": 22.2, "dateTime": "2026-06-26T00:00:00" }
]
```

---

### GET `/api/notifications`

In-app notification feed. **Response 200** — array of `NotificationItem`:
```json
[
  { "id": "n1", "title": "Your class is confirmed", "body": "...", "date": "2026-06-26T09:10:00", "read": false, "kind": "booking" }
]
```
`kind`: `booking | membership | promo | reminder`.

### POST `/api/notifications`

Two roles (maps to source `UpdateNotificationId`):
- **Device registration** — register the push token / device id on launch.
- **Mark read** — mark the feed as read.

**Body (register)**
```json
{ "deviceId": "synthetic-device-id", "ownerKeys": [3504] }
```
**Body (mark read)**
```json
{ "action": "markRead" }
```
**Response 200**: `{ "ok": true }`. See `NOTIFICATIONS.md`.

---

## Source → Elan endpoint mapping

| Source endpoint | Elan endpoint |
|---|---|
| `GET /Customer/GetProfile` | `GET /api/profile` |
| `GET /Customer/GetCustomerKey` | `GET /api/branch` |
| `GET /Customer/GetWalletBalance` | `GET /api/wallet` |
| `POST /CustomerMain/list type=class` | `GET /api/schedule` |
| `POST /CustomerMain/list type=membership` | `GET /api/packages` |
| `POST /CustomerMain/list target=user-membership` | `GET /api/memberships` |
| `GET /CustomerMain/GetTrainer` | `GET /api/trainers/[key]` |
| `GET /booking/customer` | `GET /api/bookings` |
| booking `Action:"checkout"` | `POST /api/bookings`, `POST /api/checkout` |
| `GET /WaitingList/UserList` | `GET /api/bookings?type=4` |
| `POST /AdminUserFitness/LatestMeasurements` | `GET /api/measurements` |
| `POST /user/UpdateNotificationId` | `POST /api/notifications` |
