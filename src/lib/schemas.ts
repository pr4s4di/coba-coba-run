// Zod validation schemas for registration, participant editing, and admin user
// management. All free-text fields are trimmed and HTML markup is rejected.

import { z } from "zod";
import { ALL_PERMS, BloodType, Gender, JerseySize, Perm } from "@/lib/types";

const JERSEY_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
const GENDERS = ["Laki-laki", "Perempuan"] as const;
const BLOOD_TYPES = ["A", "B", "AB", "O"] as const;

function noHTML(value: string): boolean {
  return !/<[^>]*>/i.test(value);
}

const text = (min: number, max = 200) =>
  z
    .string()
    .trim()
    .min(min, { message: "Wajib diisi." })
    .max(max, { message: "Terlalu panjang." })
    .refine(noHTML, { message: "Karakter tidak valid." });

const phoneRegex = /^(?:\+62|0)8\d{8,11}$/;

export const registrationSchema = z
  .object({
    fullName: text(3, 80),
    nik: z.string().regex(/^\d{16}$/, { message: "NIK harus tepat 16 digit angka." }),
    gender: z.enum(GENDERS),
    email: z.string().trim().email({ message: "Format email tidak valid." }).max(120),
    phone: z.string().trim().regex(phoneRegex, { message: "Nomor WhatsApp tidak valid." }),
    address: text(5, 250),
    bloodType: z.enum(BLOOD_TYPES),
    emergencyName: text(2, 80),
    emergencyRelation: text(2, 60),
    emergencyPhone: z.string().trim().regex(phoneRegex, { message: "Nomor darurat tidak valid." }),
    jerseySize: z.enum(JERSEY_SIZES),
    medicalAnswers: z.array(z.boolean()).length(5),
    chronicDetails: z.string().trim().max(300).refine(noHTML).default(""),
    waiverAccepted: z.literal(true),
  })
  .superRefine((data, ctx) => {
    if (data.emergencyPhone === data.phone) {
      ctx.addIssue({
        code: "custom",
        path: ["emergencyPhone"],
        message: "Nomor darurat tidak boleh sama dengan nomor peserta.",
      });
    }
  });

export type RegistrationInput = z.infer<typeof registrationSchema>;

export const participantEditSchema = z.object({
  fullName: text(3, 80),
  gender: z.enum(GENDERS),
  bloodType: z.enum(BLOOD_TYPES),
  phone: z.string().trim().regex(phoneRegex, { message: "Nomor WhatsApp tidak valid." }),
  address: text(5, 250),
  emergencyName: text(2, 80),
  emergencyRelation: text(2, 60),
  emergencyPhone: z.string().trim().regex(phoneRegex, { message: "Nomor darurat tidak valid." }),
  jerseySize: z.enum(JERSEY_SIZES),
  racePackStatus: z.enum(["Collected", "Not Collected"]),
});

export type ParticipantEditInput = z.infer<typeof participantEditSchema>;

export const userCreateSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(24)
    .regex(/^[a-z0-9_]+$/, { message: "Username hanya huruf kecil, angka, dan underscore." }),
  name: text(2, 80),
  password: z.string().min(6, { message: "Kata sandi minimal 6 karakter." }).max(64),
  role: z.enum(["superadmin", "staff"]),
  permissions: z
    .array(z.enum(ALL_PERMS))
    .max(4)
    .transform((v) => {
      const set = new Set<Perm>(v);
      return ALL_PERMS.filter((p) => set.has(p));
    }),
});

export type UserCreateInput = z.infer<typeof userCreateSchema>;

// Re-export the option lists for UI <select>/radio rendering.
export const JERSEY_OPTIONS: JerseySize[] = ["XS", "S", "M", "L", "XL", "XXL"];
export const GENDER_OPTIONS: Gender[] = ["Laki-laki", "Perempuan"];
export const BLOOD_OPTIONS: BloodType[] = ["A", "B", "AB", "O"];
export const PERM_OPTIONS: Perm[] = ALL_PERMS;
