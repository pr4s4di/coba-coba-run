// Idempotent automatic data seeder.
//
// On first client load it populates `localStorage` with 28 realistic Indonesian
// runner profiles across all four categories plus two default admin accounts.
// It runs at most once, guarded by the `coba_run_seeded` key.

import {
  AdminUser,
  CategoryId,
  JerseySize,
  LS_PARTICIPANTS,
  LS_SEEDED,
  LS_USERS,
  Participant,
  RacePackStatus,
} from "@/lib/types";
import { readStorageJSON, writeStorageJSON } from "@/lib/storage";

interface SeedRow {
  category: CategoryId;
  gender: "Laki-laki" | "Perempuan";
  jersey: JerseySize;
  blood: "A" | "B" | "AB" | "O";
  pack: RacePackStatus;
  chronic: boolean;
}

const FIRST = [
  "Budi", "Sari", "Rizky", "Dewi", "Andi", "Putri", "Fajar", "Lestari",
  "Hendra", "Wulan", "Dimas", "Ratna", "Eko", "Maya", "Yoga", "Citra",
  "Agus", "Intan", "Tono", "Rina", "Gilang", "Melati", "Bayu", "Ayu",
  "Reza", "Sinta", "Irwan", "Nadia",
];
const LAST = [
  "Santoso", "Wijaya", "Pratama", "Kusuma", "Nugroho", "Saputra", "Halim",
  "Setiawan", "Utami", "Rahayu", "Hidayat", "Anggraini", "Susilo", "Pertiwi",
  "Ramadhan", "Wibowo", "Cahyono", "Maharani", "Gunawan", "Nirmala", "Fauzi",
  "Kirana", "Purnomo", "Dewantari", "Arifin", "Larasati", "Subekti", "Puspita",
];

function nikFor(i: number): string {
  // Fabricated 16-digit NIK, deterministic.
  return `3171${String(900000000 + i).padStart(9, "0")}`;
}

function phoneFor(i: number): string {
  return `+62812${String(34000000 + i * 137)}`;
}

function emailFor(i: number, first: string, last: string): string {
  return `${first.toLowerCase()}.${last.toLowerCase()}${i}@contoh.id`;
}

function makeParticipant(row: SeedRow, i: number, idxByCat: Record<CategoryId, number>): Participant {
  const first = FIRST[i];
  const last = LAST[i];
  const createDate = new Date(Date.UTC(2026, 8, 1 + (i % 20), 6, 30, 0)).toISOString();
  const collectedAt = new Date(Date.UTC(2026, 8, 22 + (i % 3), 9, 0, 0)).toISOString();
  const seq = idxByCat[row.category];
  idxByCat[row.category] = seq + 1;
  // BIB prefix per category.
  const bib = `${row.category}-${seq}`;
  return {
    id: `seed-${i}`,
    bib,
    category: row.category,
    fullName: `${first} ${last}`,
    nik: nikFor(i),
    gender: row.gender,
    email: emailFor(i, first, last),
    phone: phoneFor(i),
    address: `Jl. ${last} No. ${10 + (i % 40)}, Jakarta Selatan`,
    bloodType: row.blood,
    emergencyName: i % 2 === 0 ? `Ibu ${last}` : `Bapak ${last}`,
    emergencyRelation: i % 2 === 0 ? "Ibu" : "Ayah",
    emergencyPhone: phoneFor(i + 400),
    jerseySize: row.jersey,
    medicalAnswers: [false, false, false, row.chronic, row.chronic],
    chronicDetails: row.chronic ? "Asma ringan, terkontrol dengan inhaler." : "",
    waiverAccepted: true,
    paymentStatus: "paid",
    racePackStatus: row.pack,
    racePackCollectedAt: row.pack === "Collected" ? collectedAt : null,
    racePackCollector: row.pack === "Collected" ? "staffracepack" : null,
    createdAt: createDate,
  };
}

