import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  parseFuelPage,
  parseStoredFuel,
  santoDomingoDate,
  validateFuel,
} from "../src/fuel.ts";

const SOURCE_URL = "https://combustibles.do/precios-combustibles";
const USER_AGENT = "fuel-price-updater";
const TIMEOUT_MS = 30_000;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FUEL_PATH = path.join(ROOT, "data", "fuel.json");

async function main(): Promise<void> {
  const rawPrevious = readFileSync(FUEL_PATH, "utf8");
  const previous = parseStoredFuel(JSON.parse(rawPrevious) as unknown);

  const response = await fetch(SOURCE_URL, {
    headers: {
      "User-Agent": USER_AGENT,
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (response.status !== 200) {
    throw new Error(
      `No se pudo descargar ${SOURCE_URL}: estado HTTP ${response.status}`,
    );
  }

  const html = await response.text();
  const next = parseFuelPage(html);
  const today = santoDomingoDate(new Date());
  validateFuel(next, previous, today);

  const serialized = JSON.stringify(next, null, 2) + "\n";
  if (serialized === rawPrevious) {
    console.log(
      `Sin cambios en data/fuel.json (${next.weekStart} a ${next.weekEnd}).`,
    );
    return;
  }

  writeFileSync(FUEL_PATH, serialized, "utf8");
  console.log(
    `Actualizado data/fuel.json: regular=${next.regular}, glp=${next.glp} (${next.weekStart} a ${next.weekEnd}).`,
  );
}

try {
  await main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error al actualizar precios de combustible: ${message}`);
  process.exitCode = 1;
}
