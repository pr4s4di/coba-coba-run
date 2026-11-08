# Coba Coba Run

Production-grade demo web app for a Jakarta running event registration and
management platform. Next.js (App Router), TypeScript, Tailwind CSS v4, Zod,
and `localStorage` persistence with an automatic seeder.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

## Demo accounts (shown on `/ordal/login`)

| Username | Password | Role | Access |
| --- | --- | --- | --- |
| `superadmin` | `superadmin123` | Super Admin | all pages |
| `staffracepack` | `staffracepack123` | Staff | racepack only |

## Scripts

- `npm run dev` – dev server
- `npm run build` / `npm run start` – production build / serve
- `npm run lint` – ESLint
- `npm run test:e2e` – Playwright end-to-end suite

## Key files

- `SPEC.md` / `DESIGN.md` – system spec and design language
- `src/lib/` – types, storage, seeder, auth/RBAC, Zod schemas, hooks
- `src/app/` – public routes (`/`, `/faq`, `/register`, `/register/success/[bib]`)
  and admin routes (`/ordal/*`)
- `tests/coba-run.spec.ts` – E2E tests
- `tailwind.config.ts` / `next.config.ts` – theme tokens and security headers

## Notes

- UI copy is Indonesian; code and docs are English.
- Admin `localStorage` keys: `coba_run_participants`, `coba_run_users`,
  `coba_run_session`, `coba_run_seeded`.
- Security headers (CSP, `X-Frame-Options`, `nosniff`, referrer, permissions)
  are set in `next.config.ts`.
