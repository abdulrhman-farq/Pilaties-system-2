// Mock dataset for Elan Pilates. Schemas mirror the source HAR (HAR_ANALYSIS.md),
// but all names, copy and identity are original to Elan Pilates. No tokens, keys,
// cookies or personal data from the HAR are reused.

import type {
  Branch,
  Package,
  PriceOption,
  Trainer,
  UserMembership,
  Profile,
  Measurement,
  Wallet,
  NotificationItem,
} from "@/lib/types";

export const BRANCH: Branch = {
  key: 530,
  name: "Elan Pilates — Al Olaya Studio",
  area: "Riyadh",
  address: "Prince Mohammed Bin Abdulaziz Rd, Al Olaya, Riyadh",
  location: "24.6951,46.6856",
};

export const CURRENCY = "SAR";

// Instructors — original bios, women-led boutique studio
export const TRAINERS: Trainer[] = [
  {
    key: 1644,
    name: "Lina Haddad",
    displayName: "Lina",
    specialty: "Senior Reformer Instructor",
    gender: "F",
    photo: null,
    color: "#EBB8A6",
    bio: `<p>A certified Reformer Pilates instructor (Comprehensive Levels 1–3) with over a decade of teaching. Lina brings precision, calm and a deep understanding of body mechanics to every session. Her classes are about moving with intention — building strength, length and confidence in equal measure.</p>`,
  },
  {
    key: 1636,
    name: "Maya Al Rashid",
    displayName: "Maya",
    specialty: "Founder · Pilates Instructor",
    gender: "F",
    photo: null,
    color: "#C9A86A",
    bio: `<p>As the founder of Elan, Maya created this space with one purpose: to make intentional movement feel like a ritual. Elan is more than a studio — it is a quiet, considered place to belong, to commit to your wellbeing, and to grow stronger in body and mind.</p>`,
  },
  {
    key: 1650,
    name: "Sara Nasser",
    displayName: "Sara",
    specialty: "Tower & Mat Specialist",
    gender: "F",
    photo: null,
    color: "#D99E89",
    bio: `<p>Sara blends classical Tower work with flowing mat sequences. Her teaching is warm, musical and grounding — designed to leave you taller, looser and more aware of how you move through your day.</p>`,
  },
  {
    key: 1661,
    name: "Noor Khalil",
    displayName: "Noor",
    specialty: "Sculpt & Conditioning",
    gender: "F",
    photo: null,
    color: "#B98F6B",
    bio: `<p>Noor's Sculpt classes layer controlled resistance with breath to build lean, functional strength. Expect focused, full-body work that still feels like self-care.</p>`,
  },
];

// Class templates used by the schedule generator
export interface ClassTemplate {
  serviceKey: number;
  title: string;
  color: string;
  trainerKey: number;
  duration: number;
  capacity: number;
  room: string;
  isMemberOnly: boolean;
  note: string;
}

export const CLASS_TEMPLATES: ClassTemplate[] = [
  { serviceKey: 68430, title: "Signature Reformer", color: "#EBB8A6", trainerKey: 1644, duration: 50, capacity: 6, room: "Reformer Studio", isMemberOnly: false, note: "Suitable for all levels." },
  { serviceKey: 66607, title: "Reformer Flow", color: "#D99E89", trainerKey: 1644, duration: 50, capacity: 6, room: "Reformer Studio", isMemberOnly: false, note: "A flowing, full-body reformer sequence." },
  { serviceKey: 66608, title: "Sculpt Reformer", color: "#C9A86A", trainerKey: 1661, duration: 45, capacity: 6, room: "Reformer Studio", isMemberOnly: false, note: "Resistance-focused sculpting." },
  { serviceKey: 73402, title: "Summer Sculpt", color: "#DEC79A", trainerKey: 1661, duration: 45, capacity: 6, room: "Sculpt Room", isMemberOnly: false, note: "Seasonal conditioning series." },
  { serviceKey: 68553, title: "Tower Pilates", color: "#B98F6B", trainerKey: 1650, duration: 50, capacity: 5, room: "Tower Room", isMemberOnly: false, note: "Classical tower apparatus work." },
  { serviceKey: 68440, title: "Sculpt · Lower Body", color: "#EBB8A6", trainerKey: 1661, duration: 45, capacity: 6, room: "Sculpt Room", isMemberOnly: false, note: "Lower-body focus." },
  { serviceKey: 68441, title: "Sculpt · Upper Body", color: "#D99E89", trainerKey: 1650, duration: 45, capacity: 6, room: "Sculpt Room", isMemberOnly: true, note: "Members only — upper-body focus." },
  { serviceKey: 66601, title: "Private Reformer", color: "#C9A86A", trainerKey: 1644, duration: 55, capacity: 1, room: "Private Suite", isMemberOnly: false, note: "One-to-one private session." },
];

