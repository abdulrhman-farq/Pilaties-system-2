// Deterministic schedule generator. Builds class instances per day from templates,
// mirroring the HAR's per-day CustomerMain/list (type=class) responses.

import type { ClassInstance, ClassStatus } from "@/lib/types";
import { CLASS_TEMPLATES } from "./data";

// Start times (minutes from midnight) offered each day — boutique studio cadence
const SLOTS = [540, 600, 780, 840, 1080, 1140]; // 09:00, 10:00, 13:00, 14:00, 18:00, 19:00

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

function isoAt(dateKey: string, minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${dateKey}T${pad(h)}:${pad(m)}:00`;
}

/** dateKey: YYYY-MM-DD */
export function instancesForDay(dateKey: string, nowIso: string): ClassInstance[] {
  const seed = hashStr(dateKey);
  const day = new Date(`${dateKey}T00:00:00`);
  const weekday = day.getDay();
  // Friday (5) is lighter; otherwise a full board
  const slots = weekday === 5 ? SLOTS.slice(0, 3) : SLOTS;

  const now = new Date(nowIso);

  return slots.map((minutes, i) => {
    const tpl = CLASS_TEMPLATES[(seed + i * 7) % CLASS_TEMPLATES.length];
    const instanceKey = (seed % 100000) * 10 + i + 900000;
    const start = new Date(isoAt(dateKey, minutes));
    const end = new Date(start.getTime() + tpl.duration * 60000);
    // Booking opens 14 days before start
    const openDate = new Date(start.getTime() - 14 * 86400000);

    // Deterministic "booked" seats
    const booked = (seed + i * 13) % (tpl.capacity + 1);

    const isExpired = start.getTime() <= now.getTime() ? 1 : 0;
    let status: ClassStatus = "Open";
    if (isExpired) status = "Expired";
    else if (booked >= tpl.capacity) status = "Full";

    return {
      instanceKey,
      serviceKey: tpl.serviceKey,
      activityKey: 5886,
      title: tpl.title,
      description: null,
      color: tpl.color,
      date: `${dateKey}T00:00:00`,
      time: minutes,
      duration: tpl.duration,
      type: "class",
      capacity: tpl.capacity,
      booked,
      isMemberOnly: tpl.isMemberOnly,
      note: tpl.note,
      start: start.toISOString().slice(0, 19),
      end: end.toISOString().slice(0, 19),
      openDate: openDate.toISOString().slice(0, 19),
      status,
      isExpired,
      trainerKey: tpl.trainerKey,
      room: tpl.room,
    };
  });
}

export function instancesBetween(fromKey: string, toKey: string, nowIso: string): ClassInstance[] {
  const out: ClassInstance[] = [];
  const cur = new Date(`${fromKey}T00:00:00`);
  const end = new Date(`${toKey}T00:00:00`);
  let guard = 0;
  while (cur <= end && guard < 60) {
    const key = `${cur.getFullYear()}-${pad(cur.getMonth() + 1)}-${pad(cur.getDate())}`;
    out.push(...instancesForDay(key, nowIso));
    cur.setDate(cur.getDate() + 1);
    guard++;
  }
  return out;
}

export function findInstance(instanceKey: number, nowIso: string): ClassInstance | undefined {
  // search a +/- 30 day window
  const now = new Date(nowIso);
  for (let d = -30; d <= 30; d++) {
    const day = new Date(now.getTime() + d * 86400000);
    const key = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
    const found = instancesForDay(key, nowIso).find((c) => c.instanceKey === instanceKey);
    if (found) return found;
  }
  return undefined;
}
