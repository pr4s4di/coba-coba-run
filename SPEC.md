# Coba Coba Run: System Specification

Production-grade demo web application for a Jakarta running event registration and
management platform. "Coba Coba Run" (Indonesian for "Try, try, run") is an
editorial sports event platform. Event date **25 September 2026**, venue **GBK
Plaza Timur, Jakarta**. Race Pack Collection (RPC) **22-24 September 2026** at
**Istora Senayan**.

## 1. Tech Stack

- Next.js 16 (App Router), TypeScript (strict, zero `any`), Tailwind CSS v4
- Zod for all validation
- `localStorage` persistence with an idempotent automatic data seeder
- No external API dependencies; payment and auth are deterministic simulations
- UI copy is natural Indonesian; code, architecture and docs are English

## 2. Routes

| Route | Type | Description |
| --- | --- | --- |
| `/` | Public | Landing page: navbar, hero, RPC section, race categories, footer |
| `/faq` | Public | Running event FAQ |
| `/register` | Public | 4 category cards with live remaining quota from `localStorage` |
| `/register/[category]` | Public | Comprehensive registration form + size chart modal + Midtrans mock |
| `/register/success/[bib]` | Public | Digital E-Ticket, QR code, auto BIB number |
| `/ordal/login` | Public | Admin authentication (demo credentials shown) |
| `/ordal/dashboard` | Admin (guard: `dashboard`) | Summary cards + distribution charts |
| `/ordal/participants` | Admin (guard: `participants`) | Searchable/filterable table, edit modal, E-Ticket modal |
| `/ordal/users` | Admin (guard: `users`, Super Admin) | User management + RBAC permission checklist |
| `/ordal/racepack` | Admin (guard: `racepack`) | Operational desk: quick search + collect toggle |

`/ordal/*` routes render an "Access Restricted" state when the active session
lacks the page permission. Unauthenticated users are redirected to `/ordal/login`.

## 3. Data Model

### 3.1 `localStorage` keys

| Key | Contents |
| --- | --- |
| `coba_run_participants` | `Participant[]` |
| `coba_run_users` | `AdminUser[]` |
| `coba_run_session` | `Session \| null` |
| `coba_run_seeded` | `"true"` once the seeder has run |

### 3.2 TypeScript interfaces

```ts
type CategoryId = "5K" | "10K" | "HM" | "FM";
type Gender = "Laki-laki" | "Perempuan";
type BloodType = "A" | "B" | "AB" | "O";
type JerseySize = "XS" | "S" | "M" | "L" | "XL" | "XXL";
type RacePackStatus = "Collected" | "Not Collected";

interface CategoryMeta {
  id: CategoryId;
  label: string;        // "5K", "10K", "Half Marathon (21K)", "Full Marathon (42K)"
  distanceKm: string;
  flagOff: string;      // "06.00 WIB"
  cot: string;          // cut-off time "02:00"
  price: number;
  quota: number;
  bibPrefix: string;    // "5K" | "10K" | "HM" | "FM"
  bibStart: number;     // 1001 | 2001 | 3001 | 4001
  routeNote: string;
  entitlement: string[];
}

interface Participant {
  id: string;           // crypto.randomUUID()
  bib: string;          // e.g. "10K-2001"
  category: CategoryId;
  fullName: string;
  nik: string;          // exactly 16 digits
  gender: Gender;
  email: string;
  phone: string;        // WhatsApp, e.g. +62812...
  address: string;
  bloodType: BloodType;
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string; // must differ from phone
  jerseySize: JerseySize;
  medicalAnswers: boolean[]; // 5 PAR-Q answers, length 5
  chronicDetails: string;    // free-text for asthma/allergy/medication
  waiverAccepted: boolean;   // must be true
  paymentStatus: "paid";
  racePackStatus: RacePackStatus;
  racePackCollectedAt: string | null; // ISO
  racePackCollector: string | null;   // collector username
  createdAt: string;                  // ISO
}

type Perm = "dashboard" | "participants" | "racepack" | "users";

interface AdminUser {
  id: string;
  username: string;      // lowercase
  password: string;      // plaintext demo credential (simulation only)
  name: string;
  role: "superadmin" | "staff";
  permissions: Perm[];   // superadmin always owns all four
}

interface Session {
  userId: string;
  username: string;
  name: string;
  role: "superadmin" | "staff";
  permissions: Perm[];
  loginAt: string;
}
```

### 3.3 Category catalogue (fixed)

| Category | Flag off | COT | Price | Quota | Bib prefix/start |
| --- | --- | --- | --- | --- | --- |
| 5K | 06.00 WIB | 01:00 | Rp 185.000 | 250 | 5K-1001 |
| 10K | 06.15 WIB | 01:45 | Rp 250.000 | 250 | 10K-2001 |
| Half Marathon (21K) | 05.45 WIB | 03:30 | Rp 420.000 | 250 | HM-3001 |
| Full Marathon (42K) | 04.30 WIB | 07:00 | Rp 620.000 | 250 | FM-4001 |

