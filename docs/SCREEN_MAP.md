# Elan Pilates — Screen Map

Every screen, its sections/components, and the API calls it makes. Endpoints
reference the Elan internal mock REST surface (`API_DOCUMENTATION.md`).

---

## Splash

| Section | Component | API |
|---|---|---|
| Logotype / fade-in | `SplashScreen` | `POST /api/notifications` (device register), `GET /api/branch` |

## Auth — Login

| Section | Component | API |
|---|---|---|
| Email/phone + password | `LoginForm` | `POST /api/auth/login` (target) |
| Request OTP / forgot link | `OtpRequest` | `POST /api/auth/otp` (target) |

## Auth — Signup

| Section | Component | API |
|---|---|---|
| Name, contact, password | `SignupForm` | `POST /api/auth/signup` (target) |
| OTP verify | `OtpVerify` | `POST /api/auth/verify` (target) |

> Auth endpoints are inferred/target (see `AUTHENTICATION.md`); the mock treats
> the seeded member as already authenticated.

---

## Tab 1 — Home (`/home`)

| Section | Component | API |
|---|---|---|
| Greeting + branch | `HomeHeader` | `GET /api/branch`, `GET /api/profile` |
| Wallet pill (SAR) | `WalletPill` | `GET /api/wallet` |
| Active membership / credits | `CreditCard` | `GET /api/memberships` |
| Today's classes | `TodayClasses` → `ClassCard[]` | `GET /api/schedule?from=today&to=today` |
| Notifications badge | `NotificationBell` | `GET /api/notifications` |
| Quick actions | `QuickActions` | — (nav only) |

## Tab 2 — Classes / Schedule (`/classes`)

| Section | Component | API |
|---|---|---|
| Day strip | `ScheduleStrip` | — (drives query) |
| Class list | `ClassList` → `ClassCard[]` | `GET /api/schedule?from=<day>&to=<day>` |
| Status / capacity hint | `CapacityMeter`, `StatusBadge` | — (derived) |

### Class details (`/classes/[instanceKey]`)

| Section | Component | API |
|---|---|---|
| Hero (title, time, room, note) | `ClassHero` | `GET /api/classes/[instanceKey]` |
| Capacity meter | `CapacityMeter` | — (from class) |
| Instructor card | `TrainerCard` | included in `GET /api/classes/[instanceKey]` (or `GET /api/trainers/[key]`) |
| Book / Join waitlist CTA | `BookButton` | `POST /api/bookings` |

## Tab 3 — Memberships (`/memberships`)

| Section | Component | API |
|---|---|---|
| Active membership summary | `ActiveMembership` | `GET /api/memberships` |
| Package tiers | `PackageList` → `PackageCard[]` | `GET /api/packages` |
| Validity options per package | `ValidityOption[]` | `GET /api/packages` (options) |

### Checkout (`/memberships/checkout`)

| Section | Component | API |
|---|---|---|
| Order summary (sessions, validity, amount) | `OrderSummary` | — (from selection) |
| Use-wallet toggle | `WalletToggle` | `GET /api/wallet` |
| Pay / activate | `CheckoutButton` | `POST /api/checkout` |

## Tab 4 — Records (`/records`)

| Section | Component | API |
|---|---|---|
| Sub-tabs | `RecordsTabs` | — |
| Upcoming list | `BookingList` | `GET /api/bookings?type=1` |
| Past list | `BookingList` | `GET /api/bookings?type=3` |
| Waitlist list | `BookingList` | `GET /api/bookings?type=4` |
| Cancel action | `CancelDialog` | `POST /api/bookings/cancel` |

## Tab 5 — Profile (`/profile`)

| Section | Component | API |
|---|---|---|
| Personal info | `ProfileCard` | `GET /api/profile` |
| Measurements | `MeasurementsCard` | `GET /api/measurements` |
| Notifications feed | `NotificationList` | `GET /api/notifications`, `POST /api/notifications` (markRead) |
| Language toggle | `LocaleSwitch` | — (locale store) |
| Sign out | `SignOutButton` | `POST /api/auth/logout` (target) |

---

## Shared states

Every list/detail screen implements **loading**, **error**, and **empty** states
(skeletons for loading, friendly editorial copy for empty, retry for error).
