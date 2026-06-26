# Implementation Report — Elan Pilates

**Date:** 26 June 2026
**Brand:** Elan Pilates (original identity — quiet luxury, women's boutique Pilates)
**Source understanding:** HAR capture of a third-party studio booking platform.

---

## 1. What was built

A mobile-first, App-Store-grade booking app rebuilt from the *structure, data models,
flows and business logic* reverse-engineered from the supplied HAR file and screenshots
— re-skinned and re-written entirely under the **Elan Pilates** identity. No source
brand, logo, copy, tokens, cookies or personal data were reused.

- **Framework:** Next.js 14 (App Router), TypeScript (strict), Tailwind CSS
- **Motion/state:** Framer Motion, Zustand (persisted)
- **Backend:** internal mock REST API (`src/app/api/*`) mirroring the HAR schemas
- **Tests:** Vitest (business logic + formatters)

### Quality gates (all green)

| Gate | Result |
|---|---|
| `npm run typecheck` | ✅ 0 errors |
| `npm run lint` | ✅ 0 warnings, 0 errors |
| `npm run build` | ✅ 40 routes compiled |
| `npm test` | ✅ 11/11 passing |
| Manual smoke (server + API) | ✅ booking, waitlist, cancel, checkout verified |
| Visual (Playwright) | ✅ Home/Classes/Memberships/Records captured |

---

## 2. HAR reverse-engineering (summary)

Full detail in [`HAR_ANALYSIS.md`](./HAR_ANALYSIS.md) and [`docs/`](./docs).

- **Endpoints found:** `GetProfile`, `GetCustomerKey`, `GetWalletBalance`,
  `CustomerMain/list` (classes / memberships / options / events), `booking/customer`
  (upcoming/history/waitlist), `WaitingList/UserList`, `GetTrainer`,
  `LatestMeasurements`, `UpdateNotificationId`.
- **Auth:** Bearer token; some responses Base64-encoded JSON. **Not reused** — treated
  as sensitive, for structure only.
- **Entities:** classes, packages, price options (SAR), bookings, trainers, user
  memberships (credits), profile, measurements, wallet, notifications, branch.
- **Rules:** booking window (~14 days), small capacity → waitlist, credit consumption,
  member-only classes, cancellation/refund, package validity/expiry, branch scope,
  EN/AR localisation.

---

## 3. Screens delivered

Splash · Onboarding (3 slides) · Login · Signup · OTP · Forgot password · **Home**
(greeting, hero, wallet/credits, calendar CTA, class-level rings, today's classes,
instructors) · **Classes** (branch, month, 14-day rail, class cards) · **Class details**
(hero, info grid, note, instructor, sticky book bar) · **Booking & waitlist** sheet ·
**Memberships** (Session Packages / Summer Offers tabs, active-membership banner) ·
**Checkout** sheet (wallet apply, totals) · **Records** hub → Sessions (Upcoming/Past),
Cancelled, Waiting List, Membership (credit gauge), Alterations (freeze), Pending
Payments, Subscriptions · **Wallet & credits** · **Trainer profile** (bio + upcoming) ·
**Notifications** · **Profile** (+ body measurements) · **Settings** (EN/AR, toggles) ·
**Contact** · **Help** (FAQ) · **Terms** · **Privacy** · **404**.

The layout intentionally mirrors the source app's information architecture (5 bottom
tabs: Home · Classes · Memberships · Records · Profile) while the visual identity is a
fully original quiet-luxury system.

---

## 4. Design system

- **Palette:** Soft Peach Pink, Warm Blush, Honey Oat Beige, Creamy Off-White,
  Champagne Gold accents, Muted Sage, Warm Charcoal text. No neon / hard sport colors.
- **Type:** Fraunces (editorial serif) for headings, Plus Jakarta Sans for UI.
- **Components:** rounded 3xl cards, soft shadows, generous spacing, bottom sheets,
  shimmer skeletons, spring transitions. Loading / error / empty states everywhere.
- Mobile-first; renders as a centered device frame on large screens.

## 5. Business logic (implemented & tested)

Booking consumes a credit; double-booking blocked; expired classes not bookable; full
classes → waitlist; cancellation refunds a future credit (with late-cancel window
messaging); checkout activates a package and applies wallet balance. Covered by
`src/lib/mock/store.test.ts`.

---

## 6. Security

No `Authorization` token, cookie, customer key or member email from the HAR appears in
the codebase. Auth is mocked client-side; any real provider credentials would be
supplied via environment variables (see [`.env.example`](./.env.example)).

## 7. Known scope boundaries (honest notes)

- **Mock backend, not Supabase.** The data layer is intentionally swappable; the
  Postgres schema is documented as target design in `docs/DATABASE_SCHEMA.md` rather
  than provisioned (avoids embedding live keys).
- **In-memory store** resets per server process; the reference "now" is fixed so the
  demo schedule is stable.
- **Inferred features** (freeze/pause engine, waitlist auto-promotion, no-show
  penalties, multi-step invoices, refresh-token rotation, full RTL Arabic mirroring,
  admin/staff console) are documented as target design and surfaced in the UI as
  scaffolding/empty states rather than fully wired flows.
- Next.js 14.2.x carries an upstream advisory addressed only in Next 15; safe for this
  no-secret demo, flagged for a future upgrade.

---

## 8. How to run

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
npm run typecheck && npm run lint && npm test
```
