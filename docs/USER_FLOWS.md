# Elan Pilates — User Flows

Step-by-step journeys through the app. API calls reference the Elan internal
mock REST surface (`/api/*`, see `API_DOCUMENTATION.md`).

---

## 1. Launch / splash

1. App opens to the splash screen (logotype, soft fade).
2. Register the device for push: `POST /api/notifications` `{ deviceId, ownerKeys }`.
3. Resolve the active branch: `GET /api/branch`.
4. If a session token exists → go to Home. Else → Login.

## 2. Authentication

- **Login**: email/phone + password (or request OTP). On success, store session
  token + member identity, land on Home. See `AUTHENTICATION.md`.
- **Signup**: collect name, phone/email, password, accept terms → OTP verify →
  profile bootstrap → Home.
- **Forgot password**: request reset → OTP/email link → set new password → Login.

## 3. Home dashboard

1. Load in parallel:
   - `GET /api/wallet` → balance pill (SAR)
   - `GET /api/memberships` → active package + credits remaining (7/12)
   - `GET /api/schedule?from=<today>&to=<today>` → today's classes
   - `GET /api/notifications` → unread badge
2. Tapping a today's class → Class details. Tapping "credits" → Memberships.

## 4. Browse schedule

1. Open the **Classes** tab.
2. A horizontal day strip lets the member pick a date (default = today).
3. `GET /api/schedule?from=<day>&to=<day>` returns that day's instances.
4. Each row shows time, title, instructor, room, and a capacity/status hint:
   - **Open** → bookable
   - **Full** → "Join waitlist"
   - **Expired** → greyed, not actionable
   - **Members** badge if `isMemberOnly`.

## 5. Class details

1. Tap a class → `GET /api/classes/[instanceKey]` (class + instructor).
2. Screen shows: title, date/time range, duration, room, note, capacity meter
   (`booked` / `capacity`), and the instructor card (name, specialty, HTML bio).
3. Primary CTA depends on status (see flow 6 / 7).

## 6. Booking a class (with credit)

1. From class details, tap **Book**.
2. `POST /api/bookings { instanceKey }`.
3. The server runs the booking pipeline (`BUSINESS_RULES.md` §6):
   - `booked` → success sheet "Your class is confirmed"; 1 credit consumed;
     credits counter updates; booking appears under Records → Upcoming.
   - `no-credit` → prompt to buy a package (deep-link to Memberships).
   - `member-only` → prompt to buy a package.
   - `not-open` / `expired` / `already-booked` → inline error message.

## 7. Joining a waitlist

1. If the class is **Full**, the CTA reads **Join waitlist**.
2. `POST /api/bookings { instanceKey }` → returns code `waitlisted`.
3. A waitlist entry (`bucket = 4`, not approved) appears under Records → Waitlist.
4. If a seat frees, the member is promoted (see `WAITLIST.md`).

## 8. Buy a package / checkout

1. Open the **Memberships** tab → `GET /api/packages` (packages + price options).
2. Browse tiers (1 / 6 / 12 / 16 / 24 Sessions), each with a validity-priced
   option (SAR).
3. Select a package + its validity option → Checkout.
4. Review: sessions, validity window, amount, optional **Use wallet** toggle.
5. `POST /api/checkout { serviceKey, optionKey, service, option, sessions, amount, validityDays, useWallet }`.
6. On success: membership activated with credits + validity; wallet reduced by
   `walletUsed`; a "Package activated" notification is created; redirect to Home
   showing new credit balance.

## 9. Cancel a booking

1. Open **Records** → Upcoming → open a booking.
2. Tap **Cancel** → confirm dialog.
3. `POST /api/bookings/cancel { key }`.
4. Booking marked cancelled; if it was a credit booking with a future start,
   1 credit is refunded to the active membership.

## 10. Records (my bookings)

1. Open the **Records** tab; three sub-tabs:
   - Upcoming → `GET /api/bookings?type=1`
   - Past → `GET /api/bookings?type=3`
   - Waitlist → `GET /api/bookings?type=4`
2. Each row: class title, instructor, date/time, status badge, and (upcoming) a
   Cancel action.

## 11. Profile & measurements

1. Open the **Profile** tab → `GET /api/profile`.
2. View/edit personal info (gender, birth date, nationality, weight, height).
3. Measurements card → `GET /api/measurements` → AGE / HEIGHT / WEIGHT / BMI with
   recorded dates.
4. Notifications → `GET /api/notifications`; opening the feed marks read via
   `POST /api/notifications { action: "markRead" }`.
5. Language toggle (EN/AR), sign out.
