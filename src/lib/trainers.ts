// Client-safe trainer lookups. TRAINERS is static, brand-owned data with no
// secrets, so it can be imported directly into client components.

import { TRAINERS } from "@/lib/mock/data";

export function trainerNameByKey(key: number): string {
  return TRAINERS.find((t) => t.key === key)?.displayName ?? "Instructor";
}

export function trainerByKey(key: number) {
  return TRAINERS.find((t) => t.key === key);
}

export { TRAINERS };
