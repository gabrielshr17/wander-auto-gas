# Encargo: design system for Wander Auto Gas, S.R.L.

Work ONLY inside `D:\llama\wander-auto-gas`. Do not edit this encargo file. Do not touch any other folder.

## Context

Wander Auto Gas, S.R.L. is a Dominican auto-gas company: LPG/GLP conversion kits for vehicles, installation, maintenance and diagnostics. The logo (`C:\Users\saint\Downloads\logoWanderAutoGas.jpg`, 678x678 JPEG, white background) shows a navy-blue gradient car swoosh with a red accent, heavy italic wordmark "Wander", "AUTO GAS" in black with three red slashes, and a small ",S.R.L." suffix. Colors were sampled from that file: red accent `#B5000B`, deepest navy `#01071F`, lighter swoosh blues around `#5F7BC0`. The ramp below interpolates from those samples; treat the sampled anchors as exact and the interpolated steps as the working ramp.

## Deliverables (exact paths)

1. `DESIGN.md` — the design system document (structure below).
2. `tokens/tokens.json` — machine-readable tokens, W3C DTCG style (`$value`, `$type`).
3. `tokens/tokens.css` — CSS custom properties generated from the same values. `:root` = light theme, `[data-theme="dark"]` = dark theme.
4. `showcase/index.html` — single-file, mobile-first showcase that links `../tokens/tokens.css`, uses Google Fonts (Archivo, Inter, JetBrains Mono), zero JavaScript, all colors via `var(--...)` from tokens.css. Sections: hero, color, typography, spacing and radius, buttons, badges, service cards, form, pricing table, dark preview, footer. Contact details are placeholders: phone `+1 (809) 555-0100`, email `info@wanderautogas.example`.
5. `README.md` — how to use the system: import tokens.css, token naming, how to add a token, versioning.

## Hard rules

- No code comments anywhere (HTML, CSS, JSON). Structure and naming must be self-explanatory.
- No emojis. No hardcoded brand hex values in `showcase/index.html`.
- No JavaScript in the showcase.
- English copy, plain active voice, sentence case. No all-caps eyebrow labels above headings. No numbered `01 / 02` markers unless the content is a real sequence.
- Mobile-first: base styles for small screens, `min-width` media queries at 480, 768, 1024, 1440. Touch targets at least 44px. Visible keyboard focus. `prefers-reduced-motion` respected.
- Do not invent real addresses, prices presented as real quotes, or legal claims. Prices in the showcase are example values.

## Design decisions (already made — implement, do not relitigate)

Direction: "speed with trust". The italic slant of the wordmark is the brand's motion cue. The triple red slash `///` is the signature motif: use it sparingly (hero, section headers, one accent per screen max), never as decoration everywhere. The swoosh gradient becomes a restrained surface treatment for the hero and dark sections only.

### Color (exact hex)

Brand navy ramp: `brand-950 #01071F`, `brand-900 #071C45`, `brand-800 #0B2E6B`, `brand-700 #12408F`, `brand-600 #1B5FC4`, `brand-500 #3E7BD6`, `brand-300 #9DB4DC`, `brand-100 #E3EAF6`, `brand-50 #F2F6FB`.
Accent red: `accent-700 #8C0008`, `accent-600 #B5000B`, `accent-500 #D61E2A`, `accent-100 #FBE3E5`, `accent-50 #FDF0F1`.
Ink: `ink #0A0F1A`.
Neutrals (cool blue-grey): `neutral-900 #1C2536`, `neutral-700 #46536B`, `neutral-500 #7C8AA3`, `neutral-300 #C3CEDD`, `neutral-200 #DCE3EE`, `neutral-100 #EDF1F7`, `neutral-50 #F5F8FC`.
Semantic: `success #0E7A4D`, `warning #B45309`, `error #B5000B`, `info #12408F` (reuse accent/brand where possible; do not add new hues).
Surfaces (light): `surface-page #FFFFFF`, `surface-raised #FFFFFF`, `surface-sunken #F2F5FA`, `surface-border #DCE3EE`.
Surfaces (dark): `surface-page #071C45`, `surface-raised #0B2E6B`, `surface-sunken #01071F`, `surface-border #1B3A75`, text on dark `neutral-100` for body, `#FFFFFF` for headings.
Rules: red is for accents, CTAs secondary, and large display text only — never body copy. Body text uses `ink` / `neutral-700` on light, `neutral-100` on dark. Navy is the primary action color.