const SEED_ROWS: SeedRow[] = [
  // 5K (6)
  { category: "5K", gender: "Laki-laki", jersey: "M", blood: "O", pack: "Collected", chronic: false },
  { category: "5K", gender: "Perempuan", jersey: "S", blood: "A", pack: "Collected", chronic: false },
  { category: "5K", gender: "Laki-laki", jersey: "L", blood: "B", pack: "Not Collected", chronic: false },
  { category: "5K", gender: "Perempuan", jersey: "M", blood: "AB", pack: "Not Collected", chronic: false },
  { category: "5K", gender: "Laki-laki", jersey: "S", blood: "O", pack: "Not Collected", chronic: true },
  { category: "5K", gender: "Perempuan", jersey: "XS", blood: "A", pack: "Collected", chronic: false },
  // 10K (8)
  { category: "10K", gender: "Laki-laki", jersey: "L", blood: "A", pack: "Collected", chronic: false },
  { category: "10K", gender: "Perempuan", jersey: "M", blood: "O", pack: "Collected", chronic: false },
  { category: "10K", gender: "Laki-laki", jersey: "XL", blood: "B", pack: "Not Collected", chronic: false },
  { category: "10K", gender: "Perempuan", jersey: "S", blood: "AB", pack: "Not Collected", chronic: false },
  { category: "10K", gender: "Laki-laki", jersey: "M", blood: "O", pack: "Collected", chronic: false },
  { category: "10K", gender: "Perempuan", jersey: "L", blood: "A", pack: "Not Collected", chronic: true },
  { category: "10K", gender: "Laki-laki", jersey: "S", blood: "B", pack: "Not Collected", chronic: false },
  { category: "10K", gender: "Perempuan", jersey: "M", blood: "O", pack: "Collected", chronic: false },
  // HM (8)
  { category: "HM", gender: "Laki-laki", jersey: "L", blood: "O", pack: "Collected", chronic: false },
  { category: "HM", gender: "Perempuan", jersey: "M", blood: "A", pack: "Collected", chronic: false },
  { category: "HM", gender: "Laki-laki", jersey: "M", blood: "B", pack: "Not Collected", chronic: false },
  { category: "HM", gender: "Perempuan", jersey: "S", blood: "AB", pack: "Not Collected", chronic: false },
  { category: "HM", gender: "Laki-laki", jersey: "XL", blood: "O", pack: "Collected", chronic: true },
  { category: "HM", gender: "Perempuan", jersey: "L", blood: "A", pack: "Not Collected", chronic: false },
  { category: "HM", gender: "Laki-laki", jersey: "S", blood: "B", pack: "Collected", chronic: false },
  { category: "HM", gender: "Perempuan", jersey: "XS", blood: "O", pack: "Not Collected", chronic: false },
  // FM (6)
  { category: "FM", gender: "Laki-laki", jersey: "XL", blood: "AB", pack: "Collected", chronic: false },
  { category: "FM", gender: "Perempuan", jersey: "M", blood: "O", pack: "Collected", chronic: false },
  { category: "FM", gender: "Laki-laki", jersey: "L", blood: "A", pack: "Not Collected", chronic: false },
  { category: "FM", gender: "Perempuan", jersey: "L", blood: "B", pack: "Collected", chronic: false },
  { category: "FM", gender: "Laki-laki", jersey: "M", blood: "O", pack: "Not Collected", chronic: true },
  { category: "FM", gender: "Perempuan", jersey: "XXL", blood: "A", pack: "Not Collected", chronic: false },
];

export function seedIfNeeded(): void {
  if (readStorageJSON<string>(LS_SEEDED) === "true") return;

  const idxByCat: Record<CategoryId, number> = {
    "5K": 1001,
    "10K": 2001,
    HM: 3001,
    FM: 4001,
  };

  const participants: Participant[] = SEED_ROWS.map((row, i) =>
    makeParticipant(row, i, idxByCat),
  );

  const users: AdminUser[] = [
    {
      id: "user-superadmin",
      username: "superadmin",
      password: "superadmin123",
      name: "Super Admin",
      role: "superadmin",
      permissions: ["dashboard", "participants", "racepack", "users"],
    },
    {
      id: "user-staffracepack",
      username: "staffracepack",
      password: "staffracepack123",
      name: "Staff Racepack",
      role: "staff",
      permissions: ["racepack"],
    },
  ];

  writeStorageJSON(LS_PARTICIPANTS, participants);
  writeStorageJSON(LS_USERS, users);
  writeStorageJSON(LS_SEEDED, "true");
}
