// Domain models — mirror the structure reverse-engineered from the source HAR
// (see HAR_ANALYSIS.md). Names re-styled for Elan Pilates; shapes preserved.

export type Locale = "en" | "ar";

export type ClassStatus = "Open" | "Expired" | "Full";

/** A scheduled class instance (HAR: CustomerMain/list -> Classes[]) */
export interface ClassInstance {
  instanceKey: number;
  serviceKey: number;
  activityKey: number;
  title: string;
  description: string | null;
  color: string | null;
  /** ISO date (day) */
  date: string;
  /** minutes from midnight */
  time: number;
  duration: number; // minutes
  type: "class" | "event";
  capacity: number;
  booked: number; // seats taken (derived)
  isMemberOnly: boolean;
  note: string;
  start: string; // ISO
  end: string; // ISO
  openDate: string; // ISO — booking opens
  status: ClassStatus;
  isExpired: 0 | 1;
  trainerKey: number;
  room: string;
}

/** Session package (HAR: Memberships[]) */
export interface Package {
  serviceKey: number;
  activityKey: number;
  groupKey: number;
  title: string; // "24 Sessions"
  description: string | null;
  color: string | null;
  maxEnrollmentDays: number;
  sessions: number; // parsed credit count
  action: "checkout";
}

/** Pricing option for a package (HAR: Options[]) */
export interface PriceOption {
  key: number;
  serviceKey: number;
  title: string; // "6 Months Validity"
  service: string; // "24 Sessions"
  amount: number; // SAR
  isVirtual: boolean;
  isWaitingList: 0 | 1;
}

/** A user's booking (HAR: /booking/customer) */
export interface Booking {
  key: number;
  id: string;
  number: string; // BK....
  serviceKey: number;
  service: string;
  option: string;
  trainer: string;
  start: string;
  end: string;
  duration: number;
  quantity: number;
  paidAmount: number;
  outstandingAmount: number;
  currencyCode: string;
  isApproved: boolean;
  isCancelled: boolean;
  isVirtual: boolean;
  points: number;
  location: string;
  address: string;
  area: string;
  country: string;
  rate: number;
  activityName: string;
  companyName: string;
  /** 1 upcoming, 3 history, 4 waitlist */
  bucket: 1 | 3 | 4;
}

/** Instructor (HAR: GetTrainer) */
export interface Trainer {
  key: number;
  name: string;
  displayName: string;
  specialty: string;
  bio: string; // HTML
  gender: "F" | "M";
  photo: string | null;
  color: string | null;
}

/** Active user membership (HAR: UpdateNotificationId response) */
export interface UserMembership {
  ownerKey: number;
  manageBy: string;
  service: string;
  option: string;
  groupKey: number;
  dateFrom: string;
  dateTo: string;
  isActive: boolean;
  points: number; // remaining session credits
  totalPoints: number;
}

/** Profile (HAR: GetProfile) */
export interface Profile {
  id: string;
  name: string;
  email: string;
  phone: string;
  langCode: Locale;
  gender: "F" | "M" | null;
  birthDate: string | null;
  nationality: string | null;
  photo: string | null;
  weight: number | null;
  height: number | null;
}

/** Body measurement (HAR: LatestMeasurements) */
export interface Measurement {
  code: "AGE" | "HEIGHT" | "WEIGHT" | "BMI";
  value: number;
  dateTime: string;
}

export interface Wallet {
  balance: number;
  currencyCode: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
  kind: "booking" | "membership" | "promo" | "reminder";
}

export interface Branch {
  key: number;
  name: string;
  area: string;
  address: string;
  location: string; // lat,lng
}
