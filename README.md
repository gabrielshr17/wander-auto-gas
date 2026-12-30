# Wander Auto Gas

Public website, design tokens, and documentation for Wander Auto Gas, S.R.L.

## Edit business data

Update `business.json` with your real business details:

- `phone`, `whatsapp` (digits only with country code, e.g. `18095550100`), `email`, `city`, `country`, `hours`, `warrantyMonths`
- `address` (leave empty `""` to hide the address line on the site)
- `estimatorDefaults` (`monthlyKm`, `kmPerGallon`, `extraGlpPercent`, `conversionCost`)
- `services` and `vehiclePrices` (starting prices in RD$)
- Set `isSample` to `false` once you replace the example prices and contact details; this removes the example disclaimer near the pricing table and footer and removes `<meta name="robots" content="noindex">`

## Weekly fuel prices

Weekly prices live in `data/fuel.json` (`regular`, `glp`, `weekStart`, `weekEnd`). The site build generates the Spanish week label from those ISO dates.

```sh
npm run precios
```

- `npm run precios` runs `scripts/update-fuel.ts`, fetches `https://combustibles.do/precios-combustibles` once (30 s timeout), parses and validates the prices with `src/fuel.ts`, and updates `data/fuel.json` only when values change.
- Validation enforces `regular` in `150..600`, `glp` in `80..300`, a maximum change of 15% per price compared to the stored value, and `weekStart <= today <= weekEnd` in `America/Santo_Domingo`.
- On GitHub Actions (`.github/workflows/publish.yml`), the workflow runs every Saturday and Sunday at 14:00 UTC and on manual dispatch (plus on pushes to `main` without re-fetching prices). If `data/fuel.json` changes, the workflow commits it back to `main`.
- If an update fails (source unreachable, HTML changed, stale week, out-of-range value, or a real price jump larger than 15%), the script exits with code 1 without modifying `data/fuel.json` so the published site stays unchanged. Update `data/fuel.json` manually (using ISO `YYYY-MM-DD` dates) and push to `main`.

## Build and test

Requires Node.js (with native TypeScript type stripping) and the installed dev dependencies:

```sh
npm run build
npm test
npm run typecheck
npm run lint
npm run e2e
npm run pdf
```

- `npm run build` reads `business.json` and `data/fuel.json`, computes the hero and estimator defaults through `src/estimator.ts`, bundles `src/main.ts`, copies fonts (`@fontsource`, `latin` and `latin-ext`) and images without network access, and writes:
  - `dist/site/` — ready-to-deploy static website using relative paths (works from `file://` and from any sub-path)
  - `dist/wander-auto-gas-standalone.html` — single self-contained HTML file with fonts, CSS, JS, favicons, and logos inlined
- `npm run pdf` renders `dist/wander-auto-gas.pdf` from `dist/wander-auto-gas-standalone.html` (Letter, 10 mm margins, expanded FAQ answers).
- `npm test` runs unit tests for the estimator and quote validation (`src/*.test.ts`).
- `npm run e2e` builds and runs Playwright checks (responsive overflow, axe WCAG AA in light and dark, estimator, quote form, mobile menu, dark preference, console errors, and no external requests).

## Publish

Upload the contents of `dist/site/` to any static web host (Netlify, Cloudflare Pages, GitHub Pages, or a sub-path on an existing server). Do not upload `site/` directly, because `site/index.html` is a template.

## Design tokens

Light theme values are defined on `:root` and `[data-theme="light"]` in `tokens/tokens.css`. Dark theme values are defined on `[data-theme="dark"]` and apply automatically under `prefers-color-scheme: dark` until the visitor picks a theme.

- **Color primitives**: `--color-brand-950` through `--color-brand-50`, `--color-accent-700` through `--color-accent-300`, `--color-neutral-900` through `--color-neutral-50`, `--color-ink`, `--color-white`, and semantic `--color-success`, `--color-warning`, `--color-error`, `--color-info`.
- **Theme-aware semantics**: `--surface-page`, `--surface-raised`, `--surface-sunken`, `--surface-border`, `--surface-swoosh`, `--text-heading`, `--text-body`, `--text-muted`, `--text-accent`, `--text-error`, `--action-primary`, `--action-accent`, `--focus-ring`.
- **Typography**: `--font-display` (Archivo italic), `--font-body` (Inter), `--font-mono` (JetBrains Mono), loaded locally from `@fontsource`.

To add or change a token:

1. Update `tokens/tokens.json` (W3C DTCG format).
2. Update `tokens/tokens.css` under `:root` / `[data-theme="light"]` / `[data-theme="dark"]` / `@media (prefers-color-scheme: dark)`.
3. Document the change in `DESIGN.md`.

## Legacy files

`site/script.js` and `tools/*.py` remain in place until the owner confirms their removal.
