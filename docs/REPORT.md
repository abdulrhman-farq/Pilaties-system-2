# Elan Pilates — Reverse-Engineering & Rebuild Report

Executive summary of how the source booking app was reverse-engineered and how
**Elan Pilates** is being rebuilt as an original, branded equivalent.

---

## 1. Objective

Rebuild a boutique Pilates studio booking app — schedule, class booking,
waitlist, session-package memberships, wallet, profile and measurements — under
the original brand **Elan Pilates** (a luxury, women-only studio; quiet-luxury,
warm, editorial identity). We reuse **no** source brand, copy, logo, tokens or
data — only the underlying *structure, schemas, flows and business logic*.

---

## 2. Method

A HAR capture of the source backend was analyzed to recover:

- **API map** — 9 core endpoints (profile, branch key, wallet, the
  `CustomerMain/list` data feed, bookings, waitlist, trainer, measurements,
  device registration). Auth was a Bearer token; several responses were
  Base64-encoded JSON; the platform was multi-tenant.
- **Data models** — ClassInstance, Package, PriceOption, Booking, Trainer,
  UserMembership, Profile, Measurement, Wallet, Notification, Branch.
- **User journeys** — launch -> browse -> details -> book/waitlist -> buy package
  -> records -> profile.
- **Business rules** — 14-day booking window, small capacity -> waitlist,
  credit-per-booking from an active membership, validity windows, member-only
  classes, cancellation refunds, wallet at checkout, branch scope, bilingual.

Findings are recorded in `HAR_ANALYSIS.md`. **Live secrets in the capture (a
bearer token, customer key, a member email) were used only to understand request
structure and were never copied into the project.**

---

## 3. What was rebuilt

- **Original brand & content** — Elan Pilates name, studio (Al Olaya, Riyadh),
  four women instructors with original bios, original package copy, warm palette.
- **Typed domain layer** — `src/lib/types.ts` mirrors the source schemas with
  Elan-styled names.
- **Mock data + schedule generator** — `src/lib/mock/data.ts` (seed catalogue)
  and `src/lib/mock/schedule.ts` (deterministic per-day class instances, 14-day
  open windows, derived capacity).
- **Business-logic store** — `src/lib/mock/store.ts` implements booking,
  waitlist, credit consume/refund, checkout and wallet application with the full
  rule pipeline.
- **Formatting** — `src/lib/format.ts` (SAR currency, time/date, validity labels).

The data layer is intentionally **swappable**: the planned `/api/*` route
handlers and Zustand stores sit on top, and a real PostgreSQL/Supabase backend
can replace `src/lib/mock/*` without touching the UI.

---

## 4. Tech stack

Next.js 14 (App Router) - TypeScript - Tailwind CSS - Framer Motion - Zustand -
Vitest. **Supabase/PostgreSQL is not yet wired up** — the proposed production
schema is documented as the target design in `DATABASE_SCHEMA.md`.

---

## 5. Current state vs. target

| Area | Implemented today | Target |
|---|---|---|
| Domain types | yes (`types.ts`) | — |
| Mock data + schedule | yes (`data.ts`, `schedule.ts`) | — |
| Booking / waitlist / checkout rules | yes (`store.ts`) | — |
| Formatting helpers | yes (`format.ts`) | — |
| `/api/*` route handlers | designed (this doc set) | build on mock store |
| Screens / navigation (5 tabs) | designed | build presentation layer |
| Zustand stores | designed | session/bookings/cart/wallet/notifications |
| Auth (Bearer + refresh + OTP) | designed | wire real auth |
| Postgres/Supabase | not wired | adopt `DATABASE_SCHEMA.md` |
| Live check-in / waitlist promotion / freeze / vouchers | inferred | backend features |

---

## 6. Documentation set

| File | Covers |
|---|---|
| `APP_STRUCTURE.md` | Clean-architecture layout, stack, navigation tree |
| `API_DOCUMENTATION.md` | Source reference + Elan `/api/*` endpoints |
| `DATABASE_SCHEMA.md` | Proposed PostgreSQL schema |
| `BUSINESS_RULES.md` | Booking/membership/waitlist/cancellation/credit rules |
| `USER_FLOWS.md` | Step-by-step journeys |
| `SCREEN_MAP.md` | Screens -> sections -> API calls |
| `STATE_MANAGEMENT.md` | Zustand stores + data fetching |
| `AUTHENTICATION.md` | Auth model, flows, env vars |
| `PAYMENTS.md` | Checkout, wallet, invoices, SAR |
| `BOOKINGS.md` | Booking lifecycle & statuses |
| `MEMBERSHIPS.md` | Packages, credits, validity, renewal, freeze, offers |
| `WAITLIST.md` | Waitlist logic & promotion |
| `ATTENDANCE.md` | Check-in / no-show / attendance |
| `NOTIFICATIONS.md` | Device registration & notification types |
| `REPORT.md` | This summary |

---

## 7. Inconsistencies & open items noticed

1. **`Booking.bucket` vs. `status`** — the mock collapses lifecycle into the
   numeric `bucket` (1/3/4) plus `isCancelled`; the proposed schema adds an
   explicit `status` enum. These should be reconciled when the backend is built.
2. **Wallet seed (360 SAR) equals the 1-Session price (360 SAR)** — convenient
   for demoing a fully-wallet-covered checkout, but note it is a deliberate
   coincidence, not a rule.
3. **Cancellation refund has no cutoff window** — the mock refunds a credit for
   any future-start cancellation; a real policy likely needs a minimum-notice
   window (e.g. no refund within N hours).
4. **Waitlist has no promotion engine yet** — entries are stored as
   `bucket = 4` bookings; FIFO `position` and promotion-on-seat-free are target.
5. **Inferred-only features** — freeze/pause, vouchers/discounts, live check-in,
   no-show penalties, multi-step invoices, and refresh-token rotation are
   designed from indirect signals (`Discounts`, `Voucher`, `Rate`,
   `OutstandingAmount`) and are not in the mock.
6. **`UpdateNotificationId` dual role** — the source returned memberships from the
   device-registration call; Elan splits this so registration returns only
   `{ ok }` and memberships come from `GET /api/memberships`.
7. **Presentation/application layers not yet built** — only the data layer
   exists in code; screens, `/api/*` handlers and Zustand stores in this doc set
   are the agreed design, not yet implemented.
