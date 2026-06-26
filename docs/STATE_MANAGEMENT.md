# Elan Pilates — State Management

Client state uses **Zustand** (small, hook-based stores). Server data is fetched
through a thin typed API client that hits the `/api/*` mock surface. The
authoritative mutable state (bookings, credits, wallet) lives **server-side** in
the mock store (`src/lib/mock/store.ts`); Zustand holds only UI/session state and
caches.

---

## Store layout (`src/lib/stores/`)

### 1. `useSessionStore` — session / branch / locale

```ts
interface SessionState {
  token: string | null;            // bearer token (target auth)
  member: Profile | null;          // current member
  branch: Branch | null;           // active branch (branchKey 530)
  locale: "en" | "ar";             // bilingual; drives dir=ltr|rtl
  setSession(token: string, member: Profile): void;
  setBranch(branch: Branch): void;
  setLocale(locale: "en" | "ar"): void;
  signOut(): void;
}
```
- Persisted (token + locale) to `localStorage` / secure storage.
- `locale` toggles document `dir` and the `language` query param on every fetch.

### 2. `useBookingsStore` — bookings + memberships cache

```ts
interface BookingsState {
  upcoming: Booking[];
  past: Booking[];
  waitlist: Booking[];
  memberships: UserMembership[];
  loading: boolean;
  loadBucket(type: 1 | 3 | 4): Promise<void>;       // GET /api/bookings
  loadMemberships(): Promise<void>;                  // GET /api/memberships
  book(instanceKey: number): Promise<BookingResult>; // POST /api/bookings
  cancel(key: number): Promise<BookingResult>;       // POST /api/bookings/cancel
}
```
- After `book` / `cancel` / `checkout`, the affected buckets and `memberships`
  are re-fetched so credit counts stay in sync with the server.

### 3. `useCartStore` — cart / checkout

```ts
interface CartState {
  package: Package | null;
  option: PriceOption | null;
  useWallet: boolean;
  select(pkg: Package, option: PriceOption): void;
  setUseWallet(v: boolean): void;
  clear(): void;
  checkout(): Promise<CheckoutResult>;               // POST /api/checkout
}
```
- Single-item cart (one package + one validity option at a time).
- On successful checkout, clears itself and triggers `useBookingsStore.loadMemberships()`
  and `useWalletStore.refresh()`.

### 4. `useWalletStore` — wallet balance

```ts
interface WalletState {
  balance: number;
  currencyCode: string;
  refresh(): Promise<void>;                          // GET /api/wallet
}
```

### 5. `useNotificationsStore`

```ts
interface NotificationsState {
  items: NotificationItem[];
  unread: number;
  load(): Promise<void>;                             // GET /api/notifications
  markAllRead(): Promise<void>;                      // POST /api/notifications
}
```

---

## Data-fetching approach

- A typed client in `src/lib/api/` wraps `fetch`, injecting `language` (locale)
  and, in the target backend, the `Authorization: Bearer` header.
- Read endpoints are fetched in **React Server Components** where possible
  (Home, schedule, class details) for fast first paint; interactive mutations
  (book/cancel/checkout) run client-side through the Zustand stores.
- Each fetch normalizes the JSON into the domain types from `src/lib/types.ts`.
- **Invalidation**: mutations re-fetch the impacted resources rather than relying
  on optimistic local edits, because the server is the source of truth for
  credits/capacity. (A future migration to React Query / SWR would formalize this
  cache-invalidation pattern.)

## Why server-authoritative

Booking rules (credit consumption, capacity → waitlist, refunds) must be applied
atomically. Keeping them in the mock store / future Postgres — and treating
Zustand as a presentation cache — avoids drift between what the UI shows and what
the data layer enforces.
