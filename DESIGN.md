# Wander Auto Gas, S.R.L. Design System

## Brand direction

The visual direction is **speed with trust**. Wander Auto Gas converts, maintains, and diagnoses LPG/GLP vehicle systems in the Dominican Republic. Every interface should feel technically competent, direct, and fast to scan.

- **Motion cue**: The heavy italic slant of the Archivo wordmark expresses forward motion. Reserve this italic display treatment for headlines and hero statements.
- **Triple red slash (`///`)**: The brand's signature motif. Use it sparingly—at most one accent per screen (for example, in the hero or a section header). Never scatter it as repetitive decoration.
- **Swoosh gradient**: A restrained navy-to-blue gradient derived from the car swoosh in the logo. Apply it only to the hero and dark-mode feature panels, never to standard light cards or body backgrounds.

---

## Color

Colors are anchored to samples from the brand logo (`#B5000B` red accent, `#01071F` deepest navy, and lighter swoosh blues) with interpolated ramps for UI states and surfaces.

### Brand navy ramp

| Token | Hex | Role |
| :--- | :--- | :--- |
| `brand-950` | `#01071F` | Deepest navy, dark sunken surfaces, shadow tint |
| `brand-900` | `#071C45` | Dark page background, primary button hover (light) |
| `brand-800` | `#0B2E6B` | Primary action color (light), dark raised surface |
| `brand-700` | `#12408F` | Info semantic color, secondary navy emphasis |
| `brand-600` | `#1B5FC4` | Focus ring (light), primary action color (dark) |
| `brand-500` | `#3E7BD6` | Swoosh gradient highlight, primary hover (dark) |
| `brand-300` | `#9DB4DC` | Muted text on dark, focus ring (dark) |
| `brand-100` | `#E3EAF6` | Subtle navy tint, active chip background |
| `brand-50` | `#F2F6FB` | Lightest navy wash |

### Accent red

| Token | Hex | Role |
| :--- | :--- | :--- |
| `accent-700` | `#8C0008` | Accent button hover |
| `accent-600` | `#B5000B` | Secondary CTA, triple slash motif, error state (light) |
| `accent-500` | `#D61E2A` | Bright red accent highlight |
| `accent-300` | `#FF8A93` | Accent and error text on dark surfaces (WCAG AA) |
| `accent-100` | `#FBE3E5` | Error badge background |
| `accent-50` | `#FDF0F1` | Subtle error tint |

### Ink and neutrals

| Token | Hex | Role |
| :--- | :--- | :--- |
| `ink` | `#0A0F1A` | Primary headings and high-emphasis text on light |
| `white` | `#FFFFFF` | Headings on dark, text on navy/red actions |
| `neutral-900` | `#1C2536` | Strong UI text |
| `neutral-700` | `#46536B` | Body copy on light surfaces |
| `neutral-600` | `#55637A` | Muted text on light surfaces (`--text-muted`, WCAG AA) |
| `neutral-500` | `#7C8AA3` | Decorative borders and disabled UI accents only (not body text) |
| `neutral-300` | `#C3CEDD` | Input borders |
| `neutral-200` | `#DCE3EE` | Hairline dividers and card borders |
| `neutral-100` | `#EDF1F7` | Body copy on dark surfaces, subtle light fills |
| `neutral-50` | `#F5F8FC` | Table zebra rows, hover fills |

### Semantic colors

| Token | Hex | Role |
| :--- | :--- | :--- |
| `success` | `#0E7A4D` | Completed inspections, valid inputs, positive alerts |
| `warning` | `#B45309` | Scheduled maintenance reminders, caution alerts |
| `error` | `#B5000B` | Validation errors, critical alerts (reuses `accent-600`) |
| `info` | `#12408F` | Technical notes, diagnostic status (reuses `brand-700`) |

### Surfaces and theme scoping

