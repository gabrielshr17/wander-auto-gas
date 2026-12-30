# Wander Auto Gas — logo SVGs

Transparent vector redraw of the original logo. The swoosh mark is hand-built Bézier geometry; the wordmark is Archivo Italic rendered as true vector paths, so no font is needed to display any file. Colors match the sampled palette in `DESIGN.md` (`#B5000B` red, `#01071F` deep navy).

| File | Use |
| --- | --- |
| `logo.svg` | Primary stacked lockup, light backgrounds |
| `logo-horizontal.svg` | Headers and UI, no `,S.R.L.` |
| `logo-icon.svg` | Mark only — favicon, app icon, social avatar |
| `logo-flat.svg` | Flat navy, no gradients — embroidery, decals, single-ink print |
| `logo-mono.svg` | Single color via `currentColor` — set the CSS `color` to control it |
| `logo-white.svg` | Reversed lockup for navy and dark surfaces |
| `logo-icon-square.svg` | Mark centered on a 1000×1000 canvas — source for the favicon set |

Previews rendered from these files are in `preview/` (white background, except `logo-white.png` on navy `#071C45`).

## Favicon set (`favicon/`)

Rendered from `logo-icon-square.svg`: `favicon-16x16.png`, `favicon-32x32.png`, `favicon-48x48.png`, `favicon.ico` (16/32/48), `apple-touch-icon.png` (180, opaque white), `android-chrome-192x192.png`, `android-chrome-512x512.png`, and `site.webmanifest` (theme `#0B2E6B`).

## Regenerate

From `tools/`:

```
python build_logo.py
node render.mjs
```

`build_logo.py` shapes text with HarfBuzz (`uharfbuzz`) and extracts glyph outlines with `fonttools` from `tools/fonts/Archivo-Italic.ttf`. `render.mjs` rasterizes previews with `@resvg/resvg-js`.
