import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { calculateSavings } from "../src/estimator.ts";
import {
  escapeHtml,
  formatDop,
  formatDopDecimal,
  formatInteger,
  formatMonths,
  formatTelHref,
} from "../src/format.ts";
import {
  formatWeekLabel,
  parseStoredFuel,
  type FuelData,
} from "../src/fuel.ts";
import { buildWhatsAppUrl } from "../src/quote.ts";

interface BusinessEstimatorDefaults {
  readonly monthlyKm: number;
  readonly kmPerGallon: number;
  readonly extraGlpPercent: number;
  readonly conversionCost: number;
}

interface BusinessServices {
  readonly conversion: number;
  readonly diagnosis: number;
  readonly maintenance: number;
  readonly inspection: number;
}

interface BusinessVehiclePrices {
  readonly sedan: number;
  readonly pickup: number;
  readonly van: number;
}

interface BusinessConfig {
  readonly name: string;
  readonly legalName: string;
  readonly phone: string;
  readonly whatsapp: string;
  readonly email: string;
  readonly city: string;
  readonly country: string;
  readonly address: string;
  readonly hours: string;
  readonly warrantyMonths: number;
  readonly isSample: boolean;
  readonly estimatorDefaults: BusinessEstimatorDefaults;
  readonly services: BusinessServices;
  readonly vehiclePrices: BusinessVehiclePrices;
}

interface FontSpec {
  readonly pkg: string;
  readonly cssFiles: readonly string[];
}

const FONT_SPECS: readonly FontSpec[] = [
  {
    pkg: "@fontsource/archivo",
    cssFiles: [
      "latin-700-italic.css",
      "latin-800-italic.css",
      "latin-900-italic.css",
      "latin-ext-700-italic.css",
      "latin-ext-800-italic.css",
      "latin-ext-900-italic.css",
    ],
  },
  {
    pkg: "@fontsource/inter",
    cssFiles: [
      "latin-400.css",
      "latin-500.css",
      "latin-600.css",
      "latin-700.css",
      "latin-ext-400.css",
      "latin-ext-500.css",
      "latin-ext-600.css",
      "latin-ext-700.css",
    ],
  },
  {
    pkg: "@fontsource/jetbrains-mono",
    cssFiles: [
      "latin-500.css",
      "latin-600.css",
      "latin-ext-500.css",
      "latin-ext-600.css",
    ],
  },
];

const FAVICON_FILES: readonly string[] = [
  "favicon-16x16.png",
  "favicon-32x32.png",
  "favicon-48x48.png",
  "favicon.ico",
  "apple-touch-icon.png",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png",
];

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_DIR = path.join(ROOT, "site");
const DIST_DIR = path.join(ROOT, "dist");
const DIST_SITE_DIR = path.join(DIST_DIR, "site");
const DIST_FONTS_DIR = path.join(DIST_SITE_DIR, "fonts");
const DIST_ASSETS_DIR = path.join(DIST_SITE_DIR, "assets");
const LOGO_DIR = path.join(ROOT, "assets", "logo");
const FAVICON_DIR = path.join(LOGO_DIR, "favicon");
const STANDALONE_PATH = path.join(DIST_DIR, "wander-auto-gas-standalone.html");

function readText(filePath: string): string {
  return readFileSync(filePath, "utf8");
}

