// Formatting helpers — currency (SAR), time-of-day, dates.

export const CURRENCY = "SAR";

const SAR_SYMBOL = "﷼";

export function formatMoney(amount: number): string {
  const n = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
  return `${SAR_SYMBOL} ${n}`;
}

/** minutes-from-midnight -> "9:00 AM" */
export function minutesToLabel(minutes: number): string {
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const ampm = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${ampm}`;
}

export function timeFromIso(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function timeRange(startIso: string, endIso: string): string {
  return `${timeFromIso(startIso)} – ${timeFromIso(endIso)}`;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function weekdayShort(iso: string): string {
  return WEEKDAYS[new Date(iso).getDay()];
}

export function dayNum(iso: string): number {
  return new Date(iso).getDate();
}

export function monthShort(iso: string): string {
  return MONTHS[new Date(iso).getMonth()];
}

export function longDate(iso: string): string {
  const d = new Date(iso);
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, "0")}-${d
    .getDate()
    .toString()
    .padStart(2, "0")}`;
}

export function relativeFromNow(iso: string, nowIso: string): string {
  const diff = new Date(iso).getTime() - new Date(nowIso).getTime();
  const abs = Math.abs(diff);
  const mins = Math.round(abs / 60000);
  const hrs = Math.round(abs / 3600000);
  const days = Math.round(abs / 86400000);
  const sign = diff >= 0 ? "in " : "";
  const suffix = diff >= 0 ? "" : " ago";
  if (mins < 60) return `${sign}${mins} min${suffix}`;
  if (hrs < 24) return `${sign}${hrs} hr${suffix}`;
  return `${sign}${days} day${days === 1 ? "" : "s"}${suffix}`;
}

/** Validity in days -> human label, mirrors HAR option titles */
export function validityLabel(days: number): string {
  if (days % 30 === 0 && days >= 30) {
    const months = days / 30;
    return `${months} Month${months === 1 ? "" : "s"} Validity`;
  }
  return `${days} Days Validity`;
}
