// App-wide constants. The reference "now" matches the HAR capture moment so the
// generated schedule lines up with the demo data (past vs upcoming classes).

export const NOW_ISO = "2026-06-26T16:07:00";

export const APP = {
  name: "Elan Pilates",
  tagline: "Move with intention",
  currency: "SAR",
  locales: ["en", "ar"] as const,
  apiVersion: "2.3",
};