function toDataUri(filePath: string, mime: string): string {
  const bytes = readFileSync(filePath);
  return `data:${mime};base64,${bytes.toString("base64")}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(obj: Record<string, unknown>, key: string): string {
  const value = obj[key];
  if (typeof value !== "string") {
    throw new Error(`business.json: "${key}" must be a string`);
  }
  return value;
}

function requireNumber(obj: Record<string, unknown>, key: string): number {
  const value = obj[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`business.json: "${key}" must be a finite number`);
  }
  return value;
}

function requireBoolean(obj: Record<string, unknown>, key: string): boolean {
  const value = obj[key];
  if (typeof value !== "boolean") {
    throw new Error(`business.json: "${key}" must be a boolean`);
  }
  return value;
}

function requireObject(
  obj: Record<string, unknown>,
  key: string,
): Record<string, unknown> {
  const value = obj[key];
  if (!isRecord(value)) {
    throw new Error(`business.json: "${key}" must be an object`);
  }
  return value;
}

function loadBusinessConfig(): BusinessConfig {
  const raw: unknown = JSON.parse(readText(path.join(ROOT, "business.json")));
  if (!isRecord(raw)) {
    throw new Error("business.json must contain a JSON object");
  }

  const defaults = requireObject(raw, "estimatorDefaults");
  const services = requireObject(raw, "services");
  const vehiclePrices = requireObject(raw, "vehiclePrices");

  return {
    name: requireString(raw, "name"),
    legalName: requireString(raw, "legalName"),
    phone: requireString(raw, "phone"),
    whatsapp: requireString(raw, "whatsapp"),
    email: requireString(raw, "email"),
    city: requireString(raw, "city"),
    country: requireString(raw, "country"),
    address: requireString(raw, "address"),
    hours: requireString(raw, "hours"),
    warrantyMonths: requireNumber(raw, "warrantyMonths"),
    isSample: requireBoolean(raw, "isSample"),
    estimatorDefaults: {
      monthlyKm: requireNumber(defaults, "monthlyKm"),
      kmPerGallon: requireNumber(defaults, "kmPerGallon"),
      extraGlpPercent: requireNumber(defaults, "extraGlpPercent"),
      conversionCost: requireNumber(defaults, "conversionCost"),
    },
    services: {
      conversion: requireNumber(services, "conversion"),
      diagnosis: requireNumber(services, "diagnosis"),
      maintenance: requireNumber(services, "maintenance"),
      inspection: requireNumber(services, "inspection"),
    },
    vehiclePrices: {
      sedan: requireNumber(vehiclePrices, "sedan"),
      pickup: requireNumber(vehiclePrices, "pickup"),
      van: requireNumber(vehiclePrices, "van"),
    },
  };
}

function loadFuelData(): FuelData {
  const raw: unknown = JSON.parse(
    readText(path.join(ROOT, "data", "fuel.json")),
  );
  return parseStoredFuel(raw);
}

function buildFontCss(): {
  siteCss: string;
  standaloneCss: string;
  filesToCopy: readonly { src: string; dest: string }[];
} {
  const siteBlocks: string[] = [];
  const standaloneBlocks: string[] = [];
  const filesToCopy: { src: string; dest: string }[] = [];
  const copied = new Set<string>();

  for (const spec of FONT_SPECS) {
    const pkgDir = path.join(ROOT, "node_modules", spec.pkg);
    for (const cssFile of spec.cssFiles) {
      const cssPath = path.join(pkgDir, cssFile);
      const css = readText(cssPath).trim();
      const match = css.match(/url\(\.\/files\/([^)]+\.woff2)\)/);
      const fileName = match?.[1];
      if (!fileName) {
        throw new Error(`No woff2 url found in ${cssPath}`);
      }
      const woff2Path = path.join(pkgDir, "files", fileName);
      if (!copied.has(fileName)) {
        copied.add(fileName);
        filesToCopy.push({
          src: woff2Path,
          dest: path.join(DIST_FONTS_DIR, fileName),
        });
      }
      siteBlocks.push(css.replace(`./files/${fileName}`, `fonts/${fileName}`));
      standaloneBlocks.push(
        css.replace(
          `./files/${fileName}`,
          toDataUri(woff2Path, "font/woff2"),
        ),
      );
    }
  }

  return {
    siteCss: siteBlocks.join("\n"),
    standaloneCss: standaloneBlocks.join("\n"),
    filesToCopy,
  };
}

function inlineSvg(
  filePath: string,
  idPrefix: string,
  classAttr: string,
  extraAttrs: string,
): string {
  const raw = readText(filePath).trim();
  const openMatch = raw.match(/<svg\s+([^>]*)>/);
  const openAttrs = openMatch?.[1];
  const openTag = openMatch?.[0];
  if (!openAttrs || !openTag) {
    throw new Error(`Invalid SVG file: ${filePath}`);
  }
  const closeIndex = raw.lastIndexOf("</svg>");
  if (closeIndex === -1) {
    throw new Error(`Missing closing svg tag: ${filePath}`);
  }

  const cleanedAttrs = openAttrs
    .replace(/\s*(?:width|height)="[^"]*"/g, "")
    .trim();
  let body = raw.slice(raw.indexOf(openTag) + openTag.length, closeIndex);

  const ids = new Set<string>();
  for (const idMatch of body.matchAll(/\bid="([^"]+)"/g)) {
    const id = idMatch[1];
    if (id) {
      ids.add(id);
    }
  }

  for (const id of ids) {
    const nextId = `${idPrefix}-${id}`;
    body = body.replaceAll(`id="${id}"`, `id="${nextId}"`);
    body = body.replaceAll(`url(#${id})`, `url(#${nextId})`);
    body = body.replaceAll(`href="#${id}"`, `href="#${nextId}"`);
  }

  return `<svg class="${classAttr}" ${cleanedAttrs} ${extraAttrs}>${body}</svg>`;
}

