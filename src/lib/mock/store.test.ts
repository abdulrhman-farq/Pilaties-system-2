import { describe, it, expect, beforeEach } from "vitest";
import {
  resetStore,
  activeMembership,
  book,
  cancelBooking,
  checkout,
  listBookings,
  getWallet,
} from "./store";
import { instancesForDay } from "./schedule";
import { NOW_ISO } from "@/lib/config";

// Pick a bookable, non-full, future class instance for the given day.
function bookableInstanceKey(): number {
  // A future day within the window
  const future = "2026-06-30";
  const classes = instancesForDay(future, NOW_ISO);
  const open = classes.find((c) => c.isExpired === 0 && c.booked < c.capacity && !c.isMemberOnly);
  if (!open) throw new Error("no bookable instance found");
  return open.instanceKey;
}

describe("membership credits", () => {
  beforeEach(() => resetStore());

  it("starts with an active 12-session membership with 7 credits", () => {
    const m = activeMembership();
    expect(m).toBeDefined();
    expect(m?.points).toBe(7);
  });

  it("booking a class consumes one credit", () => {
    const before = activeMembership()?.points ?? 0;
    const res = book(bookableInstanceKey());
    expect(res.ok).toBe(true);
    expect(res.code).toBe("booked");
    expect(activeMembership()?.points).toBe(before - 1);
  });

  it("prevents double-booking the same class", () => {
    const key = bookableInstanceKey();
    expect(book(key).ok).toBe(true);
    const second = book(key);
    expect(second.ok).toBe(false);
    expect(second.code).toBe("already-booked");
  });

  it("cancelling a future credit booking refunds the credit", () => {
    const before = activeMembership()?.points ?? 0;
    const res = book(bookableInstanceKey());
    expect(activeMembership()?.points).toBe(before - 1);
    const cancel = cancelBooking(res.booking!.key);
    expect(cancel.ok).toBe(true);
    expect(activeMembership()?.points).toBe(before);
  });
});

describe("expired classes", () => {
  beforeEach(() => resetStore());

  it("cannot book a class in the past", () => {
    const past = instancesForDay("2026-06-26", NOW_ISO).find((c) => c.isExpired === 1);
    expect(past).toBeDefined();
    const res = book(past!.instanceKey);
    expect(res.ok).toBe(false);
    expect(res.code).toBe("expired");
  });
});

describe("checkout", () => {
  beforeEach(() => resetStore());

  it("activates a package and applies wallet balance", () => {
    const walletBefore = getWallet().balance;
    // 1 Session option key from data: 103281 (amount 360)
    const res = checkout({
      serviceKey: 66601,
      optionKey: 103281,
      service: "1 Session",
      option: "7 Days Validity",
      sessions: 1,
      amount: 360,
      validityDays: 7,
      useWallet: true,
    });
    expect(res.ok).toBe(true);
    expect(res.membership?.points).toBe(1);
    expect(res.walletUsed).toBe(Math.min(walletBefore, 360));
    expect(getWallet().balance).toBe(walletBefore - res.walletUsed);
  });
});

describe("history seed", () => {
  beforeEach(() => resetStore());
  it("provides past bookings in bucket 3", () => {
    expect(listBookings(3).length).toBeGreaterThanOrEqual(2);
  });
});