- **Light theme (`:root`, `[data-theme="light"]`)**: `surface-page` `#FFFFFF`, `surface-raised` `#FFFFFF`, `surface-sunken` `#F2F5FA`, `surface-border` `#DCE3EE`, `surface-swoosh` `linear-gradient(135deg, #01071F 0%, #0B2E6B 65%, #1B5FC4 100%)`. Body text uses `neutral-700` (`#46536B`); muted text uses `neutral-600` (`#55637A`); headings use `ink` (`#0A0F1A`).
- **Dark theme (`[data-theme="dark"]` and `@media (prefers-color-scheme: dark)` when not forced light)**: `surface-page` `#071C45`, `surface-raised` `#0B2E6B`, `surface-sunken` `#01071F`, `surface-border` `#1B3A75`. Body text uses `neutral-100` (`#EDF1F7`); muted text uses `brand-300` (`#9DB4DC`); accent and error text use `accent-300` (`#FF8A93`); headings use `#FFFFFF`. Primary hover uses `brand-700` (`#12408F`) so white button text stays above 4.5:1.
- **Scoped containers**: Both `[data-theme="light"]` and `[data-theme="dark"]` set `color: var(--text-body)`, `background-color: var(--surface-page)`, and `color-scheme` directly so isolated dark sections (such as the savings estimator) never inherit light-mode text colors.

### Color rules

1. Navy (`brand-800` on light, `brand-600` on dark) is the primary action color.
2. Red is reserved for accents, secondary CTAs, error indicators, and large display text only—never body copy.
3. Body copy must use `ink` or `neutral-700` on light surfaces, and `neutral-100` on dark surfaces. Muted copy must use `neutral-600` (`--text-muted`) on light surfaces and `brand-300` on dark surfaces so contrast meets WCAG 2.2 AA.

---

## Typography

| Role | Family | Style & weights | Usage |
| :--- | :--- | :--- | :--- |
| Display | Archivo | Italic, 700, 800, 900 | Hero titles and major section headlines only |
| UI and body | Inter | Normal, 400, 500, 600, 700 | Navigation, labels, forms, body paragraphs |
| Data | JetBrains Mono | Normal, 500, 600 | Prices, measurements, plate numbers only—never labels |

### Type scale

| Token | Size | Line height | Letter spacing |
| :--- | :--- | :--- | :--- |
| `display` | `3.5rem` | `1.05` | `-0.02em` |
| `h1` | `2.5rem` | `1.1` | `-0.01em` |
| `h2` | `2rem` | `1.15` | `-0.01em` |
| `h3` | `1.5rem` | `1.25` | `0em` |
| `h4` | `1.25rem` | `1.3` | `0em` |
| `body` | `1rem` | `1.6` | `0em` |
| `body-sm` | `0.875rem` | `1.5` | `0em` |
| `caption` | `0.75rem` | `1.4` | `0em` |

Keep prose line lengths under 80 characters (`max-width: 72ch` or `65ch` on body blocks) to preserve readability across wide viewports.

---

## Spacing, radius, shadow, and motion

### Spacing

Base-8 scale in pixels: `0, 4, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 128`. Use `4px` only as a half-step for hairline offsets and tight icon gaps.

### Radius

| Token | Value | Assigned components |
| :--- | :--- | :--- |
| `radius-sm` | `8px` | Small badges, compact checkboxes, inner table cells |
| `radius-md` | `12px` | Buttons, text inputs, selects, textareas |
| `radius-lg` | `20px` | Service cards, alert banners, pricing tables |
| `radius-xl` | `28px` | Hero container, dark preview panels |
| `radius-full` | `9999px` | Pill chips, status tags |

### Shadows

All shadows are navy-tinted (`rgba(1, 7, 31, ...)`):

- `shadow-sm`: `0 1px 2px rgba(1, 7, 31, 0.08)`
- `shadow-md`: `0 8px 24px rgba(1, 7, 31, 0.12)`
- `shadow-lg`: `0 24px 48px rgba(1, 7, 31, 0.18)`

### Motion