### Typography

- Display: Archivo, italic, weights 700/800/900 — headlines and hero only.
- UI/body: Inter, weights 400/500/600/700.
- Data: JetBrains Mono, weights 500/600 — prices, measurements, plate numbers only. Never for labels.
- Scale (mobile-first, rem): `display 3.5rem/1.05`, `h1 2.5rem/1.1`, `h2 2rem/1.15`, `h3 1.5rem/1.25`, `h4 1.25rem/1.3`, `body 1rem/1.6`, `body-sm 0.875rem/1.5`, `caption 0.75rem/1.4`. Line length under 80 characters. Letter-spacing: display `-0.02em`, h1/h2 `-0.01em`, body `0`.

### Spacing, radius, shadow, motion

- Base-8 spacing scale: `0, 4, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 128` (4 is the half-step for hairline offsets only).
- Radius: `sm 8px`, `md 12px`, `lg 20px`, `xl 28px`, `full 9999px`. Radius follows hierarchy: inputs/buttons `md`, cards `lg`, hero/panels `xl`, chips `full`.
- Shadows, navy-tinted: `shadow-sm 0 1px 2px rgba(1,7,31,0.08)`, `shadow-md 0 8px 24px rgba(1,7,31,0.12)`, `shadow-lg 0 24px 48px rgba(1,7,31,0.18)`.
- Motion: durations `150ms`, `250ms`, `400ms`; easing `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out). One page-load reveal in the showcase hero only; all other motion answers user input. Disabled under `prefers-reduced-motion`.

### Breakpoints

Mobile-first, min-width: `sm 480px`, `md 768px`, `lg 1024px`, `xl 1440px`. Max content width `1200px` at `lg` and above.

### Logo usage (document in DESIGN.md)

Clear space = height of the car swoosh on all sides. Minimum width: 120px print, 96px screen. Never recolor, stretch, outline, add shadows, or place on busy photos. Flat-color and monochrome versions required for single-color uses. `,S.R.L.` is legal-only: keep it out of the lockup for product/UI use. Current source is a 678x678 JPEG with a baked-in white background — flag in DESIGN.md that a transparent vector (SVG) must replace it before production use.

### Voice and components (document in DESIGN.md)

Voice: plain, active, sentence case, service-trust tone. Buttons say exactly what happens ("Book a quote", "Get an estimate"). Errors state what went wrong and the fix, no apologies.
Components to specify: Button (primary navy, accent red, ghost, sizes sm/md/lg), Badge/Chip, Service Card, Input/Select/Textarea with label and error state, Top Navigation (mobile-first, collapses to a menu button), Section Header (heading + optional slash motif), Alert (success/warning/error/info), Pricing/Quote Table, Price display (mono), Footer.
Accessibility: WCAG 2.2 AA target. Focus visible with 2px brand-600 outline offset 2px. Contrast rule: body text ink/neutral-700 on light surfaces only; red text only at display sizes.

## Verification (run and report the output)

From `D:\llama\wander-auto-gas`:
1. `python -m json.tool tokens/tokens.json > /dev/null && echo JSON-OK`
2. Confirm all five deliverables exist.
3. Confirm `showcase/index.html` links `../tokens/tokens.css` and contains no hex color literals (`grep -E '#[0-9A-Fa-f]{3,8}' showcase/index.html` must return nothing).
4. Confirm `tokens/tokens.css` defines `--color-brand-800` and a `[data-theme="dark"]` block.

Finish with a short report: files created, verification output, and anything left as a known limitation (e.g. logo vector still missing).
