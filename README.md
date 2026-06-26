# Elan Pilates

A boutique women's Pilates studio booking app — _quiet luxury, warm and editorial_.
Book Reformer, Tower and Sculpt classes, manage session packages and credits, join
waitlists, and move with intention.

> **Origin & ethics.** This app was rebuilt by reverse-engineering the *structure,
> data models, flows and business logic* of a third-party studio booking app (from a
> HAR capture) and re-implementing them under an entirely original brand, **Elan
> Pilates**. No source brand names, logos, copy, tokens, cookies or personal data are
> used. See [`HAR_ANALYSIS.md`](./HAR_ANALYSIS.md) and [`docs/`](./docs).

## Tech stack

- **Next.js 14** (App Router) · **TypeScript** (strict) · **Tailwind CSS**
- **Framer Motion** (transitions, sheets, micro-interactions)
- **Zustand** (session, toasts) with `localStorage` persistence
- Internal **mock REST API** (`src/app/api/*`) mirroring the source schemas
- **Vitest** unit tests · PWA manifest · mobile-first, responsive

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run typecheck    # tsc --noEmit (zero errors)
npm run lint         # next lint (zero warnings)
npm test             # vitest (business logic + formatters)
```

## Architecture (clean separation)

```
src/
  app/                 # presentation — routes (auth, app shell, api routes)
  components/          # presentation — UI + domain components
  hooks/               # application — data-fetching (useAsync)
  store/               # application — Zustand stores
  lib/
    api/               # infrastructure — http client + repository (swap point)
    mock/              # infrastructure — mock data, schedule, in-memory store
    types.ts           # domain — entities
    format.ts config.ts trainers.ts
```

The UI talks only to `lib/api/repository.ts`. Swap that single module for Supabase or
a real backend without touching any screen.

## Screens

Splash · Onboarding · Login / Signup / OTP / Forgot · Home · Class calendar · Class
details · Booking & waitlist · Memberships & Summer Offers · Checkout · Records
(Sessions/Cancelled/Waitlist/Membership/Alterations/Payments/Subscriptions) · Wallet
& credits · Trainer profile · Notifications · Profile · Settings · Contact · Help ·
Terms · Privacy.

## Business logic implemented

Booking window (opens ~14 days before class), small-group capacity, credit
consumption from an active package, waitlist when full, member-only classes,
cancellation with refund + late-cancel window, wallet at checkout, package validity /
expiry, branch scope. See [`docs/BUSINESS_RULES.md`](./docs/BUSINESS_RULES.md).

## Notes

- All data is mock and in-memory; the reference "now" is fixed (see `src/lib/config.ts`)
  so the demo schedule lines up. No real payments are processed.
- Supabase/Postgres is **not** wired — the proposed schema is documented as the target
  design in [`docs/DATABASE_SCHEMA.md`](./docs/DATABASE_SCHEMA.md).
