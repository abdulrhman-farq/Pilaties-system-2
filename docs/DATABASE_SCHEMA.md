# Elan Pilates — Database Schema (Proposed PostgreSQL)

> **Status: target design.** The app currently runs on a swappable in-memory
> mock data layer (`src/lib/mock/*`). Supabase/PostgreSQL is **not yet wired
> up**. This schema is the intended production target — when adopted, the
> `/api/*` route handlers would query these tables instead of the mock store,
> with the presentation/application layers unchanged.

Conventions:
- All tables use a UUID surrogate `id` primary key (`gen_random_uuid()`).
- Source integer keys (`instance_key`, `service_key`, `trainer_key`, `owner_key`)
  are preserved as `BIGINT` natural keys / external identifiers for parity.
- Money is `NUMERIC(10,2)`, currency ISO code defaults `'SAR'`.
- Timestamps are `TIMESTAMPTZ`. `created_at` / `updated_at` on every table.
- Soft scoping: nearly everything is **branch-scoped** via `branch_id`.

---

## Entity overview

```
branches ──┬─< trainers
           ├─< class_instances >── trainers
           ├─< packages ──< price_options
           └─< users ──┬─< profiles (1:1)
                        ├─< memberships ──< bookings
                        ├─< bookings >── class_instances
                        ├─< waitlist >── class_instances
                        ├─< payments
                        ├─< wallet (1:1) ──< wallet_transactions
                        ├─< measurements
                        └─< notifications / devices
```

---

## branches

```sql
CREATE TABLE branches (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_key  BIGINT UNIQUE NOT NULL,        -- e.g. 530
  name        TEXT NOT NULL,
  area        TEXT,
  address     TEXT,
  location    TEXT,                           -- "lat,lng"
  timezone    TEXT NOT NULL DEFAULT 'Asia/Riyadh',
  currency    CHAR(3) NOT NULL DEFAULT 'SAR',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

## users

```sql
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id   TEXT UNIQUE,                  -- e.g. "ELN-185276"
  branch_id     UUID NOT NULL REFERENCES branches(id),
  email         CITEXT UNIQUE,
  phone         TEXT UNIQUE,
  password_hash TEXT,                         -- nullable if OTP/SSO only
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_branch ON users(branch_id);
```

## profiles  (1:1 with users)

```sql
CREATE TABLE profiles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT,
  lang_code   TEXT NOT NULL DEFAULT 'en' CHECK (lang_code IN ('en','ar')),
  gender      CHAR(1) CHECK (gender IN ('F','M')),
  birth_date  DATE,
  nationality TEXT,
  photo_url   TEXT,
  weight_kg   NUMERIC(5,2),
  height_cm   NUMERIC(5,2),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

## trainers

```sql
CREATE TABLE trainers (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trainer_key  BIGINT UNIQUE NOT NULL,        -- e.g. 1644
  branch_id    UUID NOT NULL REFERENCES branches(id),
  name         TEXT NOT NULL,
  display_name TEXT,
  specialty    TEXT,
  bio_html     TEXT,
  gender       CHAR(1) CHECK (gender IN ('F','M')),
  photo_url    TEXT,
  color        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_trainers_branch ON trainers(branch_id);
```

## classes  (template / service definition)

```sql
CREATE TABLE classes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_key   BIGINT UNIQUE NOT NULL,       -- e.g. 68430
  branch_id     UUID NOT NULL REFERENCES branches(id),
  activity_key  BIGINT,
  title         TEXT NOT NULL,
  description   TEXT,
  color         TEXT,
  duration_min  INT NOT NULL,
  capacity      INT NOT NULL,
  is_member_only BOOLEAN NOT NULL DEFAULT false,
  room          TEXT,
  note          TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_classes_branch ON classes(branch_id);
```

## class_instances  (scheduled occurrences)

