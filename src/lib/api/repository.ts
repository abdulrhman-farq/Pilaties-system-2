// Repository layer — the single typed surface the UI uses to reach data.
// Swap the `http` implementation (mock REST) for Supabase/real backend here
// without touching any screen. (Clean architecture: infrastructure boundary.)

import { http } from "./client";
import type {
  Booking,
  Branch,
  ClassInstance,
  Measurement,
  NotificationItem,
  Package,
  PriceOption,
  Profile,
  Trainer,
  UserMembership,
  Wallet,
} from "@/lib/types";
import type { BookingResult } from "@/lib/mock/store";

export const repository = {
  branch: () =>
    http.get<{ branch: Branch; customerKey: number; now: string }>("/branch"),

  profile: () =>
    http.get<{ profile: Profile; measurements: Measurement[] }>("/profile"),

  updateProfile: (patch: Partial<Profile>) =>
    http.patch<{ profile: Profile }>("/profile", patch),

  wallet: () => http.get<Wallet>("/wallet"),

  classesBetween: (from: string, to: string) =>
    http.get<{ classes: ClassInstance[] }>(`/classes?from=${from}&to=${to}`),

  classDetail: (instanceKey: number) =>
    http.get<{ instance: ClassInstance; trainer: Trainer | null }>(
      `/classes/${instanceKey}`,
    ),

  trainers: () => http.get<{ trainers: Trainer[] }>("/trainers"),

  trainer: (key: number) =>
    http.get<{ trainer: Trainer; upcoming: ClassInstance[] }>(`/trainers/${key}`),

  memberships: () =>
    http.get<{
      packages: Package[];
      options: PriceOption[];
      userMemberships: UserMembership[];
    }>("/memberships"),

  bookings: (type: 1 | 3 | 4) =>
    http.get<{ bookings: Booking[] }>(`/bookings?type=${type}`),

  book: (instanceKey: number) =>
    http.post<BookingResult>("/bookings", { instanceKey }),

  cancel: (key: number) => http.patch<BookingResult>("/bookings", { key }),

  checkout: (optionKey: number, useWallet: boolean) =>
    http.post<{
      ok: boolean;
      message: string;
      membership?: UserMembership;
      walletUsed: number;
    }>("/checkout", { optionKey, useWallet }),

  notifications: () =>
    http.get<{ notifications: NotificationItem[] }>("/notifications"),

  markNotificationsRead: () =>
    http.post<{ ok: boolean }>("/notifications", { action: "read" }),

  registerDevice: (ownerKeys: number[]) =>
    http.post<{ ok: boolean }>("/notifications", { ownerKeys }),
};

export type Repository = typeof repository;
