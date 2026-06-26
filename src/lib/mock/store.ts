// In-memory mock store (per server process). Holds mutable state: bookings,
// membership credits, wallet, waitlist. Mirrors the HAR business logic:
// booking consumes a credit; full classes go to waitlist; cancellation refunds.

import type { Booking, UserMembership, Wallet } from "@/lib/types";
import {
  USER_MEMBERSHIPS,
  WALLET,
  BRANCH,
  TRAINERS,
  NOTIFICATIONS,
} from "./data";
import { findInstance } from "./schedule";
import type { NotificationItem } from "@/lib/types";
import { NOW_ISO } from "@/lib/config";

interface StoreShape {
  bookings: Booking[];
  memberships: UserMembership[];
  wallet: Wallet;
  notifications: NotificationItem[];
  seeded: boolean;
}

const g = globalThis as unknown as { __elanStore?: StoreShape };

function trainerName(key: number): string {
  return TRAINERS.find((t) => t.key === key)?.displayName ?? "Instructor";
}

function bkNumber(seq: number): string {
  return `BK-ELN-${1000 + seq}`;
}

function seedHistory(): Booking[] {
  // A couple of past + upcoming demo bookings, schema mirrors /booking/customer
  return [
    {
      key: 3038895,
      id: "a7ade1b7-2d6c-4618-bfc3-4d8232947ed2",
      number: bkNumber(15),
      serviceKey: 68430,
      service: "Signature Reformer",
      option: "50 minutes",
      trainer: "Lina",
      start: "2026-06-18T14:00:00",
      end: "2026-06-18T14:50:00",
      duration: 50,
      quantity: 1,
      paidAmount: 0,
      outstandingAmount: 0,
      currencyCode: "SAR",
      isApproved: true,
      isCancelled: false,
      isVirtual: false,
      points: 0,
      location: BRANCH.location,
      address: BRANCH.address,
      area: BRANCH.area,
      country: "Saudi Arabia",
      rate: 5,
      activityName: "Classes — Al Olaya",
      companyName: "Elan Pilates",
      bucket: 3,
    },
    {
      key: 3038412,
      id: "b81c5d22-9f44-4d10-8a31-77251c0a9f01",
      number: bkNumber(9),
      serviceKey: 68553,
      service: "Tower Pilates",
      option: "50 minutes",
      trainer: "Sara",
      start: "2026-06-10T18:00:00",
      end: "2026-06-10T18:50:00",
      duration: 50,
      quantity: 1,
      paidAmount: 0,
      outstandingAmount: 0,
      currencyCode: "SAR",
      isApproved: true,
      isCancelled: false,
      isVirtual: false,
      points: 0,
      location: BRANCH.location,
      address: BRANCH.address,
      area: BRANCH.area,
      country: "Saudi Arabia",
      rate: 5,
      activityName: "Classes — Al Olaya",
      companyName: "Elan Pilates",
      bucket: 3,
    },
  ];
}

function getStore(): StoreShape {
  if (!g.__elanStore) {
    g.__elanStore = {
      bookings: seedHistory(),
      memberships: USER_MEMBERSHIPS.map((m) => ({ ...m })),
      wallet: { ...WALLET },
      notifications: NOTIFICATIONS.map((n) => ({ ...n })),
      seeded: true,
    };
  }
  return g.__elanStore;
}

export function listBookings(bucket: 1 | 3 | 4): Booking[] {
  const s = getStore();
  return s.bookings
    .filter((b) => b.bucket === bucket)
    .sort((a, b) => (a.start < b.start ? 1 : -1));
}

export function getMemberships(): UserMembership[] {
  return getStore().memberships;
}

export function activeMembership(): UserMembership | undefined {
  const now = Date.now();
  return getStore().memberships.find(
    (m) =>
      m.isActive &&
      m.points > 0 &&
      new Date(m.dateFrom).getTime() <= now &&
      new Date(m.dateTo).getTime() >= now,
  );
}

export function getWallet(): Wallet {
  return getStore().wallet;
}

export function getNotifications(): NotificationItem[] {
  return getStore().notifications;
}

export function markNotificationsRead(): void {
  getStore().notifications.forEach((n) => (n.read = true));
}

export interface BookingResult {
  ok: boolean;
  code:
    | "booked"
    | "waitlisted"
    | "no-credit"
    | "expired"
    | "member-only"
    | "not-open"
    | "already-booked"
    | "not-found";
  message: string;
  booking?: Booking;
}

const nowIso = () => NOW_ISO;