```sql
CREATE TABLE class_instances (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instance_key  BIGINT UNIQUE NOT NULL,
  class_id      UUID NOT NULL REFERENCES classes(id),
  branch_id     UUID NOT NULL REFERENCES branches(id),
  trainer_id    UUID REFERENCES trainers(id),
  starts_at     TIMESTAMPTZ NOT NULL,
  ends_at       TIMESTAMPTZ NOT NULL,
  open_at       TIMESTAMPTZ NOT NULL,         -- booking opens (~14d before start)
  capacity      INT NOT NULL,                 -- snapshot of class capacity
  booked_count  INT NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'Open'
                CHECK (status IN ('Open','Full','Expired')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_instances_branch_start ON class_instances(branch_id, starts_at);
CREATE INDEX idx_instances_trainer ON class_instances(trainer_id);
```

## packages  (purchasable session bundles)

```sql
CREATE TABLE packages (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_key        BIGINT UNIQUE NOT NULL,  -- e.g. 84276
  branch_id          UUID NOT NULL REFERENCES branches(id),
  activity_key       BIGINT,
  group_key          BIGINT,
  title              TEXT NOT NULL,           -- "24 Sessions"
  description        TEXT,
  color              TEXT,
  sessions           INT NOT NULL,            -- credit count
  max_enrollment_days INT NOT NULL,           -- validity ceiling
  is_active          BOOLEAN NOT NULL DEFAULT true,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_packages_branch ON packages(branch_id);
```

## price_options  (validity-priced tiers of a package)

```sql
CREATE TABLE price_options (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  option_key      BIGINT UNIQUE NOT NULL,     -- e.g. 123010
  package_id      UUID NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,              -- "6 Months Validity"
  validity_days   INT NOT NULL,
  amount          NUMERIC(10,2) NOT NULL,     -- SAR
  currency        CHAR(3) NOT NULL DEFAULT 'SAR',
  is_virtual      BOOLEAN NOT NULL DEFAULT false,
  is_waiting_list BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_price_options_package ON price_options(package_id);
```

## memberships  (owned package instances / credit ledgers)

```sql
CREATE TABLE memberships (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_key      BIGINT,                      -- e.g. 3504
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  branch_id      UUID NOT NULL REFERENCES branches(id),
  package_id     UUID REFERENCES packages(id),
  price_option_id UUID REFERENCES price_options(id),
  service_title  TEXT NOT NULL,               -- "12 Sessions"
  option_title   TEXT,                        -- "3 Months Validity"
  group_key      BIGINT,
  total_points   INT NOT NULL,                -- credits granted
  points         INT NOT NULL,                -- credits remaining
  valid_from     TIMESTAMPTZ NOT NULL,
  valid_to       TIMESTAMPTZ NOT NULL,
  is_active      BOOLEAN NOT NULL DEFAULT true,
  frozen_from    TIMESTAMPTZ,                 -- freeze/pause (inferred feature)
  frozen_to      TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT points_non_negative CHECK (points >= 0 AND points <= total_points)
);
CREATE INDEX idx_memberships_user_active ON memberships(user_id, is_active);
CREATE INDEX idx_memberships_validity ON memberships(valid_from, valid_to);
```

## bookings

```sql
CREATE TABLE bookings (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_key       BIGINT UNIQUE,
  number            TEXT UNIQUE,              -- "BK-ELN-1021"
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  branch_id         UUID NOT NULL REFERENCES branches(id),
  class_instance_id UUID NOT NULL REFERENCES class_instances(id),
  membership_id     UUID REFERENCES memberships(id),  -- credit source, nullable
  service_title     TEXT NOT NULL,
  option_title      TEXT,                    -- "50 minutes"
  trainer_name      TEXT,
  starts_at         TIMESTAMPTZ NOT NULL,
  ends_at           TIMESTAMPTZ NOT NULL,
  duration_min      INT,
  quantity          INT NOT NULL DEFAULT 1,
  status            TEXT NOT NULL DEFAULT 'upcoming'
                    CHECK (status IN ('upcoming','attended','no_show','cancelled','waitlist')),
  bucket            SMALLINT NOT NULL DEFAULT 1   -- 1 upcoming, 3 history, 4 waitlist
                    CHECK (bucket IN (1,3,4)),
  points_used       INT NOT NULL DEFAULT 0,   -- credits consumed (1 or 0)
  paid_amount       NUMERIC(10,2) NOT NULL DEFAULT 0,
  outstanding_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  currency          CHAR(3) NOT NULL DEFAULT 'SAR',
  is_approved       BOOLEAN NOT NULL DEFAULT true,
  is_cancelled      BOOLEAN NOT NULL DEFAULT false,
  is_virtual        BOOLEAN NOT NULL DEFAULT false,
  rate              SMALLINT,                 -- post-class member rating 1-5
  checked_in_at     TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_bookings_user_bucket ON bookings(user_id, bucket);
CREATE INDEX idx_bookings_instance ON bookings(class_instance_id);
CREATE UNIQUE INDEX uniq_booking_active
  ON bookings(user_id, class_instance_id) WHERE is_cancelled = false;
```

