import { describe, it, expect } from "vitest";
import {
  formatMoney,
  minutesToLabel,
  validityLabel,
  weekdayShort,
  dayNum,
  monthShort,
} from "./format";

describe("formatMoney", () => {
  it("formats SAR with no decimals", () => {
    expect(formatMoney(5990)).toBe("﷼ 5,990");
    expect(formatMoney(360)).toBe("﷼ 360");
  });
});

describe("minutesToLabel", () => {
  it("converts minutes-from-midnight to 12h time", () => {
    expect(minutesToLabel(540)).toBe("9:00 AM");
    expect(minutesToLabel(780)).toBe("1:00 PM");
    expect(minutesToLabel(0)).toBe("12:00 AM");
    expect(minutesToLabel(720)).toBe("12:00 PM");
  });
});

describe("validityLabel", () => {
  it("renders months and days from the source HAR options", () => {
    expect(validityLabel(180)).toBe("6 Months Validity");
    expect(validityLabel(90)).toBe("3 Months Validity");
    expect(validityLabel(30)).toBe("1 Month Validity");
    expect(validityLabel(7)).toBe("7 Days Validity");
  });
});

describe("date helpers", () => {
  it("derives weekday, day number and month", () => {
    const iso = "2026-06-26T09:00:00";
    expect(weekdayShort(iso)).toBe("Fri");
    expect(dayNum(iso)).toBe(26);
    expect(monthShort(iso)).toBe("Jun");
  });
});
