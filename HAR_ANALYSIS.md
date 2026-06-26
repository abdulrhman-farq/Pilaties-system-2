# HAR Analysis — Source App Reverse Engineering

> Internal reference document. Produced by analyzing `api.tamarran.com` HAR capture.
> The source app is a white-label fitness/Pilates studio booking application. The
> captured tenant is a women's Pilates studio in Riyadh. **We do not reuse any
> brand name, logo, copy, tokens, or cookies from the source.** This document
> records only *structure, schemas, flows and business logic* so we can rebuild an
> equivalent app under our own brand, **Elan Pilates**.

---

## 1. Application Summary

A mobile booking app for a boutique Pilates studio. Members:

- Browse a **class schedule** (Reformer / Tower / Sculpt style Pilates classes) by day.
- View **class details**, instructor bio, capacity, time, duration.
- **Book** a class (consumes a session credit / requires checkout), join a **waitlist**
  when full, and **cancel** bookings.
- Buy **memberships / session packages** ("1 / 6 / 12 / 24 Sessions") each with a
  **validity window** (7 days → 6 months).
- Track **active memberships**, remaining **package credits**, and **wallet balance**.
- Manage a **profile** (gender, birth date, nationality, weight, height) and
  **body measurements** (age, height, weight).
- Receive **push notifications** (device registration on launch).
- App is **bilingual (Arabic / English)** and branch-scoped (a `branchKey`).

Backend is a multi-tenant platform (`provider`/`ManageBy` = tenant code). Auth is a
**Bearer token**. Responses for several endpoints are **Base64-encoded JSON**.

---

## 2. Page / Screen Map

| Screen | Source signal | Notes |
|---|---|---|
| Splash | app launch, device registration | `POST /user/UpdateNotificationId` on boot |
| Login / Signup | Bearer auth present | account + branch selection (`GetCustomerKey`) |
| Home dashboard | wallet + memberships + today's classes | aggregates several calls |
| Class schedule | `POST /CustomerMain/list` `type=class` per day | day-by-day, `dateFrom/dateTo` |
| Class details | class instance object + `GetTrainer` | capacity, time, instructor |
| Booking flow | `Action: "checkout"` | book / use credit / waitlist |
| My bookings | `GET /booking/customer` `type=1` (upcoming), `type=3` (history), `type=4` (waitlist) | tabs |
| Memberships / Packages | `POST /CustomerMain/list` `type=membership` → Memberships + Options | pricing tiers |
| Checkout | `Action: "checkout"`, `Option.Amount` | wallet / payment |
| Profile | `GET /Customer/GetProfile` | personal info |
| Measurements | `POST /AdminUserFitness/LatestMeasurements` | AGE / HEIGHT / WEIGHT |
| Instructor profile | `GET /CustomerMain/GetTrainer` | bio (HTML), specialty |
| Notifications | device id registration | list of alerts |

---

## 3. API Map

Base host: `api.tamarran.com`. Common query params: `v=2.3`, `language=ar|en`,
`provider=<tenant>`. Auth header: `Authorization: bearer <token>`.