// Session packages (HAR: Memberships[])
export const PACKAGES: Package[] = [
  { serviceKey: 84276, activityKey: 5884, groupKey: 4495, title: "24 Sessions", description: "Our most-loved package — train often, save more.", color: "#FBEAE0", maxEnrollmentDays: 180, sessions: 24, action: "checkout" },
  { serviceKey: 66602, activityKey: 5884, groupKey: 4495, title: "12 Sessions", description: "A season of movement, on your schedule.", color: "#F0E6D6", maxEnrollmentDays: 90, sessions: 12, action: "checkout" },
  { serviceKey: 68930, activityKey: 5884, groupKey: 4495, title: "6 Sessions", description: "Ease into a steady rhythm.", color: "#FBEAE0", maxEnrollmentDays: 30, sessions: 6, action: "checkout" },
  { serviceKey: 74878, activityKey: 5884, groupKey: 5824, title: "Summer Edition · 16 Sessions", description: "Limited seasonal package.", color: "#DEC79A", maxEnrollmentDays: 90, sessions: 16, action: "checkout" },
  { serviceKey: 66601, activityKey: 5884, groupKey: 4495, title: "1 Session", description: "Try a single class, no commitment.", color: "#F0E6D6", maxEnrollmentDays: 7, sessions: 1, action: "checkout" },
];

// Pricing options (HAR: Options[]) — SAR
export const PRICE_OPTIONS: PriceOption[] = [
  { key: 123010, serviceKey: 84276, title: "6 Months Validity", service: "24 Sessions", amount: 5990, isVirtual: false, isWaitingList: 0 },
  { key: 103282, serviceKey: 66602, title: "3 Months Validity", service: "12 Sessions", amount: 3258, isVirtual: false, isWaitingList: 0 },
  { key: 105743, serviceKey: 68930, title: "1 Month Validity", service: "6 Sessions", amount: 1783, isVirtual: false, isWaitingList: 0 },
  { key: 112242, serviceKey: 74878, title: "3 Months Validity", service: "Summer Edition · 16 Sessions", amount: 3500, isVirtual: false, isWaitingList: 0 },
  { key: 103281, serviceKey: 66601, title: "7 Days Validity", service: "1 Session", amount: 360, isVirtual: false, isWaitingList: 0 },
];

export const PROFILE: Profile = {
  id: "ELN-185276",
  name: "Member",
  email: "member@elanpilates.app",
  phone: "+966 5X XXX XXXX",
  langCode: "en",
  gender: "F",
  birthDate: "1994-04-12",
  nationality: "Saudi",
  photo: null,
  weight: 62,
  height: 167,
};

export const MEASUREMENTS: Measurement[] = [
  { code: "AGE", value: 32, dateTime: "2026-06-26T00:00:00" },
  { code: "HEIGHT", value: 167, dateTime: "2026-06-26T00:00:00" },
  { code: "WEIGHT", value: 62, dateTime: "2026-06-26T00:00:00" },
  { code: "BMI", value: 22.2, dateTime: "2026-06-26T00:00:00" },
];

export const WALLET: Wallet = { balance: 360, currencyCode: CURRENCY };

// One active membership so the app shows credits / booking-by-credit flow
export const USER_MEMBERSHIPS: UserMembership[] = [
  {
    ownerKey: 3504,
    manageBy: "elan",
    service: "12 Sessions",
    option: "3 Months Validity",
    groupKey: 4495,
    dateFrom: "2026-06-01T00:00:00",
    dateTo: "2026-09-01T00:00:00",
    isActive: true,
    points: 7,
    totalPoints: 12,
  },
];

export const NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", title: "Your class is confirmed", body: "Signature Reformer with Lina is booked. See you on the mat.", date: "2026-06-26T09:10:00", read: false, kind: "booking" },
  { id: "n2", title: "7 sessions remaining", body: "Your 12 Sessions package is active until 1 Sep 2026.", date: "2026-06-24T12:00:00", read: false, kind: "membership" },
  { id: "n3", title: "Summer Edition is here", body: "16 sculpt-focused sessions, available for a limited time.", date: "2026-06-20T18:30:00", read: true, kind: "promo" },
  { id: "n4", title: "Class reminder", body: "Tower Pilates with Sara starts in 2 hours.", date: "2026-06-19T07:00:00", read: true, kind: "reminder" },
];
