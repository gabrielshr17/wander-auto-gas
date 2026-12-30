# Wander Auto Gas — logo SVGs

Transparent vectors traced from the original `logoWanderAutoGas.jpg`, so shapes and lettering match the real logo. The source is a 678x678 JPEG: for large print (signs, vehicle wraps) ask whoever designed the logo for the original vector file.

| File | Use |
| --- | --- |
| `logo.svg` | Primary lockup with `,S.R.L.`, light backgrounds |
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

```
pip install pillow numpy potracer
python tools/trace_logo.py <path to logoWanderAutoGas.jpg>
cd tools
node render.mjs
node build_favicons.mjs
```

`build_favicons.mjs` writes the PNG files; `favicon.ico` is assembled from them with Pillow. `tools/build_logo.py` is the earlier hand-drawn generator and would overwrite these files: do not run it.
