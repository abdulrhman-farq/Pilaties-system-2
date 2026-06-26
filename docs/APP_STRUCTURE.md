# Elan Pilates — App Structure

> Elan Pilates is a luxury, women-only boutique Pilates studio app: Reformer,
> Tower, Sculpt and Mat classes booked through a calm, editorial mobile-first
> experience. This document describes the application's clean-architecture
> layout, tech stack and navigation.

---

## 1. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Next.js 14** (App Router) | React Server Components + route handlers |
| Language | **TypeScript** (strict) | Shared domain types in `src/lib/types.ts` |
| Styling | **Tailwind CSS** | Quiet-luxury palette (warm sand, rose, gold) |
| Animation | **Framer Motion** | Page transitions, sheet/modal motion |
| Client state | **Zustand** | Session, branch, locale, cart/checkout (see `STATE_MANAGEMENT.md`) |
| Data source | **Mock API** under `/api/*` | In-memory store; swappable for Postgres/Supabase |
| Testing | **Vitest** | Unit tests for business logic |
| Lint | **ESLint** (`eslint-config-next`) | |

The source backend (`api.tamarran.com`) is **not** used. We mirror only the
data shapes and business logic in our own mock REST layer so the data layer is
swappable for a real PostgreSQL/Supabase backend later (see `DATABASE_SCHEMA.md`).

---

## 2. Clean Architecture Layout

The codebase is organized into four conceptual layers. The data layer (domain +
infrastructure-mock) is implemented today; the presentation and application
layers are the target structure being built on top of it.

```
src/
├── app/                         # PRESENTATION — Next.js App Router
│   ├── layout.tsx               #   Root layout (fonts, providers, RTL/LTR)
│   ├── globals.css              #   Tailwind base + design tokens  [implemented]
│   ├── (auth)/                  #   Auth route group
│   │   ├── login/
│   │   ├── signup/
│   │   └── forgot-password/
│   ├── (app)/                   #   Authenticated app shell (bottom tabs)
│   │   ├── layout.tsx           #     Bottom-tab nav shell
│   │   ├── home/                #     Tab 1 — Home dashboard
│   │   ├── classes/             #     Tab 2 — Schedule + class details
│   │   │   └── [instanceKey]/
│   │   ├── memberships/         #     Tab 3 — Packages + checkout
│   │   │   └── checkout/
│   │   ├── records/             #     Tab 4 — Bookings (upcoming/past/waitlist)
│   │   └── profile/             #     Tab 5 — Profile, measurements, notifications
│   └── api/                     # INFRASTRUCTURE — mock REST route handlers
│       ├── profile/route.ts
│       ├── wallet/route.ts
│       ├── branch/route.ts
│       ├── schedule/route.ts
│       ├── classes/[instanceKey]/route.ts
│       ├── trainers/[key]/route.ts
│       ├── packages/route.ts
│       ├── bookings/route.ts
│       ├── bookings/cancel/route.ts
│       ├── checkout/route.ts
│       ├── memberships/route.ts
│       ├── measurements/route.ts
│       └── notifications/route.ts
│
├── components/                  # PRESENTATION — reusable UI
│   ├── icons.tsx                #   [implemented] icon set
│   ├── ui/                      #   Buttons, cards, sheets, tabs, badges
│   ├── class/                  #   ClassCard, ScheduleStrip, CapacityMeter
│   ├── membership/             #   PackageCard, ValidityOption, CreditMeter
│   └── booking/                #   BookingRow, StatusBadge, CancelDialog
│
├── lib/
│   ├── types.ts                 # DOMAIN — entity models  [implemented]
│   ├── format.ts                # DOMAIN — SAR/date/time formatting  [implemented]
│   ├── mock/                    # INFRASTRUCTURE (mock) — swappable data layer
│   │   ├── data.ts              #   [implemented] seed dataset
│   │   ├── schedule.ts          #   [implemented] deterministic schedule generator
│   │   └── store.ts             #   [implemented] in-memory mutable store + rules
│   ├── api/                     # APPLICATION — typed client + fetch hooks
│   └── stores/                  # APPLICATION — Zustand stores
│
└── (config) next.config, tailwind.config, tsconfig, postcss
```

### Layer responsibilities

| Layer | Folder(s) | Responsibility |
|---|---|---|
| **Presentation** | `app/`, `components/` | Screens, layouts, UI components, navigation, motion |
| **Application** | `lib/api/`, `lib/stores/` | Data-fetching hooks, client state, view orchestration |
| **Domain** | `lib/types.ts`, `lib/format.ts` | Entities and pure formatting/rules helpers |
| **Infrastructure** | `app/api/`, `lib/mock/` | Mock REST handlers + in-memory store (swap for Postgres) |

The key design property: **business rules live in the data layer**
(`lib/mock/store.ts`) and are exposed only through the `/api/*` REST surface.
Swapping the mock for a real Postgres/Supabase backend means replacing
`lib/mock/*` and the `app/api/*` handlers — the presentation and application
layers are unaffected.

---

## 3. Navigation Tree

The authenticated app is a **5-tab bottom navigation** shell. Splash and auth
sit outside the tab shell.

```
Splash  (device registration, branch resolution)
  │
Auth ─ Login / Signup / Forgot Password / OTP
  │
App Shell (bottom tabs)
 ├── 1. Home        /home
 │      └── Wallet · Active membership · Today's classes · Quick actions
 ├── 2. Classes     /classes
 │      ├── Day strip + schedule list
 │      └── Class details            /classes/[instanceKey]
 │            └── Instructor profile, Book / Waitlist
 ├── 3. Memberships /memberships
 │      ├── Package list (Sessions tiers)
 │      └── Checkout                 /memberships/checkout
 ├── 4. Records     /records
 │      └── Tabs: Upcoming · Past · Waitlist  (+ Cancel)
 └── 5. Profile     /profile
        └── Personal info · Measurements · Notifications · Language · Sign out
```

| Tab | Label (EN) | Label (AR) | Icon | Primary screen |
|---|---|---|---|---|
| 1 | Home | الرئيسية | Home | Dashboard |
| 2 | Classes | الحصص | Calendar | Schedule |
| 3 | Memberships | الباقات | Tag | Packages |
| 4 | Records | سجلّي | Ticket | Bookings |
| 5 | Profile | حسابي | User | Profile |

See `SCREEN_MAP.md` for each screen's sections and the API calls it makes.

---

## 4. Bilingual / RTL

- Every text-bearing endpoint carries `language` (`en` | `ar`).
- Root layout sets `dir="rtl"` for Arabic, `dir="ltr"` for English.
- Locale is persisted in the session/locale Zustand store (see `STATE_MANAGEMENT.md`).
- Currency is **SAR** throughout (see `PAYMENTS.md`).