BIB generation: `bibPrefix` + `-` + (`bibStart` + count of existing registrants in
that category). Remaining quota = `quota` - count of existing registrants.

## 4. Registration form fields (strict Zod)

Personal: fullName (min 3, sanitized), nik (regex `^\d{16}$`), gender, email,
phone (regex `^\+?62\d{8,13}$`), address, bloodType.
Emergency: emergencyName, emergencyRelation, emergencyPhone (must be `not().equal`
to phone).
Apparel: jerseySize (enum).
Medical & PAR-Q: 5 boolean questions + chronicDetails (optional text) +
waiverAccepted must equal true.

## 5. Payment simulation (Midtrans Snap mock)

Modal with tabs: QRIS, Virtual Account BCA, Virtual Account Mandiri, GoPay.
Actions: `GA. Bayar` (Simulasi Bayar Berhasil) confirms payment, persists the
participant, navigates to `/register/success/[bib]`.

## 6. Default accounts (seeded, shown on `/ordal/login`)

| Username | Password | Role | Permissions |
| --- | --- | --- | --- |
| `superadmin` | `superadmin123` | superadmin | all |
| `staffracepack` | `staffracepack123` | staff | `racepack` |

## 7. `data-testid` inventory

Selectors used by Playwright QA. All are stable and unique.

### Public
- `nav-faq`, `nav-register-cta`, `nav-brand`
- `hero-title`, `hero-date`, `hero-venue`, `hero-track`
- `rpc-title`, `rpc-dates`, `rpc-venue`, `rpc-docs`
- `cat-card-5K`, `cat-card-10K`, `cat-card-HM`, `cat-card-FM`
- `cat-5K-flag`, `cat-10K-price`, `cat-HM-cot`, `cat-FM-entitlement`
- `footer-instagram`, `footer-email`, `footer-whatsapp`
- `faq-accordion-0` ... `faq-accordion-N`
- `reg-cat-card-5K`, `reg-cat-card-10K`, `reg-cat-card-HM`, `reg-cat-card-FM`
- `reg-cat-quota-10K`
- `reg-form-name`, `reg-form-nik`, `reg-form-gender-laki`, `reg-form-gender-perempuan`,
  `reg-form-email`, `reg-form-phone`, `reg-form-address`, `reg-form-blood-A`,
  `reg-form-blood-B`, `reg-form-blood-AB`, `reg-form-blood-O`
- `reg-form-emergency-name`, `reg-form-emergency-relation`, `reg-form-emergency-phone`
- `reg-form-jersey-XS` ... `reg-form-jersey-XXL`, `reg-open-sizechart`
- `reg-med-0` ... `reg-med-4` (yes/no radio per question), `reg-form-chronic`
- `sizechart-modal`, `sizechart-modal-close`
- `reg-form-submit`
- `pay-modal`, `pay-tab-qris`, `pay-tab-bca`, `pay-tab-mandiri`, `pay-tab-gopay`,
  `pay-confirm`, `pay-cancel`
- `success-ticket`, `success-bib`, `success-qr`, `success-name`

### Admin
- `admin-login-username`, `admin-login-password`, `admin-login-submit`
- `admin-login-demo-superadmin`, `admin-login-demo-staff`

- `admin-nav-dashboard`, `admin-nav-participants`, `admin-nav-users`, `admin-nav-racepack`,
  `admin-logout`
- `dashboard-total`, `dashboard-gender-laki`, `dashboard-gender-perempuan`,
  `dashboard-cat-5K`, `dashboard-cat-10K`, `dashboard-cat-HM`, `dashboard-cat-FM`,
  `dashboard-pack-collected`, `dashboard-pack-not`

- `participants-search`, `participants-filter-category`, `participants-filter-pack`
- `participant-row-{bib}`
- `participant-view-{bib}`, `participant-edit-{bib}`
- `edit-modal`, `edit-modal-close`, `edit-form-jersey-M`, `edit-form-submit`, `edit-form-error`
- `eticket-modal`, `eticket-close`, `eticket-bib`

- `users-new`, `users-search`
- `user-row-{username}`
- `user-form-username`, `user-form-name`, `user-form-password`, `user-form-role`
- `user-perm-dashboard`, `user-perm-participants`, `user-perm-racepack`, `user-perm-users`
- `user-form-submit`

- `racepack-search`, `racepack-toggle-{bib}`, `racepack-status-{bib}`

### Behaviour
- `restricted-state` (shown for blocked RBAC access)
- `skeleton` (loading state class for data-driven views)

## 8. Non-functional requirements

- Zero em-dash (`\u2014`) anywhere in rendered UI copy; no AI buzzwords.
- Full keyboard navigation (Tab / Enter / Escape) on all interactive elements;
  focus trap within modals.
- WCAG AA contrast on all text.
- All data-driven views have explicit Empty / Loading (skeleton) / Error states.
- No dead `#` links; every link navigates.
- localStorage is read only inside client components after mount (useEffect /
  custom hooks) to guarantee zero hydration mismatch.