## waitlist

```sql
CREATE TABLE waitlist (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_instance_id UUID NOT NULL REFERENCES class_instances(id) ON DELETE CASCADE,
  position          INT NOT NULL,            -- FIFO order
  status            TEXT NOT NULL DEFAULT 'waiting'
                    CHECK (status IN ('waiting','promoted','expired','cancelled')),
  promoted_booking_id UUID REFERENCES bookings(id),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, class_instance_id)
);
CREATE INDEX idx_waitlist_instance_pos ON waitlist(class_instance_id, position);
```

## payments

```sql
CREATE TABLE payments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id),
  branch_id       UUID NOT NULL REFERENCES branches(id),
  membership_id   UUID REFERENCES memberships(id),
  price_option_id UUID REFERENCES price_options(id),
  amount          NUMERIC(10,2) NOT NULL,
  wallet_applied  NUMERIC(10,2) NOT NULL DEFAULT 0,
  amount_charged  NUMERIC(10,2) NOT NULL,    -- amount - wallet_applied
  currency        CHAR(3) NOT NULL DEFAULT 'SAR',
  method          TEXT CHECK (method IN ('wallet','card','apple_pay','transfer')),
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','paid','failed','refunded')),
  invoice_number  TEXT UNIQUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_payments_user ON payments(user_id);
```

## wallet  (1:1 with users) + wallet_transactions (ledger)

```sql
CREATE TABLE wallet (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  balance    NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  currency   CHAR(3) NOT NULL DEFAULT 'SAR',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE wallet_transactions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id  UUID NOT NULL REFERENCES wallet(id) ON DELETE CASCADE,
  payment_id UUID REFERENCES payments(id),
  delta      NUMERIC(10,2) NOT NULL,         -- +topup / -spend / +refund
  reason     TEXT NOT NULL,                  -- 'topup'|'checkout'|'refund'
  balance_after NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_wallet_tx_wallet ON wallet_transactions(wallet_id);
```

## measurements

```sql
CREATE TABLE measurements (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code        TEXT NOT NULL CHECK (code IN ('AGE','HEIGHT','WEIGHT','BMI')),
  value       NUMERIC(6,2) NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_measurements_user_code_time ON measurements(user_id, code, recorded_at DESC);
```

## notifications + devices

```sql
CREATE TABLE notifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  body       TEXT,
  kind       TEXT NOT NULL CHECK (kind IN ('booking','membership','promo','reminder')),
  is_read    BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);

CREATE TABLE devices (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_id   TEXT NOT NULL,                  -- push notification id (synthetic)
  platform    TEXT CHECK (platform IN ('ios','android','web')),
  owner_keys  BIGINT[],                       -- from UpdateNotificationId
  last_seen   TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, device_id)
);
```

---

## Notes / parity

- The mock layer flattens some of these (e.g. it stores a `Booking.bucket` and
  derives status; here `status` and `bucket` coexist for richer reporting).
- `wallet_transactions`, `payments`, `waitlist.position`, `frozen_from/to`, and
  `checked_in_at` are **inferred** target columns to support invoices, freeze,
  FIFO waitlist promotion, and attendance — none are explicitly present in the
  source HAR but follow from the documented business rules.
- Row-Level Security (Supabase): every table would be scoped by `user_id` /
  `branch_id` with policies bound to the authenticated session.