function renderTemplate(
  template: string,
  values: Readonly<Record<string, string>>,
): string {
  const rendered = template.replace(
    /\{\{([a-zA-Z0-9_]+)\}\}/g,
    (_full, key: string) => {
      const value = values[key];
      if (value === undefined) {
        throw new Error(`Unknown template placeholder: {{${key}}}`);
      }
      return value;
    },
  );

  const leftover = rendered.match(/\{\{[^}]*\}\}/);
  if (leftover) {
    throw new Error(`Unreplaced template placeholder: ${leftover[0]}`);
  }
  return rendered;
}

function formatWhatsappDisplay(digits: string): string {
  if (digits.length === 11 && digits.startsWith("1")) {
    return `+1 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return `+${digits}`;
}

function buildBaseValues(
  config: BusinessConfig,
  fuel: FuelData,
): Record<string, string> {
  const estimate = calculateSavings({
    kmPerMonth: config.estimatorDefaults.monthlyKm,
    kmPerGallon: config.estimatorDefaults.kmPerGallon,
    gasolinePrice: fuel.regular,
    glpPrice: fuel.glp,
    extraGlpPercent: config.estimatorDefaults.extraGlpPercent,
    conversionCost: config.estimatorDefaults.conversionCost,
  });

  if (estimate.status === "invalid") {
    throw new Error(
      "business.json estimatorDefaults and data/fuel.json produce an invalid estimate",
    );
  }

  const ratio =
    estimate.gasolineCost > 0
      ? (estimate.glpCost / estimate.gasolineCost) * 100
      : 100;
  const clampedBarWidth = Math.max(0, Math.min(100, ratio));

  const paybackText =
    estimate.status === "savings"
      ? estimate.paybackMonths === null
        ? "Ya recuperado"
        : formatMonths(estimate.paybackMonths)
      : "—";

  const trimmedAddress = config.address.trim();
  const escapedAddress = escapeHtml(trimmedAddress);
  const addressListItem =
    trimmedAddress.length > 0
      ? `<li><span>Taller</span> ${escapedAddress}, ${escapeHtml(config.city)}</li>`
      : "";
  const addressFooterLine =
    trimmedAddress.length > 0 ? `${escapedAddress}<br>` : "";

  const samplePricesNote = config.isSample
    ? `<div class="alert alert-info table-sample-note"><p>Nota: estos precios y datos de contacto son ejemplos mientras se confirman las tarifas vigentes.</p></div>`
    : "";
  const footerSampleNote = config.isSample
    ? " Todos los precios y datos de contacto mostrados son ejemplos."
    : "";

  const whatsappDigits = config.whatsapp.replace(/\D/g, "");
  const defaultWhatsappHref = buildWhatsAppUrl(
    whatsappDigits,
    `Hola ${config.name}, quiero una cotización.`,
  );

  return {
    businessName: escapeHtml(config.name),
    legalName: escapeHtml(config.legalName),
    phone: escapeHtml(config.phone),
    phoneHref: escapeHtml(formatTelHref(config.phone)),
    whatsappDigits: escapeHtml(whatsappDigits),
    whatsappDisplay: escapeHtml(formatWhatsappDisplay(whatsappDigits)),
    defaultWhatsappHref: escapeHtml(defaultWhatsappHref),
    email: escapeHtml(config.email),
    emailHref: escapeHtml(`mailto:${config.email}`),
    city: escapeHtml(config.city),
    country: escapeHtml(config.country),
    hours: escapeHtml(config.hours),
    warrantyMonths: escapeHtml(String(config.warrantyMonths)),
    fuelRegularPrice: escapeHtml(formatDopDecimal(fuel.regular)),
    fuelGlpPrice: escapeHtml(formatDopDecimal(fuel.glp)),
    fuelDateLabel: escapeHtml(formatWeekLabel(fuel.weekStart, fuel.weekEnd)),
    defaultMonthlyKm: escapeHtml(String(config.estimatorDefaults.monthlyKm)),
    defaultKmPerGallon: escapeHtml(
      String(config.estimatorDefaults.kmPerGallon),
    ),
    defaultGasolinePriceInput: escapeHtml(fuel.regular.toFixed(2)),
    defaultGlpPriceInput: escapeHtml(fuel.glp.toFixed(2)),
    robotsMeta: config.isSample
      ? '  <meta name="robots" content="noindex">\n'
      : "",
    defaultExtraGlpPercent: escapeHtml(
      String(config.estimatorDefaults.extraGlpPercent),
    ),
    defaultConversionCost: escapeHtml(
      String(config.estimatorDefaults.conversionCost),
    ),
    heroMonthlyKm: escapeHtml(formatInteger(config.estimatorDefaults.monthlyKm)),
    heroKmPerGallon: escapeHtml(String(config.estimatorDefaults.kmPerGallon)),
    heroExtraGlpPercent: escapeHtml(
      String(config.estimatorDefaults.extraGlpPercent),
    ),
    heroGasolineCost: escapeHtml(formatDop(estimate.gasolineCost)),
    heroGlpCost: escapeHtml(formatDop(estimate.glpCost)),
    heroMonthlySavings: escapeHtml(formatDop(estimate.monthlySavings)),
    heroYearlySavings: escapeHtml(formatDop(estimate.yearlySavings)),
    heroPaybackMonths: escapeHtml(paybackText),
    heroGlpBarWidth: `${clampedBarWidth.toFixed(1)}%`,
    serviceConversionPrice: escapeHtml(formatDop(config.services.conversion)),
    serviceDiagnosisPrice: escapeHtml(formatDop(config.services.diagnosis)),
    serviceMaintenancePrice: escapeHtml(formatDop(config.services.maintenance)),
    serviceInspectionPrice: escapeHtml(formatDop(config.services.inspection)),
    priceSedan: escapeHtml(formatDop(config.vehiclePrices.sedan)),
    pricePickup: escapeHtml(formatDop(config.vehiclePrices.pickup)),
    priceVan: escapeHtml(formatDop(config.vehiclePrices.van)),
    addressListItem,
    addressFooterLine,
    samplePricesNote,
    footerSampleNote,
  };
}

function buildManifest(config: BusinessConfig): string {
  const shortName = config.name.split(/\s+/)[0] ?? config.name;
  const manifest = {
    name: config.name,
    short_name: shortName,
    icons: [
      {
        src: "assets/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "assets/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "assets/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    theme_color: "#0B2E6B",
    background_color: "#FFFFFF",
    display: "standalone",
  };
  return JSON.stringify(manifest, null, 2) + "\n";
}

async function bundleScript(): Promise<string> {
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, "src", "main.ts")],
    bundle: true,
    format: "iife",
    target: "es2022",
    write: false,
    charset: "utf8",
  });
  const file = result.outputFiles[0];
  if (!file) {
    throw new Error("esbuild produced no output for src/main.ts");
  }
  return file.text;
}

async function main(): Promise<void> {
  const config = loadBusinessConfig();
  const fuel = loadFuelData();
  const template = readText(path.join(SITE_DIR, "index.html"));
  const tokensCss = readText(path.join(ROOT, "tokens", "tokens.css")).trim();
  const siteCss = readText(path.join(SITE_DIR, "styles.css")).trim();
  const fonts = buildFontCss();
  const scriptCode = await bundleScript();
  const baseValues = buildBaseValues(config, fuel);

  rmSync(DIST_SITE_DIR, { recursive: true, force: true });
  mkdirSync(DIST_FONTS_DIR, { recursive: true });
  mkdirSync(DIST_ASSETS_DIR, { recursive: true });

  for (const fontFile of fonts.filesToCopy) {
    copyFileSync(fontFile.src, fontFile.dest);
  }

  for (const favicon of FAVICON_FILES) {
    copyFileSync(
      path.join(FAVICON_DIR, favicon),
      path.join(DIST_ASSETS_DIR, favicon),
    );
  }

  copyFileSync(
    path.join(LOGO_DIR, "logo-horizontal.svg"),
    path.join(DIST_ASSETS_DIR, "logo-horizontal.svg"),
  );
  copyFileSync(
    path.join(LOGO_DIR, "logo-horizontal-white.svg"),
    path.join(DIST_ASSETS_DIR, "logo-horizontal-white.svg"),
  );

  const combinedSiteCss = [fonts.siteCss, tokensCss, siteCss].join("\n\n") + "\n";
  writeFileSync(path.join(DIST_SITE_DIR, "styles.css"), combinedSiteCss, "utf8");
  writeFileSync(path.join(DIST_SITE_DIR, "main.js"), scriptCode, "utf8");
  writeFileSync(
    path.join(DIST_SITE_DIR, "site.webmanifest"),
    buildManifest(config),
    "utf8",
  );

  const siteFavicons = [
    '  <link rel="icon" type="image/png" sizes="16x16" href="assets/favicon-16x16.png">',
    '  <link rel="icon" type="image/png" sizes="32x32" href="assets/favicon-32x32.png">',
    '  <link rel="icon" type="image/png" sizes="48x48" href="assets/favicon-48x48.png">',
    '  <link rel="shortcut icon" href="assets/favicon.ico">',
    '  <link rel="apple-touch-icon" sizes="180x180" href="assets/apple-touch-icon.png">',
    '  <link rel="manifest" href="site.webmanifest">',
  ].join("\n");

  const siteHtml = renderTemplate(template, {
    ...baseValues,
    faviconLinks: siteFavicons,
    stylesTag: '  <link rel="stylesheet" href="styles.css">',
    logoHeaderLight: `<img class="brand-logo brand-logo-light" src="assets/logo-horizontal.svg" alt="${baseValues.businessName}" width="661" height="237">`,
    logoHeaderDark: `<img class="brand-logo brand-logo-dark" src="assets/logo-horizontal-white.svg" alt="${baseValues.businessName}" width="661" height="237">`,
    logoFooter: `<img class="brand-logo-footer" src="assets/logo-horizontal-white.svg" alt="${baseValues.businessName}" width="661" height="237">`,
    scriptTag: '  <script src="main.js" defer></script>',
  });
  writeFileSync(path.join(DIST_SITE_DIR, "index.html"), siteHtml, "utf8");

  const standaloneFavicons = [
    `  <link rel="icon" type="image/png" sizes="16x16" href="${toDataUri(path.join(FAVICON_DIR, "favicon-16x16.png"), "image/png")}">`,
    `  <link rel="icon" type="image/png" sizes="32x32" href="${toDataUri(path.join(FAVICON_DIR, "favicon-32x32.png"), "image/png")}">`,
    `  <link rel="icon" type="image/png" sizes="48x48" href="${toDataUri(path.join(FAVICON_DIR, "favicon-48x48.png"), "image/png")}">`,
    `  <link rel="shortcut icon" href="${toDataUri(path.join(FAVICON_DIR, "favicon.ico"), "image/x-icon")}">`,
    `  <link rel="apple-touch-icon" sizes="180x180" href="${toDataUri(path.join(FAVICON_DIR, "apple-touch-icon.png"), "image/png")}">`,
  ].join("\n");

  const safeCss = [fonts.standaloneCss, tokensCss, siteCss]
    .join("\n\n")
    .replaceAll("</style", "<\\/style");
  const safeScript = scriptCode.replaceAll("</script", "<\\/script");

  const standaloneHtml = renderTemplate(template, {
    ...baseValues,
    faviconLinks: standaloneFavicons,
    stylesTag: `  <style>\n${safeCss}\n  </style>`,
    logoHeaderLight: inlineSvg(
      path.join(LOGO_DIR, "logo-horizontal.svg"),
      "header-light",
      "brand-logo brand-logo-light",
      `role="img" aria-label="${baseValues.businessName}"`,
    ),
    logoHeaderDark: inlineSvg(
      path.join(LOGO_DIR, "logo-horizontal-white.svg"),
      "header-dark",
      "brand-logo brand-logo-dark",
      `role="img" aria-label="${baseValues.businessName}"`,
    ),
    logoFooter: inlineSvg(
      path.join(LOGO_DIR, "logo-horizontal-white.svg"),
      "footer-white",
      "brand-logo-footer",
      `role="img" aria-label="${baseValues.businessName}"`,
    ),
    scriptTag: `  <script>\n${safeScript}\n  </script>`,
  });
  writeFileSync(STANDALONE_PATH, standaloneHtml, "utf8");

  console.log(`Built ${DIST_SITE_DIR} and ${STANDALONE_PATH}`);
}

await main();
