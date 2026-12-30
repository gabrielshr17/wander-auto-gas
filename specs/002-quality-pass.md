# 002 — Quality pass on the public website

Status: approved by the owner's blanket permission of 2026-12-30 (unattended run); open to revision.

## User story

As a driver in the Dominican Republic, I want a site whose savings numbers match
what I pay at the pump and that I can read on my phone, so that I can trust the
quote request I send.

## Problems found in the current site

1. The estimator uses prices per litre (RD$ 290 gasoline, RD$ 155 GLP). Fuel is
   sold per gallon in the Dominican Republic, so savings are inflated about
   three times.
2. It assumes GLP and gasoline consumption are equal, while the FAQ says GLP
   consumption is higher.
3. In the dark estimator section the lead paragraph and result labels are
   nearly invisible.
4. Muted text (`neutral-500` on white) fails WCAG AA.
5. Copy mixes "tú" and "usted" and has a typo ("calibrarmos").
6. Unverified claims are presented as facts: 1,800+ vehicles, a street address,
   certified technicians, legality of conversion.
7. Contact data is duplicated across the markup and the script.
8. No tests; the script is plain JavaScript; the build depends on network and
   on exact markup strings.

## Requirements

### Estimator (`src/estimator.ts`, pure functions)

Inputs: km per month, gasoline efficiency in km per gallon, gasoline price per
gallon, GLP price per gallon, extra GLP consumption in percent, conversion cost.

- gasolineGallons = km / kmPerGallon
- glpGallons = gasolineGallons * (1 + extra / 100)
- gasolineCost = gasolineGallons * gasolinePrice
- glpCost = glpGallons * glpPrice
- monthly = gasolineCost - glpCost; yearly = monthly * 12
- paybackMonths = conversionCost / monthly, only when monthly > 0 and
  conversionCost > 0

Results are a discriminated union: `invalid` (any of km, efficiency or a price
not a finite positive number; extra or cost negative or not finite),
`no-savings` (monthly <= 0, both costs still reported), `savings`.
Extra consumption and conversion cost may be zero.

Defaults: 2000 km, 35 km/gal, RD$ 317.50 gasoline regular, RD$ 135.20 GLP,
15 % extra, RD$ 45,000. Expected: gasoline RD$ 18,143, GLP RD$ 8,885,
monthly RD$ 9,258, yearly RD$ 111,099, payback 4.9 months (display rounds each
value from the unrounded numbers).

Prices are those announced for 19–25 December 2026 and the page says so, with a
reminder that they change weekly and the fields are editable.

### Quote request (`src/quote.ts`)

- Phone: strip non-digits, drop a leading 1 when there are 11 digits, accept
  only 10 digits starting with 809, 829 or 849.
- Name, vehicle and service required; values trimmed.
- Message and WhatsApp URL built by pure functions.

### Business data (`business.json`, single source)

Name, legal name, phone, WhatsApp number, email, city, address (may be empty),
hours, warranty months, fuel prices and their date, starting prices per
service and vehicle class, and `isSample: true` while the values are
placeholders. The build injects them into the HTML; no value is typed twice.
An empty address hides the address line. While `isSample` is true the page
shows a short note near the prices saying they are examples.

### Content

- Spanish, "tú" everywhere, no typos, sentence case.
- Remove the converted-vehicles figure and the street address. No claim of
  certification or legality stated as fact; invite the visitor to ask for the
  paperwork.
- The hero cost card and every figure on the page are computed by the build
  from `business.json` through the estimator, so they cannot disagree.

### Readability and behaviour

- WCAG 2.2 AA contrast in light and dark, checked with axe: zero violations at
  375, 768 and 1440 px in both themes.
- Fix at token level: theme-scoped containers set `color`, and `--text-muted`
  passes AA. Keep `tokens.json`, `tokens.css` and `DESIGN.md` consistent.
- Theme follows `prefers-color-scheme` until the visitor chooses one; blocked
  storage does not break the page.
- The mobile menu closes after choosing a link and on Escape.
- No horizontal page scroll at 320 px and up. The price list reads without
  sideways scrolling on a phone.
- Without JavaScript the page stays readable and the form points to the phone.
- Fonts are self-hosted from `@fontsource` packages; no third-party requests.

### Build

- TypeScript strict, no `any`, no code comments, no emojis, no AI attribution.
- `npm run build` writes `dist/site/` (deployable static folder, relative
  paths), `dist/wander-auto-gas-standalone.html` (single file, everything
  inlined) without network access.
- `npm run pdf` renders `dist/wander-auto-gas.pdf` from the standalone file.
- `npm test` (Vitest), `npm run e2e` (Playwright on `dist/site`),
  `npm run typecheck`, `npm run lint`.
- The old `site/script.js` and Python build scripts stay in place until the
  owner confirms their removal.

## Files

`business.json`, `src/{estimator,quote,format,main}.ts`, `src/*.test.ts`,
`scripts/{build,pdf}.ts`, `site/{index.html,styles.css}`, `e2e/site.spec.ts`,
`tokens/*`, `DESIGN.md`, `README.md`, `CHANGELOG.md`, `.gitignore`.

## Out of scope

Backend, publishing online, real photos, other languages, the showcase page
beyond inheriting the token fix.

## Edge cases

Cleared inputs; GLP not cheaper; very large values; phone typed with spaces,
dashes or `+1`; storage blocked; address empty; reduced motion.
