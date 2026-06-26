// Session/app-shell state: auth flag, current branch, locale. Persisted to
// localStorage so the "logged-in" demo state survives reloads.

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Locale } from "@/lib/types";

interface SessionState {
  authed: boolean;
  onboarded: boolean;
  locale: Locale;
  branchKey: number;
  memberName: string;
  login: (name?: string) => void;
  logout: () => void;
  completeOnboarding: () => void;
  setLocale: (l: Locale) => void;
  setBranch: (k: number) => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      authed: false,
      onboarded: false,
      locale: "en",
      branchKey: 530,
      memberName: "Member",
      login: (name) => set({ authed: true, memberName: name ?? "Member" }),
      logout: () => set({ authed: false }),
      completeOnboarding: () => set({ onboarded: true }),
      setLocale: (locale) => set({ locale }),
      setBranch: (branchKey) => set({ branchKey }),
    }),
    { name: "elan-session" },
  ),
);
