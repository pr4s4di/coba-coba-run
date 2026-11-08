# Coba Coba Run: Design Language

**Liveliness Declaration:**
Reading this as: Sports Event Registration & Management Platform for runners and
event organizers, in a High-Impact Kinetic Athletic Editorial style, dial
ENERGY 3 / RHYTHM 3 / MOTION 2.

## 1. Art direction

Kinetic editorial: oversized condensed display type, diagonal "track lane"
dividers, high contrast, deliberate whitespace from the crowd. The page reads
like a race bib and a results poster, not a generic SaaS dashboard.

## 2. Color system (tokens)

| Token | Hex | Usage |
| --- | --- | --- |
| `--carbon` | `#0B0C10` | Primary background / text on light |
| `--asphalt` | `#1F2833` | Raised surfaces, secondary blocks |
| `--paper` | `#F8F9FA` | Off-white background |
| `--volt` | `#CCFF00` | Primary accent: CTA, highlights, quota bars |
| `--crimson` | `#FF2A54` | Secondary accent: warnings, BIB numbers, live dots |
| `--muted` | `#8A93A6` | Muted text on dark |
| `--line` | `#2A3442` | Borders on dark surfaces |

No blue-to-purple gradients. No neon blobs, sparkles, or robot icons. Accent
usage is intentional and sparse (volt for action, crimson for urgency).

## 3. Typography

- Display: condensed, high-contrast (e.g. Archivo Black / Space Grotesk Bold)
  for hero and section titles, `uppercase` + tight tracking.
- Body: readable sans (Inter / system) at 15-16px, `line-height` 1.6.
- Numerals used in timing (flag-off, COT) rendered in tabular monospace.
- All copy in Indonesian. **Em-dash (U+2014) is forbidden** across all UI copy:
  use commas, periods, colons, parentheses.

## 4. Layout grammar

- Asymmetric editorial bento for the 4 race categories, NOT a 4-column card grid.
  Layout on wide screens: a large feature card (Full Marathon) spanning a 2x2
  block, with the other three categories as varied-height stacked strips,
  ordered by distance so hierarchy is clear (FM > HM > 10K > 5K).
- Diagonal "track" divider strips in volt/crimson between sections.
- Cards get a hard offset border (2px) and a skew/underline kicker label.

## 5. Motion

- MOTION 2 (restrained): subtle hover lifts on interactive cards, `:focus-visible`
  ring in volt, opacity/translate transitions ~150-200ms ease-out. No autoplay,
  no parallax, no marquee. Loading uses skeleton shimmer.

## 6. Component patterns

- `Button` base: solid volt on carbon, hover shifts to crimson; disabled state at
  40% opacity. Full keyboard focus ring.
- `Modal` (size chart, Midtrans, edit, e-ticket): centered dialog, dimmed
  scrim, Escape closes, focus trap, `role="dialog"` + `aria-modal` + close button.
- `Badge` for status (Collected / Not Collected / quota).
- All data-driven views expose empty-state ("Belum ada data"), skeleton loading,
  and error wiring.

## 7. Accessibility & WCAG AA

- Text on carbon uses `--paper` / white; accent text on `--volt` uses carbon ink
  (contrast verified). Crimson used only as a large display color or on carbon.
- Interactive elements: visible `:focus-visible` outline (2px volt/white).
- Forms: labels bound via `htmlFor`/`id`, inline error text with `aria-describedby`.
- Tables: `caption` + `scope` on headers; row buttons carry `aria-label`.
- All navigation and modals operable by keyboard only.

## 8. Data-driven states

- Loading: skeleton blocks (class `skeleton`) matching target layout.
- Empty: friendly Indonesian empty-state copy.
- Error: route guard returns an explicit "Akses Dibatasi" (Access Restricted)
  panel with `data-testid="restricted-state"`; storage read failures surface a
  retry state.
