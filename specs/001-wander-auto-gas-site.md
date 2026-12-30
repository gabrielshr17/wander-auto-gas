# 001 — Wander Auto Gas public website

## Goal

A public, mobile-first one-page website for Wander Auto Gas, S.R.L. (LPG/GLP
vehicle conversion, maintenance, and diagnostics in the Dominican Republic)
that turns visitors into quote requests. It uses the existing design system
(`DESIGN.md`, `tokens/tokens.css`) and the vector logo set (`assets/logo/`)
as-is. No backend: the quote form validates in the browser and hands off to
WhatsApp with a prefilled message.

## Plan

1. Write this spec.
2. Build `site/index.html`, `site/styles.css`, `site/script.js`.
3. Verify: HTML parses, JS passes `node --check`, CSS uses only token
   variables (no hardcoded hex), all referenced assets exist, responsive
   breakpoints present, form validation logic exercised.
4. Update root `README.md` to point at the site.

## Audience and jobs

- Drivers comparing GLP conversion against gasoline cost: need a credible
  savings estimate and a price range before calling.
- Fleet and pickup owners: need service scope, warranty, and maintenance terms.
- Everyone: need a working contact path on a phone, in under two taps.

## Sections (in order)

1. Sticky header — horizontal logo, nav, quote CTA, mobile menu, dark toggle.
2. Hero — swoosh-gradient panel, Archivo italic headline, example monthly
   cost comparison in mono figures, trust row.
3. Services — conversion, maintenance, diagnostics, tank inspection,
   calibration.
4. How it works — four-step sequence (quote, inspection, install, test).
5. Savings estimator — monthly km, consumption, fuel price, GLP price;
   outputs GLP cost, savings, payback months.
6. Prices — table by vehicle class, mono figures, example-only disclaimer.
7. Why us — dark panel: certified install, warranty, safety checks.
8. FAQ — native `<details>` accordions.
9. Quote form — name, DR phone, vehicle, service, message; validates and
   opens WhatsApp with prefilled text.
10. Footer — contact details, hours, nav.

## Requirements

- Mobile-first, breakpoints at 480/768/1024/1440px, content max 1200px.
- Colors, type, spacing, radius, shadow, and motion only from
  `tokens/tokens.css`; no hardcoded hex in `site/styles.css`.
- Archivo italic for display only; Inter for UI/body; JetBrains Mono for
  prices, measurements, and phone numbers only.
- Touch targets at least 44px; visible `:focus-visible` outline; WCAG 2.2 AA
  contrast; `prefers-reduced-motion` disables animation.
- Logo: `logo-horizontal.svg` in header, `logo-white.svg` on dark surfaces,
  favicon set and manifest linked.
- Triple red slash `///` used at most twice on the page (hero, estimator).
- All copy in English, sentence case, active voice. Buttons name the outcome.
- Contact details are placeholders (`+1 (809) 555-0100`,
  `info@wanderautogas.example`) until the owner supplies real ones.
- Page remains fully readable with JavaScript disabled; estimator and form
  hand-off degrade to static guidance text.
- No code comments, no emojis, no AI attribution anywhere.

## Acceptance criteria

- `site/index.html` parses without errors and every local `href`/`src`
  resolves to an existing file.
- `node --check site/script.js` passes.
- `grep -i '#[0-9a-f]\{3,8\}' site/styles.css` returns nothing.
- Estimator: 2000 km/month at 10 L/100 km and RD$ 290/L gasoline vs
  RD$ 155/L GLP yields gasoline RD$ 58,000, GLP RD$ 31,000, savings
  RD$ 27,000/month. Zero or negative inputs show a hint, not a crash.
- Phone validation rejects fewer than 10 digits and accepts `8095550100`
  and `+1 (809) 555-0100`.
- Layout verified at 375px, 768px, and 1440px widths by inspection of the
  media queries and container rules.
- Dark theme via `data-theme="dark"` recolors surfaces from tokens without
  changing markup.

## Edge cases

- Inputs cleared or set to zero in the estimator: show neutral hint, keep
  previous outputs hidden.
- GLP price at or above gasoline price: state that savings depend on local
  prices; do not show negative "savings" as a benefit.
- Form submitted with JS disabled: form posts nowhere; the fallback note
  under the form gives the phone number.
- Very long vehicle/message values: inputs capped with `maxlength`.
- Reduced motion: all transitions and the hero reveal are disabled.

## Files

- `specs/001-wander-auto-gas-site.md` (this file)
- `site/index.html` — markup for all ten sections.
- `site/styles.css` — layout and components, token variables only.
- `site/script.js` — theme toggle, estimator, form validation and WhatsApp
  hand-off. No framework, no network calls.
- `README.md` — add a site entry.

## Deliberately out of scope

- Backend, database, payment, or booking system.
- Real photos (none supplied); visuals are logo, gradients, and inline SVG.
- Multi-language versions (English only for this pass).
- Replacing placeholder contacts, prices, or hours (owner-supplied later).