| Method | Path | Purpose | Key params / body |
|---|---|---|---|
| GET | `/Customer/GetProfile` | current user profile | — |
| GET | `/Customer/GetCustomerKey` | resolve customer key for a branch | `branchKey` |
| GET | `/Customer/GetWalletBalance` | wallet credit | `provider` |
| POST | `/CustomerMain/list` | **main data feed** (classes, memberships, options, bookings…) | `filters[]`, `dateFrom`, `dateTo`, `target`, `type` |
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
  "target": null,                // or "user-membership" | "trainer-upcoming-classes" | "default"
  "filters": [
    { "type": "branch", "key": 530 },
    { "type": "type", "code": "class" }   // class | membership | event
  ]
}
```
Response envelope (always these keys, arrays may be empty):
```
Classes, Memberships, Options, Discounts, StaffAndResources,
Usage, Bookings, Images, Workouts, UserMemberships
```

---

## 4. Data Models

### Class instance (`Classes[]`)
```
InstanceKey, Title, Color, ActivityKey, ServiceKey, Date,
Time (minutes from midnight), Type ("class"), Duration (min),
Visibility, GroupKey, IsMemberOnly, Note, Description, Capacity,
VirtualCapacity, Start, End, Status ("Open"|"Expired"),
IsExpired (0|1), OpenDate (booking opens), Action ("checkout")
```

### Membership / Package (`Memberships[]`)
```
ServiceKey, Title ("24 Sessions"|"12 Sessions"|"6 Sessions"|"1 Session"...),
ActivityKey, GroupKey, MemberGroupKey, MaxEnrollmentDays, Color,
Action ("checkout"), Mode, Visibility
```

### Pricing option (`Options[]`)
```
Key, ServiceKey, Title ("6 Months Validity"|"1 Month Validity"...),
Service ("24 Sessions"...), Amount (SAR), InstanceKey, IsVirtual, IsWaitingList
```

### Booking (`/booking/customer`)
```
Key, Id, Number ("BK2509-...-1015"), ServiceKey, Service, Option,
Trainer, Start, End, DateFrom, DateTo, Duration, Quantity,
PaidAmount, OutstandingAmount, Voucher, CurrencyCode ("SAR"),
IsApproved, IsCancelled, IsVirtual, Points, UsedPoints,
Location (lat,lng), Address, Area, Country, AreaCode, Rate,
ActivityKey, ActivityName, CompanyName, GameType, Unit, BeneficiaryName
```

### Instructor / Trainer (`GetTrainer`)
```
Key, Name, DisplayName, Specialty, Bio (HTML), Gender ("F"),
Photo, Color, Schedules[], ClassesBranches[ {Key} ]
```

### User membership (from `UpdateNotificationId`)
```
ManageBy, OwnerKey, Service, Option, BeneficiaryName, BeneficiaryID,
GroupKey, DateFrom, DateTo, IsActive, Points (remaining credits)
```

### Profile (`GetProfile`)
```
Id, LangCode, Gender, BirthDate, Nationality, Photo, Weight, Height
```

### Measurements (`LatestMeasurements`)
```
Measurements: [ { Code ("AGE"|"HEIGHT"|"WEIGHT"), Value, DateTime } ]
```

### Wallet
```
{ balance: number }   // currency SAR
```

---

## 5. User Journeys

1. **Launch** → splash → register device (`UpdateNotificationId`) → resolve branch
   customer key → land on Home (wallet + active membership + today's classes).
2. **Browse schedule** → pick a day → `CustomerMain/list type=class` for that day →
   list classes with time, title, instructor, capacity, Open/Expired status.
3. **Class details** → open instance → see instructor (`GetTrainer`), duration,
   capacity, note → **Book**.
4. **Booking** → if user has credits/active membership → confirm (consume 1 credit).
   If class full → **Join waitlist**. If no credits → **checkout** a package.
5. **Buy membership** → `type=membership` → choose package (Sessions) → choose
   validity Option (Amount) → checkout (wallet / payment) → membership becomes active.
6. **My bookings** → upcoming (`type=1`), history (`type=3`), waitlist (`type=4`);
   cancel an upcoming booking.
7. **Profile** → view/edit personal info + latest measurements.

---

## 6. Business Rules (inferred)

- **Booking window**: each class has an `OpenDate` (≈14 days before start). Booking
  is only allowed between `OpenDate` and `Start`. After `Start` → `Status=Expired`,
  `IsExpired=1`, not bookable.
- **Capacity**: small group classes, `Capacity` (e.g. 5). When seats taken ≥ capacity →
  only **waitlist** is offered.
- **Credits**: booking consumes one session credit from an **active** membership
  (`IsActive`, `Points` > 0, within `DateFrom..DateTo`).
- **Validity**: a package is valid for `MaxEnrollmentDays` / the chosen Option window
  (7 days → 6 months). Expired memberships → `IsActive=false`.
- **Member-only** classes (`IsMemberOnly`) require an active membership.
- **Cancellation**: upcoming, non-cancelled, approved bookings can be cancelled
  (credit returned if within policy window).
- **Wallet**: prepaid balance in SAR can be applied at checkout.
- **Branch scope**: all data filtered by `branchKey`.
- **Bilingual**: every text-bearing call carries `language`; titles localized
  ("24 Sessions" / "24 حصة").

---

## 7. Build Order (what to do first)

1. Design system + brand (palette, typography, components).
2. Mock API layer mirroring the schemas above (classes, memberships, options,
   bookings, trainers, profile, wallet, measurements).
3. Data layer / client + typed models + React Query-style hooks.
4. Core navigation shell (splash → auth → bottom-tab app).
5. Home dashboard.
6. Schedule + class details + booking/waitlist flow.
7. Memberships/packages + checkout.
8. My bookings (tabs) + cancellation.
9. Profile + measurements + notifications.
10. Loading / error / empty states everywhere; responsive mobile-first polish.
11. Lint / typecheck / build / test.

---

## 8. Security Note

The HAR contained a live `Authorization: bearer …` token, customer keys, and a
real member email. **None of these are copied into the app.** They were used only to
understand request/response structure. All credentials in this project are mock.
