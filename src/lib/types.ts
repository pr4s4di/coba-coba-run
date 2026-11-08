// Core type definitions and the fixed race category catalogue.

export type CategoryId = "5K" | "10K" | "HM" | "FM";
export type Gender = "Laki-laki" | "Perempuan";
export type BloodType = "A" | "B" | "AB" | "O";
export type JerseySize = "XS" | "S" | "M" | "L" | "XL" | "XXL";
export type RacePackStatus = "Collected" | "Not Collected";
export type Perm = "dashboard" | "participants" | "racepack" | "users";
export type Role = "superadmin" | "staff";

export interface CategoryMeta {
  id: CategoryId;
  /** Short label used on cards, e.g. "5K". */
  label: string;
  /** Long descriptive label. */
  name: string;
  distanceKm: string;
  flagOff: string;
  cot: string;
  price: number;
  quota: number;
  bibPrefix: string;
  bibStart: number;
  routeNote: string;
  entitlement: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "5K",
    label: "5K",
    name: "5K",
    distanceKm: "5 km",
    flagOff: "06.00 WIB",
    cot: "01:00",
    price: 185000,
    quota: 250,
    bibPrefix: "5K",
    bibStart: 1001,
    routeNote: "Rute datar lintasan GBK, pas untuk pelari baru.",
    entitlement: ["Medali finisher", "Jersey resmi", "Goodie bag", "E-Ticket digital"],
  },
  {
    id: "10K",
    label: "10K",
    name: "10K",
    distanceKm: "10 km",
    flagOff: "06.15 WIB",
    cot: "01:45",
    price: 250000,
    quota: 250,
    bibPrefix: "10K",
    bibStart: 2001,
    routeNote: "Sekali putaran GBK plus ruas jalan Sudirman pagi.",
    entitlement: ["Medali finisher", "Jersey resmi", "Goodie bag", "E-Ticket digital", "Snack setelah finis"],
  },
  {
    id: "HM",
    label: "HM",
    name: "Half Marathon (21K)",
    distanceKm: "21,1 km",
    flagOff: "05.45 WIB",
    cot: "03:30",
    price: 420000,
    quota: 250,
    bibPrefix: "HM",
    bibStart: 3001,
    routeNote: "Dua putaran, elevasi ringan, ada water station tiap 2,5 km.",
    entitlement: ["Medali finisher", "Jersey resmi", "Goodie bag", "E-Ticket digital", "Finisher jacket", "Spot foto pribadi"],
  },
  {
    id: "FM",
    label: "FM",
    name: "Full Marathon (42K)",
    distanceKm: "42,195 km",
    flagOff: "04.30 WIB",
    cot: "07:00",
    price: 620000,
    quota: 250,
    bibPrefix: "FM",
    bibStart: 4001,
    routeNote: "Rute resmi penuh, elevasi lebih menantang, pacer resmi.",
    entitlement: ["Medali finisher", "Jersey resmi", "Goodie bag", "E-Ticket digital", "Finisher jacket", "Prosesi finis VIP", "Medical recovery zone"],
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, CategoryMeta>;

export interface Participant {
  id: string;
  bib: string;
  category: CategoryId;
  fullName: string;
  nik: string;
  gender: Gender;
  email: string;
  phone: string;
  address: string;
  bloodType: BloodType;
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  jerseySize: JerseySize;
  medicalAnswers: boolean[];
  chronicDetails: string;
  waiverAccepted: boolean;
  paymentStatus: "paid";
  racePackStatus: RacePackStatus;
  racePackCollectedAt: string | null;
  racePackCollector: string | null;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  username: string;
  password: string;
  name: string;
  role: Role;
  permissions: Perm[];
}

export interface Session {
  userId: string;
  username: string;
  name: string;
  role: Role;
  permissions: Perm[];
  loginAt: string;
}

export const ALL_PERMS: Perm[] = ["dashboard", "participants", "racepack", "users"];

// localStorage keys (single source of truth).
export const LS_PARTICIPANTS = "coba_run_participants";
export const LS_USERS = "coba_run_users";
export const LS_SESSION = "coba_run_session";
export const LS_SEEDED = "coba_run_seeded";
