# Wander Auto Gas

Design tokens, documentation, a zero-JavaScript HTML/CSS showcase, and the public website for Wander Auto Gas, S.R.L.

## Public website

Open `site/index.html` in a browser (or serve the project root with any static server). It uses `tokens/tokens.css` and `assets/logo/`, and is specified in `specs/001-wander-auto-gas-site.md`. The savings estimator and quote form run in `site/script.js`; the quote form validates in the browser and opens WhatsApp with a prefilled message.

## Importing the tokens

Link `tokens/tokens.css` before your application stylesheet:

```html
<link rel="stylesheet" href="../tokens/tokens.css">
```

Light theme values are defined on `:root`. To activate dark mode on the page or an isolated container, add `data-theme="dark"`:

```html
<section data-theme="dark">
  ...
</section>
```

## Token naming

Tokens follow a category-role-scale hierarchy:

- **Color primitives**: `--color-brand-950` through `--color-brand-50`, `--color-accent-700` through `--color-accent-50`, `--color-neutral-900` through `--color-neutral-50`, `--color-ink`, `--color-white`, and semantic `--color-success`, `--color-warning`, `--color-error`, `--color-info`.
- **Theme-aware semantics**: `--surface-page`, `--surface-raised`, `--surface-sunken`, `--surface-border`, `--surface-swoosh`, `--text-heading`, `--text-body`, `--text-muted`, `--action-primary`, `--action-accent`, `--focus-ring`.
- **Typography**: `--font-display`, `--font-body`, `--font-mono`, plus `--text-{scale}-size`, `--text-{scale}-leading`, and `--text-{scale}-tracking`.
- **Layout & rhythm**: `--space-{n}` (base-8 scale), `--radius-{sm|md|lg|xl|full}`, `--shadow-{sm|md|lg}`, `--duration-{fast|base|slow}`, `--ease-out`, `--breakpoint-{sm|md|lg|xl}`, `--container-max`.

## How to add a token

1. Add the token to `tokens/tokens.json` using W3C DTCG format (`$value` and `$type`).
2. Add the matching CSS custom property to `tokens/tokens.css` under `:root` (and under `[data-theme="dark"]` if the value changes between themes).
3. Document the token's purpose and usage rules in `DESIGN.md`.
4. Validate `tokens/tokens.json` with `python -m json.tool tokens/tokens.json`.

## Versioning

This system follows Semantic Versioning (`MAJOR.MINOR.PATCH`):

- **Current version**: `1.0.0`
- **PATCH**: Visual refinements or documentation fixes that do not rename or remove tokens.
- **MINOR**: New tokens, components, or theme overrides that remain backward-compatible.
- **MAJOR**: Renamed or removed tokens, or breaking changes to spacing/typography scales.