export function book(instanceKey: number): BookingResult {
  const s = getStore();
  const inst = findInstance(instanceKey, nowIso());
  if (!inst) return { ok: false, code: "not-found", message: "Class not found." };

  if (inst.isExpired)
    return { ok: false, code: "expired", message: "This class has already taken place." };

  if (new Date(nowIso()) < new Date(inst.openDate))
    return {
      ok: false,
      code: "not-open",
      message: "Booking for this class hasn't opened yet.",
    };

  const already = s.bookings.find(
    (b) => b.serviceKey === inst.serviceKey && b.start === inst.start && !b.isCancelled,
  );
  if (already)
    return { ok: false, code: "already-booked", message: "You're already booked into this class." };

  const membership = activeMembership();
  if (inst.isMemberOnly && !membership)
    return {
      ok: false,
      code: "member-only",
      message: "This class is for members only. Add a package to book.",
    };

  // Full -> waitlist
  if (inst.booked >= inst.capacity) {
    const wl = makeBooking(inst, 4, membership);
    s.bookings.push(wl);
    return { ok: true, code: "waitlisted", message: "Class is full — you've joined the waitlist.", booking: wl };
  }

  // Need a credit
  if (!membership)
    return {
      ok: false,
      code: "no-credit",
      message: "You have no available session credits. Add a package to book.",
    };

  membership.points -= 1;
  if (membership.points <= 0) {
    // keep active flag but no credits
  }
  const booking = makeBooking(inst, 1, membership);
  s.bookings.push(booking);
  return { ok: true, code: "booked", message: "Your class is confirmed.", booking };
}

function makeBooking(
  inst: ReturnType<typeof findInstance> & object,
  bucket: 1 | 3 | 4,
  membership?: UserMembership,
): Booking {
  const s = getStore();
  const seq = s.bookings.length + 20;
  return {
    key: 4000000 + seq,
    id: `elan-${inst.instanceKey}-${seq}`,
    number: bkNumber(seq),
    serviceKey: inst.serviceKey,
    service: inst.title,
    option: `${inst.duration} minutes`,
    trainer: trainerName(inst.trainerKey),
    start: inst.start,
    end: inst.end,
    duration: inst.duration,
    quantity: 1,
    paidAmount: 0,
    outstandingAmount: 0,
    currencyCode: "SAR",
    isApproved: bucket !== 4,
    isCancelled: false,
    isVirtual: false,
    points: membership ? 1 : 0,
    location: BRANCH.location,
    address: BRANCH.address,
    area: BRANCH.area,
    country: "Saudi Arabia",
    rate: 5,
    activityName: "Classes — Al Olaya",
    companyName: "Elan Pilates",
    bucket,
  };
}

export function cancelBooking(key: number): BookingResult {
  const s = getStore();
  const b = s.bookings.find((x) => x.key === key);
  if (!b) return { ok: false, code: "not-found", message: "Booking not found." };
  if (b.isCancelled)
    return { ok: false, code: "not-found", message: "Booking already cancelled." };

  b.isCancelled = true;
  // refund a credit if it was a credit booking and still in the future
  if (b.points > 0 && new Date(b.start) > new Date(nowIso())) {
    const m = getStore().memberships.find((mm) => mm.isActive);
    if (m) m.points += 1;
  }
  return { ok: true, code: "booked", message: "Your booking has been cancelled.", booking: b };
}

export interface CheckoutInput {
  serviceKey: number;
  optionKey: number;
  service: string;
  option: string;
  sessions: number;
  amount: number;
  validityDays: number;
  useWallet: boolean;
}

export function checkout(input: CheckoutInput): {
  ok: boolean;
  message: string;
  membership?: UserMembership;
  walletUsed: number;
} {
  const s = getStore();
  let walletUsed = 0;
  if (input.useWallet && s.wallet.balance > 0) {
    walletUsed = Math.min(s.wallet.balance, input.amount);
    s.wallet.balance -= walletUsed;
  }
  const from = new Date(nowIso());
  const to = new Date(from.getTime() + input.validityDays * 86400000);
  const m: UserMembership = {
    ownerKey: 3504,
    manageBy: "elan",
    service: input.service,
    option: input.option,
    groupKey: 4495,
    dateFrom: from.toISOString().slice(0, 19),
    dateTo: to.toISOString().slice(0, 19),
    isActive: true,
    points: input.sessions,
    totalPoints: input.sessions,
  };
  s.memberships.unshift(m);
  s.notifications.unshift({
    id: `n-${Date.now()}`,
    title: "Package activated",
    body: `Your ${input.service} package is now active with ${input.sessions} credits.`,
    date: nowIso(),
    read: false,
    kind: "membership",
  });
  return { ok: true, message: "Package activated.", membership: m, walletUsed };
}

export function resetStore(): void {
  g.__elanStore = undefined;
}