- **Durations**: `150ms` (fast micro-interactions), `250ms` (standard hover/focus transitions), `400ms` (panel/reveal transitions).
- **Easing**: `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out).
- **Rules**: Allow at most one page-load reveal in the hero. All other motion must respond directly to user input. Disable all animations and transitions when `prefers-reduced-motion: reduce` is active.

---

## Breakpoints and layout

Styles are written mobile-first with `min-width` media queries:

| Token | Min-width |
| :--- | :--- |
| `sm` | `480px` |
| `md` | `768px` |
| `lg` | `1024px` |
| `xl` | `1440px` |

Maximum content width is `1200px` at `lg` (`1024px`) and above, centered with horizontal page gutters.

---

## Logo usage

- **Clear space**: Maintain clear space equal to the height of the car swoosh on all four sides of the lockup.
- **Minimum width**: `120px` for print, `96px` for screen.
- **Prohibited modifications**: Never recolor, stretch, outline, add drop shadows, or place the logo over busy photography.
- **Single-color contexts**: Provide flat-color and monochrome (all-navy or all-white) versions for embroidery, decals, and single-ink print.
- **Legal suffix**: `,S.R.L.` is for legal and statutory documents only. Omit `,S.R.L.` from product and UI lockups.
- **Vector source**: Production-ready transparent SVGs live in `assets/logo/` — `logo.svg` (primary, navy gradient), `logo-horizontal.svg` (header/UI, no `,S.R.L.`), `logo-icon.svg` (mark only), `logo-flat.svg` (flat navy, single-color safe), `logo-mono.svg` (single color via `currentColor`), `logo-white.svg` (reversed for dark surfaces). They are traced from the original JPEG by `tools/trace_logo.py`. All letterforms are vector paths, so no font is required to render them. The original 678x678 JPEG is retained for reference only.

---

## Voice and tone

- **Plain, active voice**: Write direct sentences in sentence case. Avoid all-caps eyebrow labels above headings.
- **No decorative numbering**: Do not add `01 / 02` markers to headings unless the content is a real sequence.
- **Action-oriented buttons**: Label buttons with the exact outcome (for example, `Book a quote`, `Get an estimate`, `Schedule diagnostics`).
- **Clear error messages**: State what went wrong and how to fix it. Never apologize (for example, `Enter a valid 10-digit Dominican phone number.` instead of `Sorry, that phone number looks wrong.`).

---

## Components

1. **Button**: Variants `primary` (navy), `accent` (red, secondary CTA), and `ghost` (bordered/transparent). Sizes `sm`, `md`, `lg`. Every button enforces a minimum `44px` touch target height.
2. **Badge / Chip**: Pill-shaped (`radius-full`) status and category indicators using semantic or neutral tints.
3. **Service Card**: `surface-raised` container with `radius-lg`, `surface-border`, clear title, concise description, and mono price/duration metadata.
4. **Input / Select / Textarea**: `radius-md`, `44px` minimum height, explicit `<label>`, helper text, and clear error state with `error` border and message.
5. **Top Navigation**: Mobile-first header with brand lockup (34px high on mobile, 44px on desktop), a `44px` icon-only sun/moon theme toggle, and a `44px` menu toggle (`<details>` drawer below `1024px`) expanding to horizontal links and CTA at `lg` (`1024px`) and above.
6. **Section Header**: `h2` in Archivo italic with an optional `///` triple red slash motif (maximum one accent per screen).
7. **Alert**: Status banner supporting `success`, `warning`, `error`, and `info` with a left accent border and high-contrast text.
8. **Pricing / Quote Table**: Responsive table with `JetBrains Mono` for prices and measurements, clear column headers, and example-only disclaimer. Stacks into labeled rows below `600px` so it reads without horizontal scrolling.
9. **Price Display**: Dedicated `JetBrains Mono` formatting (`tabular-nums`) for currency and technical figures.
10. **Footer**: Grounded dark or sunken surface with navigation links and placeholder contact details.

---

## Accessibility

- **Target**: WCAG 2.2 AA compliance.
- **Keyboard focus**: Visible `2px` solid outline in `brand-600` (or `brand-300` on dark surfaces) with `2px` offset (`outline-offset: 2px`) via `:focus-visible`.
- **Touch targets**: Minimum `44px x 44px` interactive area for all buttons, links in navbars, and form controls.
- **Contrast**: Body text uses `ink` / `neutral-700` on light surfaces and `neutral-100` on dark surfaces. Red text is restricted to large display sizes (`>= 24px` or `>= 18.66px` bold).
